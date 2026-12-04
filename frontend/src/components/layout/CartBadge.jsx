import { ShoppingCart } from "lucide-react";
import styles from "./CartBadge.module.scss";

export function CartBadge({ count = 0, onClick }) {
  return (
    <button
      type="button"
      className={styles.button}
      onClick={onClick}
      aria-label={`Open cart (${count} items)`}
    >
      <ShoppingCart size={20} />
      {count > 0 && (
        <span className={styles.badge}>
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  );
}
