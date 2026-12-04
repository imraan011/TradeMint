import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, LayoutDashboard, LogOut, Package, User } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import styles from "./UserMenu.module.scss";

export function UserMenu() {
  const { user, role, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  // bahar click ya Escape par dropdown band karo
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div className={styles.wrapper} ref={menuRef}>
      <button
        type="button"
        className={styles.trigger}
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <User size={16} />
        <span className={styles.name}>{user?.username}</span>
        <ChevronDown size={14} className={open ? styles.chevronOpen : undefined} />
      </button>

      {open && (
        <div className={styles.dropdown} role="menu">
          <div className={styles.header}>
            <span className={styles.username}>{user?.username}</span>
            <span className={styles.email}>{user?.email}</span>
          </div>

          <Link
            to="/orders"
            className={styles.item}
            role="menuitem"
            onClick={() => setOpen(false)}
          >
            <Package size={15} />
            My Orders
          </Link>

          <Link
            to="/profile"
            className={styles.item}
            role="menuitem"
            onClick={() => setOpen(false)}
          >
            <User size={15} />
            Profile &amp; Addresses
          </Link>

          {role === "SELLER" && (
            <Link
              to="/seller"
              className={styles.item}
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              <LayoutDashboard size={15} />
              Seller Dashboard
            </Link>
          )}

          <button
            type="button"
            className={`${styles.item} ${styles.logout}`}
            role="menuitem"
            onClick={() => {
              setOpen(false);
              logout();
            }}
          >
            <LogOut size={15} />
            Logout
          </button>
        </div>
      )}
    </div>
  );
}
