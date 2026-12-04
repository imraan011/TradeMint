import { useQueries } from "@tanstack/react-query";
import { getProduct } from "@/services/productService";
import { PriceTag } from "@/components/ui/PriceTag";
import styles from "./CartSummary.module.scss";

export function CartSummary({ items = [], totalAmount = 0, actions }) {
  const productQueries = useQueries({
    queries: items.map((item) => {
      const id = item.productId?._id ?? item.productId;
      return {
        queryKey: ["product", id],
        queryFn: () => getProduct(id),
        enabled: Boolean(id) && typeof item.productId !== "object",
        staleTime: 60_000,
      };
    }),
  });

  // Backend totalAmount 0 ho to cached product prices se fallback subtotal dikhao
  const computedSubtotal = items.reduce((sum, item, idx) => {
    const product =
      typeof item.productId === "object"
        ? item.productId
        : productQueries[idx]?.data;
    const price = product?.price?.amount ?? 0;
    return sum + price * (item.quantity ?? 0);
  }, 0);

  const displayTotal = totalAmount > 0 ? totalAmount : computedSubtotal;

  return (
    <div className={styles.summary}>
      <div className={styles.row}>
        <span>Subtotal</span>
        <PriceTag amount={displayTotal} />
      </div>

      <p className={styles.note}>Taxes &amp; shipping will be calculated at checkout.</p>

      <div className={styles.totalRow}>
        <span>Total</span>
        <PriceTag amount={displayTotal} className={styles.totalValue} />
      </div>

      {actions && <div className={styles.actions}>{actions}</div>}
    </div>
  );
}
