import { Minus, Plus } from "lucide-react";
import styles from "./QuantityStepper.module.scss";

export function QuantityStepper({
  value,
  min = 1,
  max = Infinity,
  onChange,
  disabled = false,
}) {
  return (
    <div className={styles.stepper}>
      <button
        type="button"
        className={styles.btn}
        disabled={disabled || value <= min}
        onClick={() => onChange(value - 1)}
        aria-label="Decrease quantity"
      >
        <Minus size={14} />
      </button>
      <span className={styles.value} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={styles.btn}
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
        aria-label="Increase quantity"
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
