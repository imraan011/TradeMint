# Notification Service

[← TradeMint overview](../README.md) · Port `3006`

Consumes RabbitMQ events and sends emails through Gmail (OAuth2, Nodemailer). Only a health check is exposed (`GET /`).

## Architecture

```mermaid
flowchart LR
    A[Auth] --> MQ[(RabbitMQ)]
    P[Product] --> MQ
    PA[Payment] --> MQ
    MQ --> L[Queue listeners]
    L --> T[HTML email template]
    T --> NM[Nodemailer]
    NM --> G[Gmail OAuth2]
    G --> U[User inbox]
```

## Folder structure

```text
notification/
├── .env.example
├── package.json
├── server.js
└── src/
    ├── app.js
    ├── broker/
    │   ├── broker.js
    │   └── listerner.js
    └── email.js
```

## How it works

### Event to email

```mermaid
sequenceDiagram
    participant S as Publisher service
    participant MQ as RabbitMQ
    participant N as Notification
    participant G as Gmail
    S->>MQ: Publish event
    MQ->>N: Deliver message
    N->>N: Parse JSON, build email
    N->>G: Send mail
    N->>MQ: Acknowledge
```

## Events consumed

| Queue | Email sent |
|---|---|
| `AUTH_NOTIFICATION.USER_CREATED` | Welcome |
| `PAYMENT_NOTIFICATION.PAYMENT_INITIATED` | Payment initiated |
| `PAYMENT_NOTIFICATION.PAYMENT_COMPLETED` | Payment confirmation |
| `PAYMENT_NOTIFICATION.PAYMENT_FAILED` | Payment failed |
| `PRODUCT_NOTIFICATION.PRODUCT_CREATED` | Product created |

## Message payloads

| Queue | Fields |
|---|---|
| `AUTH_NOTIFICATION.USER_CREATED` | id, username, email, fullname |
| `PAYMENT_NOTIFICATION.PAYMENT_INITIATED` | email, orderId, paymentId, amount, currency, fullname |
| `PAYMENT_NOTIFICATION.PAYMENT_COMPLETED` | email, orderId, paymentId, amount, currency, fullname |
| `PAYMENT_NOTIFICATION.PAYMENT_FAILED` | email, orderId, paymentId, error, fullname |
| `PRODUCT_NOTIFICATION.PRODUCT_CREATED` | email, productId, sellerId, fullname |

## Environment variables

Create `.env` inside this folder.

| Variable | Purpose |
|---|---|
| `RABBITMQ_URL` | RabbitMQ connection URL |
| `EMAIL_USER` | Sender Gmail address |
| `CLIENT_ID` | Google OAuth client ID |
| `CLIENT_SECRET` | Google OAuth client secret |
| `REFRESH_TOKEN` | Google OAuth refresh token |

## Run locally

```bash
cd notification
npm install
npm run dev
```

## Known limitations

- Failed messages are acknowledged and dropped (no retry or dead-letter queue).
- No automated tests.
