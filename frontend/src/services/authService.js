import { api, unwrap } from "@/lib/api";

export const register = (data) => api.post("/auth/register", data).then(unwrap);

export const login = (data) => api.post("/auth/login", data).then(unwrap);

export const logout = () => api.post("/auth/logout").then((res) => res.data);

export const getMe = () => api.get("/auth/me").then(unwrap);

export const updateMe = (data) => api.patch("/auth/users/me", data).then(unwrap);

export const getAddresses = () => api.get("/auth/users/me/addresses").then(unwrap);

export const addAddress = (data) => api.post("/auth/users/me/addresses", data).then(unwrap);

export const deleteAddress = (id) =>
  api.delete(`/auth/users/me/addresses/${id}`).then((res) => res.data);
