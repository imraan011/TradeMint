import clsx from "clsx";
import styles from "./Spinner.module.scss";

export function Spinner({ size = "md", className, label = "Loading" }) {
  return (
    <span
      className={clsx(styles.spinner, styles[size], className)}
      role="status"
      aria-label={label}
    />
  );
}
