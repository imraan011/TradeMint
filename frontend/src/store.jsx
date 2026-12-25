import { createContext, useCallback, useContext, useEffect, useState } from "react";
import * as API from "./api";

const Store = createContext(null);
export const useStore = () => useContext(Store);
const EMPTY = { items: [] };
const pickCart = (r) => r.data?.cart ?? r.cart ?? EMPTY;

export function StoreProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState(EMPTY);
  const [cartOpen, setCartOpen] = useState(false);
  const isBuyer = user?.roles === "USER";

  useEffect(() => {
    API.refreshSession().then(setUser, () => {}).finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!isBuyer) return setCart(EMPTY);
    API.api("/cart").then((r) => setCart(pickCart(r)), () => {});
  }, [isBuyer]);

  const cartCall = useCallback(async (path, options) => setCart(pickCart(await API.api(path, options))), []);

  const value = {
    user,
    ready,
    isBuyer,
    isSeller: user?.roles === "SELLER",
    cart,
    cartOpen,
    setCartOpen,
    count: cart.items.reduce((n, i) => n + i.quantity, 0),
    login: async (body) => {
      const u = await API.login(body);
      setUser(u);
      return u;
    },
    register: async (body) => {
      const u = await API.register(body);
      setUser(u);
      return u;
    },
    logout: async () => {
      await API.logout().catch(() => {});
      setUser(null);
    },
    addToCart: async (productId, quantity) => {
      await cartCall("/cart/items", { method: "POST", body: { productId, quantity } });
      setCartOpen(true);
    },
    setQuantity: (id, quantity) => cartCall(`/cart/items/${id}`, { method: "PATCH", body: { quantity } }),
    removeItem: (id) => cartCall(`/cart/items/${id}`, { method: "DELETE" }),
    clearLocalCart: () => setCart(EMPTY),
  };
  return <Store.Provider value={value}>{children}</Store.Provider>;
}
