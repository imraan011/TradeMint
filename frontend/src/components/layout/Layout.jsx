import { useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import styles from "./Layout.module.scss";

export function Layout() {
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <div className={styles.shell}>
      <Navbar cartCount={0} onOpenCart={() => setCartOpen(true)} />

      <main className={styles.main}>
        <Outlet />
      </main>

      <Footer />

      <Drawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        side="right"
        title="Your Cart"
      >
        <p className={styles.cartPlaceholder}>
          Cart drawer will load your items once Phase F (Cart) is connected.
        </p>
        <Button as={Link} to="/cart" onClick={() => setCartOpen(false)}>
          Go to Cart
        </Button>
      </Drawer>
    </div>
  );
}
