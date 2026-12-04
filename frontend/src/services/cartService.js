import { api } from "@/lib/api";

// Backend kabhi { data: { cart } } aur kabhi top-level { cart } bhejta hai
const extractCart = (res) =>
  res.data.data?.cart ?? res.data.cart ?? { items: [], totalAmount: 0 };

export const getCart = () => api.get("/cart").then(extractCart);

export const addItem = (productId, quantity = 1) =>
  api.post("/cart/items", { productId, quantity }).then(extractCart);

export const updateItem = (productId, quantity) =>
  api.patch(`/cart/items/${productId}`, { quantity }).then(extractCart);

export const removeItem = (productId) =>
  api.delete(`/cart/items/${productId}`).then(extractCart);

export const clearCart = () => api.delete("/cart").then(extractCart);
