import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { SearchBar } from "./SearchBar";
import { CartBadge } from "./CartBadge";
import { UserMenu } from "./UserMenu";
import styles from "./Navbar.module.scss";

export function Navbar({ cartCount = 0, onOpenCart }) {
  const { isAuthenticated, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.topRow}>
          <div className={styles.left}>
            <button
              type="button"
              className={styles.menuBtn}
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <Link to="/" className={styles.logo} onClick={() => setMobileOpen(false)}>
              TradeMint
            </Link>
          </div>

          <div className={styles.desktopSearch}>
            <SearchBar />
          </div>

          <div className={styles.right}>
            <CartBadge count={cartCount} onClick={onOpenCart} />

            {!loading && isAuthenticated && <UserMenu />}

            {!loading && !isAuthenticated && (
              <div className={styles.authBtns}>
                <Button as={Link} to="/login" variant="ghost" size="sm">
                  Login
                </Button>
                <Button as={Link} to="/register" size="sm">
                  Register
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* mobile (<768px) par search bar niche alag row mein */}
        <div className={styles.mobileSearch}>
          <SearchBar />
        </div>

        {mobileOpen && (
          <nav className={styles.mobileNav} aria-label="Mobile navigation">
            <Link to="/products" onClick={() => setMobileOpen(false)}>
              All Products
            </Link>
            {!loading && !isAuthenticated && (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  Login
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>
                  Register
                </Link>
              </>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
