import { formatPrice } from "@/lib/format";
import styles from "./PriceTag.module.scss";

export function PriceTag({ amount, currency = "INR", className }) {
  return (
    <span className={`${styles.price}${className ? ` ${className}` : ""}`}>
      {formatPrice(amount, currency)}
    </span>
  );
}
