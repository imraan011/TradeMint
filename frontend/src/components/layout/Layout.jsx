import { useState } from "react";
import { Outlet } from "react-router-dom";
import { useCart } from "@/hooks/useCart";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import styles from "./Layout.module.scss";

export function Layout() {
  const [cartOpen, setCartOpen] = useState(false);
  const { itemCount } = useCart();

  return (
    <div className={styles.shell}>
      <Navbar cartCount={itemCount} onOpenCart={() => setCartOpen(true)} />

      <main className={styles.main}>
        <Outlet />
      </main>

      <Footer />

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <ChatWidget />
    </div>
  );
}
