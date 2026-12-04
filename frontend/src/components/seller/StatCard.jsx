import styles from "./StatCard.module.scss";

export function StatCard({ label, value, icon }) {
  return (
    <div className={styles.card}>
      <div className={styles.top}>
        <span className={styles.label}>{label}</span>
        {icon && <span className={styles.icon}>{icon}</span>}
      </div>
      <div className={styles.value}>{value}</div>
    </div>
  );
}
