# Order Service

[← TradeMint overview](../README.md) · Port `3003`

Turns the cart into an order, using prices fetched from the Product Service rather than from the client.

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

## Environment variables

Create `.env` inside this folder.

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Access token secret, same value in every service |
| `RABBITMQ_URL` | RabbitMQ connection URL |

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

- Service URLs are hardcoded to `localhost`.
- Stock is checked but not reduced.
- The cart is not cleared after ordering.
- Payment does not update the order status.
