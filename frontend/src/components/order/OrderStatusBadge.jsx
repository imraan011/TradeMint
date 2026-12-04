import { Badge } from "@/components/ui/Badge";

const STATUS_TONE = {
  pending: "warning",
  confirmed: "neutral",
  shipped: "neutral",
  delivered: "success",
  canceled: "danger",
  cancelled: "danger",
};

export function OrderStatusBadge({ status = "pending" }) {
  const key = String(status).toLowerCase();
  const tone = STATUS_TONE[key] ?? "neutral";
  const label = key === "canceled" ? "cancelled" : key;

  return (
    <Badge tone={tone}>
      <span style={{ textTransform: "capitalize" }}>{label}</span>
    </Badge>
  );
}
