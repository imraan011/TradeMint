import { api } from "@/lib/api";

export const createOrder = (payload) =>
  api.post("/orders", payload).then((res) => res.data.data?.order ?? res.data.order);

export const getMyOrders = (params) =>
  api.get("/orders/me", { params }).then((res) => ({
    orders: res.data.data?.orders ?? res.data.orders ?? [],
    meta: res.data.data?.meta ?? res.data.meta ?? { page: 1, totalPages: 1 },
  }));

export const getOrder = (id) =>
  api.get(`/orders/${id}`).then((res) => res.data.data?.order ?? res.data.order);

export const cancelOrder = (id) =>
  api.post(`/orders/${id}/cancel`).then((res) => res.data.data?.order ?? res.data.order);

export const updateOrderAddress = (id, shippingAddress) =>
  api
    .patch(`/orders/${id}/address`, { shippingAddress })
    .then((res) => res.data.data?.order ?? res.data.order);
