import clsx from "clsx";
import { Spinner } from "./Spinner";
import styles from "./Button.module.scss";

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  as: Component = "button",
  className,
  children,
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <Component
      className={clsx(styles.button, styles[variant], styles[size], className)}
      disabled={Component === "button" ? isDisabled : undefined}
      aria-disabled={isDisabled || undefined}
      {...props}
    >
      {loading && <Spinner size="sm" />}
      {children}
    </Component>
  );
}
