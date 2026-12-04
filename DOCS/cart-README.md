# Cart Service

[← TradeMint overview](../README.md) · Port `3002`

One cart per user: add, update, remove and clear items.

## API

All routes need a `USER` access token.

| Method | Endpoint | Body | Description |
|---|---|---|---|
| GET | `/api/cart` | | Get cart |
| POST | `/api/cart/items` | `productId`, `quantity` | Add item (quantity accumulates) |
| PATCH | `/api/cart/items/:productId` | `quantity` | Set quantity; `0` or less removes |
| DELETE | `/api/cart/items/:productId` | | Remove item |
| DELETE | `/api/cart` | | Clear cart |

## Used by

The Order Service (checkout) and AI Buddy (add to cart).

## Environment variables

Create `.env` inside this folder.

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Access token secret, same value in every service |
| `PORT` | Optional, default 3002 |

## Run locally

```bash
cd cart
npm install
npm run dev
```

## Tests

37 test cases (Jest, Supertest, in-memory MongoDB).

```bash
npm test
```

## Known limitations

- `totalAmount` is not calculated here; pricing happens in the Order Service.
- Product existence and stock are not checked when adding an item.
