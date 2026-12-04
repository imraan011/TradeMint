# AI Buddy Service

[← TradeMint overview](../README.md) · Port `3005`

Chat assistant over Socket.IO, built with LangGraph and Google Gemini. It can search products and add them to the cart on behalf of the user.

> **Status: in progress.**

## Architecture

```mermaid
flowchart LR
    C[Client] <-->|Socket.IO| SS[Socket server]
    SS --> JWT[Token check]
    JWT --> AG[LangGraph agent]
    AG <--> G[Google Gemini]
    AG --> T[Tools]
    T -->|HTTP| P[Product :3001]
    T -->|HTTP| CA[Cart :3002]
```

## Folder structure

```text
ai-buddy/
├── .env.example
├── package.json
├── server.js
└── src/
    ├── agent/
    │   ├── agent.js
    │   └── tools.js
    ├── app.js
    ├── controllers/
    │   └── ai.controller.js
    ├── db/
    │   └── db.js
    ├── middlewares/
    │   └── auth.middleware.js
    ├── routes/
    │   └── ai.route.js
    └── socket/
        └── socket.server.js
```

## How it works

### Agent graph

```mermaid
flowchart LR
    S([Start]) --> CH[chat: call Gemini]
    CH -->|tool calls| TL[tools: run them]
    TL --> CH
    CH -->|no tool calls| E([End])
```

### Example conversation

```mermaid
sequenceDiagram
    participant C as Client
    participant AI as AI Buddy
    participant G as Gemini
    participant P as Product
    C->>AI: message "find headphones"
    AI->>G: Prompt
    G-->>AI: Call searchproducts
    AI->>P: GET /api/products?q=headphones
    P-->>AI: Results
    AI->>G: Tool result
    G-->>AI: Reply text
    AI-->>C: message
```

## Socket.IO interface

Connect with an access token in `auth.token`, the `Authorization` header, or a `token` / `accessToken` cookie.

| Event | Direction | Payload |
|---|---|---|
| `message` | Client → server | Text prompt |
| `message` | Server → client | Reply text |
| `error` | Server → client | `{ message }` |

```js
const socket = io("http://localhost:3005", { auth: { token: accessToken } });
socket.emit("message", "Find me wireless headphones");
socket.on("message", console.log);
```

## Agent tools

| Tool | Calls |
|---|---|
| `searchproducts` | `GET :3001/api/products?q=` |
| `addProductToCart` | `POST :3002/api/cart/items` |

## Environment variables

Create `.env` inside this folder.

| Variable | Purpose |
|---|---|
| `PORT` | Set to `3005` |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Access token secret, same value in every service |
| `GOOGLE_API_KEY` | Gemini API key |

## Run locally

```bash
cd ai-buddy
npm install
npm run dev
```

## Known limitations

- No conversation memory: each message is handled on its own.
- No REST endpoints beyond `/health`.
- Service URLs are hardcoded; CORS allows all origins.
- No automated tests.
