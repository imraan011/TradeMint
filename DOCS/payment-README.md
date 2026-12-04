# Payment Service

[← TradeMint overview](../README.md) · Port `3004`

Razorpay payment creation and signature verification.

## API

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/payments/create/:orderId` | User | Create a Razorpay order and pending payment |
| POST | `/api/payments/verify` | User | Verify signature, mark `completed` |
| GET | `/api/payments/:id` | Owner / Admin | Payment details |

**Verify body:** `razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature`

## Events published

| Queue | Consumer |
|---|---|
| `PAYMENT_NOTIFICATION.PAYMENT_INITIATED` | Notification |
| `PAYMENT_NOTIFICATION.PAYMENT_COMPLETED` | Notification |
| `PAYMENT_NOTIFICATION.PAYMENT_FAILED` | Notification |
| `PAYMENT_SELLER_DASHBOARD.PAYMENT_INITIATED` | Seller Dashboard |
| `PAYMENT_SELLER_DASHBOARD.PAYMENT_COMPLETED` | Seller Dashboard |

## Environment variables

Create `.env` inside this folder.

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Access token secret, same value in every service |
| `RABBITMQ_URL` | RabbitMQ connection URL |
| `RAZORPAY_KEY_ID` | Razorpay key ID (required at startup) |
| `RAZORPAY_KEY_SECRET` | Razorpay key secret |

## Run locally

```bash
cd payment
npm install
npm run dev
```

## Tests

11 test cases (Jest, Supertest, in-memory MongoDB).

```bash
npm test
```

## Known limitations

- Order Service URL is hardcoded to `localhost:3003`.
- No Razorpay webhook.
- `PAYMENT_FAILED` is published only when verification throws an error, not on an invalid signature.
