import { Check, XCircle } from "lucide-react";
import clsx from "clsx";
import styles from "./OrderTimeline.module.scss";

const STEPS = ["pending", "confirmed", "shipped", "delivered"];

export function OrderTimeline({ status = "pending" }) {
  const normalized = String(status).toLowerCase();
  const isCancelled = normalized === "canceled" || normalized === "cancelled";

  if (isCancelled) {
    return (
      <div className={styles.cancelled}>
        <XCircle size={18} />
        <span>This order was cancelled.</span>
      </div>
    );
  }

  const currentIdx = Math.max(0, STEPS.indexOf(normalized));

  return (
    <ol className={styles.timeline} aria-label="Order progress">
      {STEPS.map((step, idx) => {
        const isDone = idx <= currentIdx;
        const isCurrent = idx === currentIdx;

        return (
          <li
            key={step}
            className={clsx(
              styles.step,
              isDone && styles.done,
              isCurrent && styles.current,
            )}
          >
            <span className={styles.dot}>
              {isDone && <Check size={12} />}
            </span>
            <span className={styles.label}>{step}</span>
          </li>
        );
      })}
    </ol>
  );
}
