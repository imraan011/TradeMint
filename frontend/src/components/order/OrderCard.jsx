import { Link } from "react-router-dom";
import { formatDate } from "@/lib/format";
import { PriceTag } from "@/components/ui/PriceTag";
import { OrderStatusBadge } from "./OrderStatusBadge";
import styles from "./OrderCard.module.scss";

export function OrderCard({ order }) {
  const id = order._id ?? order.id;
  const itemCount = (order.items ?? []).reduce((sum, i) => sum + (i.quantity ?? 0), 0);

  return (
    <Link to={`/orders/${id}`} className={styles.card}>
      <div className={styles.top}>
        <span className={styles.orderId}>Order #{String(id).slice(-8)}</span>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className={styles.meta}>
        <span>{order.createdAt ? formatDate(order.createdAt) : "—"}</span>
        <span>
          {itemCount} {itemCount === 1 ? "item" : "items"}
        </span>
      </div>

      <div className={styles.bottom}>
        <span className={styles.totalLabel}>Total</span>
        <PriceTag amount={order.totalAmount ?? 0} className={styles.total} />
      </div>
    </Link>
  );
}
