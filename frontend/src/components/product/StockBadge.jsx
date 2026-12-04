import { Badge } from "@/components/ui/Badge";

export function StockBadge({ stock = 0 }) {
  if (stock <= 0) {
    return <Badge tone="danger">Out of stock</Badge>;
  }
  if (stock <= 5) {
    return <Badge tone="warning">Only {stock} left</Badge>;
  }
  return <Badge tone="success">In stock</Badge>;
}
