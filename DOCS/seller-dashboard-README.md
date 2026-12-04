# Seller Dashboard Service

[← TradeMint overview](../README.md) · Port `3007`

Keeps its own copy of users, products, orders and payments from events, for seller views.

> **Status: in progress.**

## API

All routes need a `SELLER` access token.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/seller/dashboard/metrics` | Sales, revenue, top products |
| GET | `/api/seller/dashboard/orders` | Orders |
| GET | `/api/seller/dashboard/products` | Products and low-stock list (below 10) |

## Events consumed

- `AUTH_SELLER_DASHBOARD.USER_CREATED`
- `PRODUCT_SELLER_DASHBOARD.PRODUCT_CREATED`
- `ORDER_SELLER_DASHBOARD.ORDER_CREATED`
- `PAYMENT_SELLER_DASHBOARD.PAYMENT_INITIATED`
- `PAYMENT_SELLER_DASHBOARD.PAYMENT_COMPLETED`

## Environment variables

Create `.env` inside this folder.

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Access token secret, same value in every service |
| `RABBITMQ_URL` | RabbitMQ connection URL |

## Run locally

```bash
cd seller-dashboard
npm install
npm run dev
```

## Known limitations

- Seller filtering is not working yet: queries use `req.user._id` (the token carries `id`), and order and payment data need a seller reference.
- No automated tests.
