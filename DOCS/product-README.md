# Product Service

[← TradeMint overview](../README.md) · Port `3001`

Product catalogue with image upload (ImageKit), text search and price filters.

## API

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/products` | Seller / Admin | Create product (`multipart/form-data`, 1 to 5 `images`) |
| GET | `/api/products` | Public | List and search |
| GET | `/api/products/seller` | Seller / Admin | Logged-in seller's products |
| GET | `/api/products/:id` | Public | Product details |
| PATCH | `/api/products/:id` | Owner / Admin | Update title, description, price |
| DELETE | `/api/products/:id` | Owner / Admin | Delete product |
| GET | `/health` | Public | Health check |

**List query params:** `q`, `minPrice`, `maxPrice`, `skip`, `limit` (max 20)

**Create fields:** `title`, `price.amount`, `images` (required); `description`, `price.currency` (`INR`/`USD`), `stock` (default 10)

## Events published

| Queue | Consumer |
|---|---|
| `PRODUCT_SELLER_DASHBOARD.PRODUCT_CREATED` | Seller Dashboard |
| `PRODUCT_NOTIFICATION.PRODUCT_CREATED` | Notification |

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

## Run locally

```bash
cd product
npm install
npm run dev
```

## Tests

42 test cases (Jest, Supertest, in-memory MongoDB).

```bash
npm test
```

## Known limitations

- Update and delete events are not published, so the Seller Dashboard copy can go stale.
