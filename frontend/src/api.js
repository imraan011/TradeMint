let token = null;
let refreshing = null;

export const getToken = () => token;

async function raw(path, { method = "GET", body, signal } = {}) {
  const isForm = body instanceof FormData;
  const res = await fetch(`/api${path}`, {
    method,
    signal,
    credentials: "include",
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(body && !isForm && { "Content-Type": "application/json" }),
    },
    body: body && !isForm ? JSON.stringify(body) : body,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      json.error?.details?.[0]?.msg || json.error?.message || json.message || json.error || `Request failed (${res.status})`;
    throw Object.assign(new Error(message), { status: res.status });
  }
  return json;
}

// One shared refresh, so parallel 401s do not each rotate the session.
export function refreshSession() {
  refreshing ??= raw("/auth/refresh", { method: "POST" })
    .then((r) => {
      token = r.data.accessToken;
      return r.data.user;
    })
    .catch((e) => {
      token = null;
      throw e;
    })
    .finally(() => (refreshing = null));
  return refreshing;
}

export async function api(path, options) {
  try {
    return await raw(path, options);
  } catch (e) {
    if (e.status !== 401 || path.startsWith("/auth/")) throw e;
    await refreshSession();
    return raw(path, options);
  }
}

async function signIn(path, body) {
  const r = await raw(path, { method: "POST", body });
  token = r.data.accessToken;
  return r.data.user;
}
export const login = (body) => signIn("/auth/login", body);
export const register = (body) => signIn("/auth/register", body);
export const logout = () => raw("/auth/logout", { method: "POST" }).finally(() => (token = null));

export const getProducts = (params = {}, signal) => {
  const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== "" && v != null));
  return api(`/products?${query}`, { signal }).then((r) => r.data.products);
};
export const getProduct = (id) => api(`/products/${id}`).then((r) => r.productData);
export const getBatch = (ids) =>
  ids.length ? api("/products/batch", { method: "POST", body: { ids } }).then((r) => r.data.products) : Promise.resolve([]);

export function img(product, width) {
  const url = product?.image?.[0]?.url;
  if (!url || !url.includes("ik.imagekit.io")) return url;
  return `${url}${url.includes("?") ? "&" : "?"}tr=w-${width}`;
}

export const money = (amount, currency = "INR") =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount ?? 0);

// Mirrors the order service: 18% tax, ₹50 shipping up to ₹1000.
export const bill = (subtotal) => {
  const tax = Math.round(subtotal * 0.18);
  const shipping = subtotal > 1000 ? 0 : 50;
  return { subtotal, tax, shipping, total: subtotal + tax + shipping };
};

function loadRazorpay() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = resolve;
    s.onerror = () => reject(new Error("Razorpay could not load. Check your connection."));
    document.body.appendChild(s);
  });
}

export async function payForOrder(orderId) {
  const key = import.meta.env.VITE_RAZORPAY_KEY;
  if (!key) throw new Error("Add VITE_RAZORPAY_KEY to frontend/.env to take payments.");
  await loadRazorpay();
  const { payment } = await api(`/payments/create/${orderId}`, { method: "POST" });
  return new Promise((resolve, reject) => {
    new window.Razorpay({
      key,
      name: "TradeMint",
      order_id: payment.razorpay_order_id,
      amount: Math.round(payment.amount * 100),
      currency: payment.currency,
      handler: (result) => api("/payments/verify", { method: "POST", body: result }).then(resolve, reject),
      modal: { ondismiss: () => reject(new Error("Payment was closed. Your order is saved and you can pay later.")) },
    }).open();
  });
}
