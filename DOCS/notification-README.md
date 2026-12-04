# Notification Service

[← TradeMint overview](../README.md) · Port `3006`

Consumes RabbitMQ events and sends emails through Gmail (OAuth2, Nodemailer). Only a health check is exposed (`GET /`).

## Events consumed

| Queue | Email sent |
|---|---|
| `AUTH_NOTIFICATION.USER_CREATED` | Welcome |
| `PAYMENT_NOTIFICATION.PAYMENT_INITIATED` | Payment initiated |
| `PAYMENT_NOTIFICATION.PAYMENT_COMPLETED` | Payment confirmation |
| `PAYMENT_NOTIFICATION.PAYMENT_FAILED` | Payment failed |
| `PRODUCT_NOTIFICATION.PRODUCT_CREATED` | Product created |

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
