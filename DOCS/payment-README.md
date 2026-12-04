# Payment Service

[← TradeMint overview](../README.md) · Port `3004`

Razorpay payment creation and signature verification.

## Architecture

```mermaid
flowchart LR
    C[Client] --> R[Routes]
    R --> AU[Role check]
    AU --> CT[Payment controller]
    CT -->|HTTP| O[Order :3003]
    CT --> RZ[Razorpay]
    CT --> DB[(MongoDB)]
    CT --> MQ[(RabbitMQ)]
    MQ --> N[Notification]
    MQ --> S[Seller Dashboard]
```

## Folder structure

```text
payment/
├── .env.example
├── jest.config.js
├── package.json
├── server.js
└── src/
    ├── __tests__/
    ├── app.js
    ├── broker/
    │   └── broker.js
    ├── config/
    │   └── razorpay.js
    ├── controllers/
    │   └── payment.controller.js
    ├── db/
    │   └── db.js
    ├── middlewares/
    │   └── auth.middleware.js
    ├── models/
    │   └── payment.model.js
    └── routes/
        └── payment.route.js
```

## How it works

### Create and verify

```mermaid
sequenceDiagram
    participant C as Client
    participant PA as Payment
    participant O as Order
    participant RZ as Razorpay
    participant MQ as RabbitMQ
    C->>PA: POST /api/payments/create/:orderId
    PA->>O: GET /api/orders/:orderId
    PA->>RZ: Create order (amount in paise)
    PA->>PA: Save payment as pending
    PA->>MQ: PAYMENT_INITIATED
    PA-->>C: 201 payment
    C->>RZ: Pay in Razorpay Checkout
    RZ-->>C: order id, payment id, signature
    C->>PA: POST /api/payments/verify
    PA->>PA: Verify signature
    PA->>PA: Mark completed
    PA->>MQ: PAYMENT_COMPLETED
    PA-->>C: 200 payment
```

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

## Data model: Payment

| Field | Type | Notes |
|---|---|---|
| order / user | ObjectId | Required |
| razorpay_order_id | String | Required |
| razorpay_payment_id / signature | String | Set after verification |
| amount | Number | In rupees (major unit) |
| currency | String | `INR` (default) or `USD` |
| status | String | `pending`, `completed`, `failed` |
| createdAt / updatedAt | Date | Automatic |

## Verify body

```json
{
  "razorpay_order_id": "order_xxx",
  "razorpay_payment_id": "pay_xxx",
  "razorpay_signature": "<signature>"
}
```

## Error responses

| Status | When |
|---|---|
| 400 | Invalid signature or payment id |
| 401 | Missing or invalid token |
| 403 | Not the owner or an admin |
| 404 | Payment not found or already verified |
| 500 | Order lookup, Razorpay or server error |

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
