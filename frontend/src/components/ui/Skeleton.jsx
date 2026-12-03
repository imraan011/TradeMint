import clsx from "clsx";
import styles from "./Skeleton.module.scss";

export function Skeleton({ width = "100%", height = 16, radius, className }) {
  return (
    <span
      className={clsx(styles.skeleton, className)}
      style={{ width, height, borderRadius: radius }}
      aria-hidden="true"
    />
  );
}
