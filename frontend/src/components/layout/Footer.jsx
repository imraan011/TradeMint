import { Link } from "react-router-dom";
import styles from "./Footer.module.scss";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <span className={styles.brand}>TradeMint</span>
        <div className={styles.links}>
          <Link to="/products">Products</Link>
          <Link to="/orders">Orders</Link>
          <Link to="/profile">Account</Link>
        </div>
        <p className={styles.copy}>© {new Date().getFullYear()} TradeMint</p>
      </div>
    </footer>
  );
}
