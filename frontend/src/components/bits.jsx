import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Skeleton } from "@astryxdesign/core/Skeleton";

export const STATUS = {
  pending: "Awaiting payment",
  confirmed: "Paid",
  shipped: "Shipped",
  delivered: "Delivered",
  canceled: "Canceled",
};

// The pressed coral ink is kept for settled states; the rest are ink outlines.
export function Stamp({ status }) {
  const s = String(status).toLowerCase();
  const settled = s === "confirmed" || s === "delivered";
  return <span className={settled ? "stamp stamp--settled" : "stamp"}>{STATUS[s] ?? status}</span>;
}

export function Problem({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="problem">
      <Banner status="error" title={message} />
      {onRetry && <Button label="Try again" onClick={onRetry} />}
    </div>
  );
}

export const Loading = ({ rows = 3, height = 72 }) => (
  <div className="stack" aria-busy="true">
    {Array.from({ length: rows }, (_, i) => (
      <Skeleton key={i} height={height} index={i} />
    ))}
  </div>
);
