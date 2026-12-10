# Product Service

[← TradeMint overview](../README.md) · Port `3001`

Product catalogue with image upload (ImageKit), text search and price filters.

## Architecture

```mermaid
flowchart LR
    C[Client] --> R[Routes]
    R --> AU[Role check]
    AU --> UP[Multer memory upload]
    UP --> V[Validator]
    V --> CT[Product controller]
    R -->|public reads| CT
    CT <-->|60s cache| RD[(Redis)]
    CT --> IK[ImageKit]
    CT --> DB[(MongoDB)]
    CT --> MQ[(RabbitMQ)]
```

## Folder structure

```text
product/
├── .env.example
├── .gitignore
├── jest.config.cjs
├── package.json
├── server.js
└── src/
    ├── __tests__/
    ├── app.js
    ├── broker/
    │   ├── broker.js
    │   └── listener.js
    ├── controllers/
    │   └── product.controller.js
    ├── db/
    │   ├── db.js
    │   └── redis.js
    ├── middlewares/
    │   ├── auth.middleware.js
    │   ├── product.validator.js
    │   └── rateLimit.middleware.js
    ├── models/
    │   └── product.model.js
    ├── routes/
    │   └── products.routes.js
    └── services/
        └── imagekit.service.js
```

## How it works

### Read caching (Redis)

- `GET /api/products` and `GET /api/products/:id` check Redis first (60s TTL) and fall back to MongoDB (`.lean()`) on cache miss or Redis unavailability.
- Catalog list keys are versioned (`products:list:version`), so `POST`, `PATCH`, `DELETE`, and `PAYMENT_PRODUCT.PAYMENT_COMPLETED` stock decrements invalidate affected entries in O(1) without `KEYS *` scans.

### Create product

```mermaid
sequenceDiagram
    participant S as Seller
    participant P as Product
    participant IK as ImageKit
    participant DB as MongoDB
    participant MQ as RabbitMQ
    S->>P: POST /api/products (multipart)
    P->>P: Check role and validate
    P->>IK: Upload images in parallel
    IK-->>P: URL, thumbnail, file id
    P->>DB: Save product
    P->>MQ: Publish PRODUCT_CREATED (2 queues)
    P-->>S: 201 product
```

## API

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/products` | Seller / Admin | Create product (`multipart/form-data`, 1 to 5 `images`) |
| GET | `/api/products` | Public | List and search |
| POST | `/api/products/batch` | Public | Batch fetch by `ids[]` (max 50) |
| GET | `/api/products/seller` | Seller / Admin | Logged-in seller's products |
| GET | `/api/products/:id` | Public | Product details |
| PATCH | `/api/products/:id` | Owner / Admin | Update title, description, price |
| DELETE | `/api/products/:id` | Owner / Admin | Delete product |
| GET | `/health` | Public | Health check |

**List query params:** `q`, `minPrice`, `maxPrice`, `skip`, `limit` (max 20)

**Create fields:** `title`, `price[amount]`, `images` (required); `description`, `price[currency]` (`INR`/`USD`), `stock` (default 10)

## Events published

| Queue | Consumer |
|---|---|
| `PRODUCT_SELLER_DASHBOARD.PRODUCT_CREATED` | Seller Dashboard |
| `PRODUCT_SELLER_DASHBOARD.PRODUCT_UPDATED` | Seller Dashboard |
| `PRODUCT_SELLER_DASHBOARD.PRODUCT_DELETED` | Seller Dashboard |
| `PRODUCT_NOTIFICATION.PRODUCT_CREATED` | Notification |

## Data model: Product

| Field | Type | Notes |
|---|---|---|
| title | String | Required, text indexed |
| description | String | Max 500 characters via API, text indexed |
| price.amount | Number | Required, greater than 0, indexed |
| price.currency | String | `INR` (default) or `USD` |
| seller | ObjectId | Owner user id, indexed |
| image[] | Array | url, thumbnail, id |
| stock | Number | API default 10 |

## Create request example

```bash
curl -X POST http://localhost:3001/api/products \
  -H "Authorization: Bearer <seller-token>" \
  -F "title=Demo Headphones" \
  -F "price[amount]=1499" \
  -F "price[currency]=INR" \
  -F "stock=10" \
  -F "images=@photo.jpg"
```

## Error responses

| Status | When |
|---|---|
| 400 | Validation failed, no image, or invalid id |
| 401 | Missing or invalid token |
| 403 | Not a seller or admin, or not the owner |
| 404 | Product not found |
| 500 | Server or upload error |

## Environment variables

Create `.env` inside this folder.

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Access token secret, same value in every service |
| `RABBITMQ_URL` | RabbitMQ connection URL |
| `IMAGEKIT_PUBLIC_KEY` | ImageKit public key |
| `IMAGEKIT_PRIVATE_KEY` | ImageKit private key |
| `IMAGEKIT_URL_ENDPOINT` | ImageKit URL endpoint |
| `REDIS_HOST` | Redis host (default `localhost`) |
| `REDIS_PORT` | Redis port (default `6379`) |
| `REDIS_PASSWORD` | Redis password (optional) |

## Run locally

```bash
cd product
npm install
npm run dev
```

## Tests

46 test cases (Jest, Supertest, in-memory MongoDB, `MockRedis`).

```bash
npm test
```
