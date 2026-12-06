import { api } from "@/lib/api";

export const getMetrics = () =>
  api.get("/seller/dashboard/metrics").then((res) => res.data.data ?? res.data);

export const getSellerOrders = (params) =>
  api.get("/seller/dashboard/orders", { params }).then((res) => {
    const payload = res.data.data ?? res.data;
    return Array.isArray(payload) ? payload : payload?.orders ?? [];
  });

export const getSellerProducts = (params) =>
  api.get("/seller/dashboard/products", { params }).then((res) => {
    const payload = res.data.data ?? res.data;
    return {
      products: payload?.products ?? [],
      lowStockProducts: payload?.lowStockProducts ?? [],
    };
  });

export const createProduct = (formData) =>
  api
    .post("/products", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((res) => res.data.data?.product ?? res.data.product ?? res.data.data);

export const updateProduct = (id, data) =>
  api
    .patch(`/products/${id}`, data)
    .then((res) => res.data.data?.product ?? res.data.product ?? res.data.data);

export const deleteProduct = (id) =>
  api.delete(`/products/${id}`).then((res) => res.data);

export const updateOrderStatus = (orderId, status, otp) =>
  api
    .patch(`/orders/${orderId}/status`, { status, ...(otp ? { otp } : {}) })
    .then((res) => res.data.order ?? res.data);
