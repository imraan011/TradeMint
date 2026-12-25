# TradeMint frontend

React + Vite, Astryx components, custom 3D scenes with react-three-fiber.

## Run
    npm install
    cp .env.example .env    # set VITE_RAZORPAY_KEY to take payments
    npm run dev

vite.config.js proxies /api and socket.io to the backend services.

## Pages
Buyer: /, /shop, /shop/:id, /auth, /checkout, /orders, /orders/:id, /account, cart drawer, assistant chat.
Seller: /seller, /seller/products, /seller/orders.

## Where to change things
- Colours and fonts: src/tokens.css
- 3D scenes: src/three/

## Needed in the backend
Sort and category filters need the product-filter-loadmore-fix.patch applied to the product service.
