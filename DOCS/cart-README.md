# Cart Service

[← TradeMint overview](../README.md) · Port `3002`

One cart per user: add, update, remove and clear items.

## Architecture

```mermaid
flowchart LR
    C[Client] --> R[Routes]
    O[Order Service] --> R
    AI[AI Buddy] --> R
    R --> AU[Role check]
    AU --> V[Validator]
    V --> CT[Cart controller]
    CT --> DB[(MongoDB)]
```

## Folder structure

```text
cart/
├── .env.example
├── jest.config.cjs
├── package.json
├── server.js
└── src/
    ├── __tests__/
    ├── app.js
    ├── controllers/
    │   └── cart.controller.js
    ├── db/
    │   └── db.js
    ├── middlewares/
    │   ├── auth.middleware.js
    │   └── validation.middleware.js
    ├── models/
    │   └── cart.model.js
    └── routes/
        └── cart.route.js
```

## How it works

### Add to cart

```mermaid
sequenceDiagram
    participant C as Client
    participant CA as Cart
    participant DB as MongoDB
    C->>CA: POST /api/cart/items
    CA->>CA: Verify token, validate productId and quantity
    CA->>DB: Find cart of this user
    alt Item already in cart
        CA->>CA: Add to existing quantity
    else New item
        CA->>CA: Push item
    end
    CA->>DB: Save
    CA-->>C: 200 cart
```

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

## Data model: Cart

| Field | Type | Notes |
|---|---|---|
| user | ObjectId | Required, unique (one cart per user) |
| items[].productId | ObjectId | Required |
| items[].quantity | Number | Minimum 1 |
| totalAmount | Number | Default 0, not calculated yet |
| createdAt / updatedAt | Date | Automatic |

## Add item body

```json
{ "productId": "<24-char product id>", "quantity": 2 }
```

## Error responses

| Status | When |
|---|---|
| 400 | Invalid productId or quantity |
| 401 | Missing or invalid token |
| 403 | Role is not `USER` |
| 404 | Cart or item not found |
| 500 | Server error |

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
