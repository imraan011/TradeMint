# Order Service

[← TradeMint overview](../README.md) · Port `3003`

Turns the cart into an order, using prices fetched from the Product Service rather than from the client.

## Architecture

```mermaid
flowchart LR
    C[Client] --> R[Routes]
    R --> AU[Role check]
    AU --> V[Validator]
    V --> CT[Order controller]
    CT -->|HTTP| CA[Cart :3002]
    CT -->|HTTP| P[Product :3001]
    CT --> DB[(MongoDB)]
    CT --> MQ[(RabbitMQ)]
    PA[Payment :3004] -->|reads order| R
```

## Folder structure

```text
order/
├── .env.example
├── jest.config.cjs
├── package.json
├── server.js
└── src/
    ├── __tests__/
    ├── app.js
    ├── broker/
    │   └── broker.js
    ├── controllers/
    │   └── order.controller.js
    ├── db/
    │   └── db.js
    ├── middlewares/
    │   ├── auth.middleware.js
    │   └── validation.middleware.js
    ├── models/
    │   └── order.model.js
    └── routes/
        └── order.route.js
```

## How it works

### Checkout

```mermaid
sequenceDiagram
    participant C as Client
    participant O as Order
    participant CA as Cart
    participant P as Product
    participant DB as MongoDB
    participant MQ as RabbitMQ
    C->>O: POST /api/orders
    O->>CA: GET /api/cart (same token)
    alt Cart empty
        O-->>C: 400
    else Has items
        O->>P: GET /api/products/:id for each item
        O->>O: Check stock, add tax and shipping
        O->>DB: Save order
        O->>MQ: Publish ORDER_CREATED
        O-->>C: 201 order
    end
```

## API

All routes need a `USER` access token.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/orders` | Create order from the current cart |
| GET | `/api/orders/me` | My orders (`page`, `limit`) |
| GET | `/api/orders/:orderId` | Order details |
| POST | `/api/orders/:orderId/cancel` | Cancel a pending order |
| PATCH | `/api/orders/:orderId/address` | Change address of a pending order |

**Create body:**

```json
{ "shippingAddress": { "street": "221 Demo Street", "city": "Delhi", "state": "Delhi", "pincode": "110001", "country": "India" } }
```

## Checkout flow

1. Read the cart from Cart Service (`:3002`)
2. Read price and stock from Product Service (`:3001`)
3. Add 18% tax; shipping is ₹50, free when the subtotal is above ₹1000
4. Save the order as `pending`
5. Publish `ORDER_SELLER_DASHBOARD.ORDER_CREATED`

## Data model: Order

| Field | Type | Notes |
|---|---|---|
| user | ObjectId | Buyer (compound index `{ user: 1, createdAt: -1 }`) |
| items[] | Array | productId, quantity, price { amount, currency } |
| shippingAddress | Subdocument | street, city, state, pincode, country |
| status | String | PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELED (lowercase also accepted) |
| totalAmount | Number | Subtotal + tax + shipping |
| tax / shippingCharges | Number | Computed at checkout |

## Price calculation example

| Part | Amount |
|---|---|
| Subtotal | ₹800 |
| Tax (18%) | ₹144 |
| Shipping (subtotal not above ₹1000) | ₹50 |
| **Total** | **₹994** |

## Error responses

| Status | When |
|---|---|
| 400 | Empty cart, invalid id, or order no longer pending |
| 401 | Missing or invalid token |
| 403 | Order belongs to another user |
| 404 | Order not found |
| 500 | Out of stock, dependent service failure, or server error |

## Environment variables

Create `.env` inside this folder.

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Access token secret, same value in every service |
| `RABBITMQ_URL` | RabbitMQ connection URL |
| `CART_SERVICE_URL` | Cart service base URL (default `http://localhost:3002`) |
| `PRODUCT_SERVICE_URL` | Product service base URL (default `http://localhost:3001`) |
| `SERVICE_REQUEST_TIMEOUT_MS` | HTTP timeout for downstream service calls in ms (default `5000`) |

## Run locally

```bash
cd order
npm install
npm run dev
```

## Tests

33 test cases (Jest, Supertest, in-memory MongoDB).

```bash
npm test
```

## Known limitations

- Stock is checked but not reduced.
- The cart is not cleared after ordering.
- Payment does not update the order status.
