# Auth Service

[← TradeMint overview](../README.md) · Port `3000`

Registration, login, token refresh, logout and saved addresses.

## API

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create a `USER` or `SELLER` account |
| POST | `/api/auth/login` | Public | Log in with email or username |
| POST | `/api/auth/refresh` | Refresh cookie | Issue a new access token |
| POST | `/api/auth/logout` | Refresh cookie | Blacklist the refresh token |
| GET | `/api/auth/me` | Bearer | Current user |
| GET | `/api/auth/users/me/addresses` | Bearer | List addresses |
| POST | `/api/auth/users/me/addresses` | Bearer | Add an address |
| DELETE | `/api/auth/users/me/addresses/:addressId` | Bearer | Delete an address |
| GET | `/health` | Public | Health check |

<details>
<summary><b>Sample register request</b></summary>

```json
{
  "username": "demo_user",
  "email": "demo@example.com",
  "password": "password123",
  "fullname": { "firstname": "Demo", "lastname": "User" },
  "roles": "USER"
}
```
</details>

## How auth works

- Access token: 15 minutes, returned in the response body, sent as `Authorization: Bearer <token>`
- Refresh token: 7 days, `httpOnly` cookie
- Logout adds the refresh token to a Redis blacklist
- Passwords are hashed with bcrypt

## Events published

| Queue | Consumer |
|---|---|
| `AUTH_NOTIFICATION.USER_CREATED` | Notification |
| `AUTH_SELLER_DASHBOARD.USER_CREATED` | Seller Dashboard |

## Environment variables

Create `.env` inside this folder.

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Access token secret, same value in every service |
| `JWT_REFRESH_SECRET` | Refresh token secret |
| `REDIS_HOST` | Redis host |
| `REDIS_PORT` | Redis port |
| `REDIS_PASSWORD` | Redis password |
| `RABBITMQ_URL` | RabbitMQ connection URL |

## Run locally

```bash
cd auth
npm install
node server.js
```

## Tests

41 test cases (Jest, Supertest, in-memory MongoDB).

```bash
npm test
```

## Known limitations

- If `JWT_REFRESH_SECRET` is unset, a random one is generated and refresh tokens stop working after a restart.
- `npm start`, `npm run dev` and the Dockerfile point to `src/server.js`; the entry file is `server.js`.
