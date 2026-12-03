import clsx from "clsx";
import styles from "./Badge.module.scss";

export function Badge({ tone = "neutral", className, children }) {
  return (
    <span className={clsx(styles.badge, styles[tone], className)}>
      {children}
    </span>
  );
}
