<div align="center">

# TradeMint

**An e-commerce marketplace backend built as Node.js microservices**

![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![RabbitMQ](https://img.shields.io/badge/RabbitMQ-FF6600?logo=rabbitmq&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?logo=redis&logoColor=white)

[Architecture](#architecture) · [Services](#services) · [Getting started](#getting-started) · [Roadmap](#roadmap)

</div>

## Features

- JWT auth with refresh tokens and Redis-based logout blacklist
- Buyer and seller roles
- Product catalogue with image upload, search, price filters and Redis read caching
- Cart and server-side priced checkout
- Razorpay payments with signature verification
- Event-driven email notifications over RabbitMQ
- AI shopping assistant (LangGraph + Gemini), in progress

## Architecture

```mermaid
flowchart LR
    C[Client] -->|REST| A[Auth :3000]
    C -->|REST| P[Product :3001]
    C -->|REST| CA[Cart :3002]
    C -->|REST| O[Order :3003]
    C -->|REST| PA[Payment :3004]
    C -->|Socket.IO| AI[AI Buddy :3005]
    C -->|REST| S[Seller Dashboard :3007]

    O -->|HTTP| CA
    O -->|HTTP| P
    PA -->|HTTP| O
    AI -->|HTTP| P
    AI -->|HTTP| CA

    A & P & PA -->|events| MQ[(RabbitMQ)]
    O -->|events| MQ
    MQ --> N[Notification :3006]
    MQ --> S
```

## Request flow: buying a product

```mermaid
sequenceDiagram
    actor U as Buyer
    participant A as Auth
    participant P as Product
    participant CA as Cart
    participant O as Order
    participant PA as Payment
    participant MQ as RabbitMQ
    participant N as Notification
    U->>A: Log in
    A-->>U: Access token
    U->>P: Browse products
    U->>CA: Add to cart
    U->>O: Place order
    O->>CA: Read cart
    O->>P: Read price and stock
    O-->>U: Order created
    U->>PA: Create payment
    PA->>O: Read order total
    U->>PA: Verify payment
    PA->>MQ: Payment completed
    MQ->>N: Deliver event
    N-->>U: Email
```

## Communication between services

| Type | Used for | Examples |
|---|---|---|
| HTTP (synchronous) | Data needed right away | Order → Cart, Product; Payment → Order |
| RabbitMQ (asynchronous) | Side effects | Emails, seller dashboard sync |
| Socket.IO | Live chat | Client ↔ AI Buddy |

## Event catalogue

| Publisher | Queue |
|---|---|
| Auth | `AUTH_NOTIFICATION.USER_CREATED` |
| Auth | `AUTH_SELLER_DASHBOARD.USER_CREATED` |
| Product | `PRODUCT_NOTIFICATION.PRODUCT_CREATED` |
| Product | `PRODUCT_SELLER_DASHBOARD.PRODUCT_CREATED` |
| Order | `ORDER_SELLER_DASHBOARD.ORDER_CREATED` |
| Payment | `PAYMENT_NOTIFICATION.PAYMENT_INITIATED` |
| Payment | `PAYMENT_NOTIFICATION.PAYMENT_COMPLETED` |
| Payment | `PAYMENT_NOTIFICATION.PAYMENT_FAILED` |
| Payment | `PAYMENT_SELLER_DASHBOARD.PAYMENT_INITIATED` |
| Payment | `PAYMENT_SELLER_DASHBOARD.PAYMENT_COMPLETED` |

## Authentication across services

Auth signs the access token. Other services verify it locally with the shared `JWT_SECRET` and check the role, without calling Auth.

## Services

| Service | Port | Responsibility | Status | Docs |
|---|---|---|---|---|
| Auth | 3000 | Accounts, tokens, addresses | Implemented | [README](./DOCS/auth-README.md) |
| Product | 3001 | Catalogue and images | Implemented | [README](./DOCS/product-README.md) |
| Cart | 3002 | Shopping cart | Implemented | [README](./DOCS/cart-README.md) |
| Order | 3003 | Checkout and orders | Implemented | [README](./DOCS/order-README.md) |
| Payment | 3004 | Razorpay payments | Implemented | [README](./DOCS/payment-README.md) |
| AI Buddy | 3005 | Chat assistant | In progress | [README](./DOCS/ai-buddy-README.md) |
| Notification | 3006 | Emails | Implemented | [README](./DOCS/notification-README.md) |
| Seller Dashboard | 3007 | Seller views | In progress | [README](./DOCS/seller-dashboard-README.md) |

The React + Vite frontend (`frontend/`) is in progress: UI components and API client are set up, routing and pages are pending.

## Tech stack

| Area | Tools |
|---|---|
| Runtime | Node.js, Express 5 |
| Data | MongoDB (Mongoose), Redis |
| Messaging | RabbitMQ |
| Auth | JWT, bcrypt |
| Integrations | Razorpay, ImageKit, Gmail OAuth2, Google Gemini |
| Testing | Jest, Supertest, mongodb-memory-server |

## Getting started

**Prerequisites:** Node.js (a current LTS), MongoDB, RabbitMQ, Redis, and keys for Razorpay, ImageKit, Gmail OAuth2 and Gemini.

```bash
git clone https://github.com/imraan011/TradeMint
cd TradeMint
```

Each service is independent. Create its `.env` (variables are listed in that service's README), then in a separate terminal:

```bash
cd <service>
npm install
npm run dev       
```

## Typical buyer flow

1. Register or log in (Auth)
2. Browse products (Product)
3. Add to cart (Cart)
4. Place order (Order)
5. Pay and verify (Payment), then receive email (Notification)

## Testing

Auth, Product, Cart, Order and Payment have Jest suites. Run `npm test` inside the service folder.

## Roadmap

- [ ] Finish frontend routing and pages
- [ ] Seller-wise filtering in Seller Dashboard
- [ ] Conversation memory for AI Buddy
- [ ] Service URLs from environment variables
- [ ] Docker Compose and API gateway
- [ ] Update order status after payment
