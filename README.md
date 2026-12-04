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
- Product catalogue with image upload, search and price filters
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
git clone <repo-url>
cd TradeMint
```

Each service is independent. Create its `.env` (variables are listed in that service's README), then in a separate terminal:

```bash
cd <service>
npm install
npm run dev      # for auth use: node server.js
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
