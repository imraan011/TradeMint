import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { LayoutDashboard, Menu, Package, ShoppingBag, Store, X } from "lucide-react";
import clsx from "clsx";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import styles from "./SellerLayout.module.scss";

const NAV_ITEMS = [
  { to: "/seller", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/seller/orders", label: "Orders", icon: ShoppingBag },
  { to: "/seller/products", label: "Products", icon: Package },
];

export function SellerLayout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className={styles.shell}>
      <aside className={clsx(styles.sidebar, sidebarOpen && styles.sidebarOpen)}>
        <div className={styles.brandRow}>
          <Link to="/seller" className={styles.brand} onClick={() => setSidebarOpen(false)}>
            TradeMint Seller
          </Link>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className={styles.nav} aria-label="Seller navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                clsx(styles.navLink, isActive && styles.navActive)
              }
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <Link to="/" className={styles.storeLink}>
            <Store size={15} />
            Back to Storefront
          </Link>
        </div>
      </aside>

      <div className={styles.mainWrap}>
        <header className={styles.topbar}>
          <button
            type="button"
            className={styles.menuBtn}
            onClick={() => setSidebarOpen(true)}
            aria-label="Open seller menu"
          >
            <Menu size={20} />
          </button>

          <div className={styles.userRow}>
            <span className={styles.username}>{user?.username}</span>
            <Button variant="secondary" size="sm" onClick={logout}>
              Logout
            </Button>
          </div>
        </header>

        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
