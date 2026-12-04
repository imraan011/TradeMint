# Auth Service

[← TradeMint overview](../README.md) · Port `3000`

Registration, login, token refresh, logout and saved addresses.

## Architecture

```mermaid
flowchart LR
    C[Client] --> R[Routes]
    R --> V[Validators]
    R --> M[Auth middleware]
    V --> CT[Auth controller]
    M --> CT
    CT --> DB[(MongoDB)]
    CT --> RD[(Redis blacklist)]
    CT --> B[Broker]
    B --> MQ[(RabbitMQ)]
    MQ --> N[Notification]
    MQ --> S[Seller Dashboard]
```

## Folder structure

```text
auth/
├── .dockerignore
├── .env.example
├── dockerfile
├── jest.config.cjs
├── package.json
├── server.js
└── src/
    ├── __tests__/
    ├── app.js
    ├── broker/
    │   └── broker.js
    ├── controllers/
    │   └── auth.controller.js
    ├── db/
    │   ├── db.js
    │   └── redis.js
    ├── middlewares/
    │   ├── auth.middleware.js
    │   └── validator.middleware.js
    ├── models/
    │   └── user.model.js
    └── routes/
        └── auth.routes.js
```

## How it works

### Registration

```mermaid
sequenceDiagram
    participant C as Client
    participant A as Auth
    participant DB as MongoDB
    participant MQ as RabbitMQ
    C->>A: POST /api/auth/register
    A->>A: Validate input
    A->>DB: Check email and username
    alt Already taken
        A-->>C: 409 Conflict
    else Available
        A->>A: Hash password (bcrypt, cost 10)
        A->>DB: Create user
        A->>MQ: Publish USER_CREATED (2 queues)
        A-->>C: 201 access token + refresh cookie
    end
```

### Refresh and logout

```mermaid
sequenceDiagram
    participant C as Client
    participant A as Auth
    participant R as Redis
    C->>A: POST /api/auth/refresh (cookie)
    A->>R: Is token blacklisted?
    A->>A: Verify refresh token
    A-->>C: New access token
    C->>A: POST /api/auth/logout (cookie)
    A->>R: Blacklist token for 7 days
    A-->>C: 200 and clear cookie
```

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

## Data model: User

| Field | Type | Notes |
|---|---|---|
| username | String | Required, unique |
| email | String | Required, unique |
| password | String | Hashed, hidden from queries by default |
| fullname.firstname / lastname | String | Required |
| roles | String | `USER` (default) or `SELLER` |
| addresses[] | Subdocument | street, city, state, pincode, country, phone, isDefault |

## Validation rules

| Field | Rule |
|---|---|
| username | String, minimum 3 characters |
| email | Valid email |
| password | Minimum 8 characters |
| fullname | firstname and lastname required |
| pincode | 6 digits |
| phone | 10 digits |

## Login response

```json
{
  "success": true,
  "data": {
    "accessToken": "<jwt>",
    "user": { "id": "<id>", "username": "demo_user", "email": "demo@example.com", "roles": "USER" }
  }
}
```

## Error responses

| Status | When |
|---|---|
| 400 | Validation failed, or logout without a refresh cookie |
| 401 | Wrong credentials; missing, invalid, expired or revoked token |
| 404 | User or address not found |
| 409 | Email or username taken |
| 500 | Server error |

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
