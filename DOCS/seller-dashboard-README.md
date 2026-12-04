# Seller Dashboard Service

[← TradeMint overview](../README.md) · Port `3007`

Keeps its own copy of users, products, orders and payments from events, for seller views.

> **Status: in progress.**

## Architecture

```mermaid
flowchart LR
    MQ[(RabbitMQ)] --> L[Queue listeners]
    L --> DB[(Dashboard MongoDB)]
    S[Seller] --> R[Routes]
    R --> AU[Seller role check]
    AU --> CT[Seller controller]
    CT --> DB
```

## Folder structure

```text
seller-dashboard/
├── .env.example
├── package.json
├── server.js
└── src/
    ├── app.js
    ├── broker/
    │   ├── broker.js
    │   └── listerner.js
    ├── controllers/
    │   └── seller.controller.js
    ├── db/
    │   └── db.js
    ├── middlewares/
    │   └── auth.middleware.js
    ├── models/
    │   ├── order.model.js
    │   ├── payment.model.js
    │   ├── product.model.js
    │   └── user.model.js
    └── routes/
        └── seller.route.js
```

## How it works

### Data sync and read

```mermaid
sequenceDiagram
    participant X as Other services
    participant MQ as RabbitMQ
    participant SD as Seller Dashboard
    participant DB as MongoDB
    participant S as Seller
    X->>MQ: User, product, order, payment events
    MQ->>SD: Deliver
    SD->>DB: Create or update local copy
    S->>SD: GET /api/seller/dashboard/metrics
    SD->>DB: Count and aggregate
    SD-->>S: totalSales, totalRevenue, topProducts
```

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

## Data model: Local collections

| Collection | Type | Source |
|---|---|---|
| User | Copy | From Auth events |
| Product | Copy | From Product events |
| Order | Copy | From Order events |
| Payment | Copy | From Payment events |

## Error responses

| Status | When |
|---|---|
| 401 | Missing or invalid token |
| 403 | Not a seller |
| 500 | Server error |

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
