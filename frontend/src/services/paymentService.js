import { api } from "@/lib/api";

// orderId URL mein jaata hai, body nahi
export const createRazorpayOrder = (orderId) =>
  api.post(`/payments/create/${orderId}`).then((res) => res.data.payment ?? res.data.data);

export const verifyPayment = (payload) =>
  api.post("/payments/verify", payload).then((res) => res.data);

export const getPayment = (id) =>
  api.get(`/payments/${id}`).then((res) => res.data.payment ?? res.data.data);
