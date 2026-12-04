import { api, unwrap } from "@/lib/api";

// params: { q, minprice, maxprice, skip, limit } (limit max 20)
export const getProducts = (params) =>
  api.get("/products", { params }).then((res) => unwrap(res).products);

export const getProduct = (id) =>
  api
    .get(`/products/${id}`)
    .then((res) => res.data.productData ?? res.data.data?.product ?? res.data.data);
