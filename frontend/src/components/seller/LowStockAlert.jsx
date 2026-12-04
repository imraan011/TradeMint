import { AlertTriangle } from "lucide-react";
import styles from "./LowStockAlert.module.scss";

export function LowStockAlert({ products = [] }) {
  if (!products.length) return null;

  return (
    <div className={styles.banner} role="alert">
      <AlertTriangle size={18} />
      <span>
        <strong>{products.length}</strong>{" "}
        {products.length === 1 ? "product is" : "products are"} running low on stock.
      </span>
    </div>
  );
}
