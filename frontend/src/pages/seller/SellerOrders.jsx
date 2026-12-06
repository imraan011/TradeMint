import { useEffect, useState } from "react";
import { ShoppingBag } from "lucide-react";
import { useSellerOrders, useUpdateOrderStatus } from "@/hooks/useSellerDashboard";
import { getErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { PriceTag } from "@/components/ui/PriceTag";
import { Spinner } from "@/components/ui/Spinner";
import { OrderStatusBadge } from "@/components/order/OrderStatusBadge";
import styles from "./SellerPages.module.scss";

const PAGE_SIZE = 10;

export function SellerOrders() {
  useEffect(() => {
    document.title = "Seller Orders — TradeMint";
  }, []);
  const [page, setPage] = useState(1);
  const { data: orders = [], isLoading, isError, error, refetch } = useSellerOrders();
  const statusMutation = useUpdateOrderStatus();

  if (isLoading) {
    return (
      <div className={styles.center}>
        <Spinner size="lg" />
      </div>
    );
  }

  if (isError) {
    return (
      <EmptyState
        title="Could not load seller orders"
        text={getErrorMessage(error)}
        action={<Button onClick={refetch}>Retry</Button>}
      />
    );
  }

  if (!orders.length) {
    return (
      <EmptyState
        icon={<ShoppingBag size={40} />}
        title="No orders yet"
        text="Customer orders for your products will appear here."
      />
    );
  }

  const totalPages = Math.max(1, Math.ceil(orders.length / PAGE_SIZE));
  const slice = orders.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Seller Orders</h1>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Date</th>
              <th>Buyer</th>
              <th>Items</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {slice.map((order) => {
              const id = order._id ?? order.id;
              const buyerName =
                order.buyer?.name || order.buyer?.email || order.user || "Customer";
              const itemCount = (order.items ?? order.products ?? []).length;
              const sellerAmount =
                order.totalAmount ??
                (order.items ?? []).reduce(
                  (sum, item) => sum + (item.price?.amount ?? 0) * (item.quantity ?? 0),
                  0,
                );

              return (
                <tr key={id}>
                  <td className={styles.mono}>#{String(id).slice(-8)}</td>
                  <td>{order.createdAt ? formatDate(order.createdAt) : "—"}</td>
                  <td>{buyerName}</td>
                  <td>{itemCount}</td>
                  <td>
                    <PriceTag amount={sellerAmount} />
                  </td>
                  <td>
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td>
                    {["pending", "confirmed"].includes(String(order.status).toLowerCase()) && (
                      <Button
                        size="sm"
                        variant="secondary"
                        loading={statusMutation.isPending}
                        onClick={() => statusMutation.mutate({ orderId: id, status: "shipped" })}
                      >
                        Mark Shipped
                      </Button>
                    )}
                    {String(order.status).toLowerCase() === "shipped" && (
                      <Button
                        size="sm"
                        loading={statusMutation.isPending}
                        onClick={() => statusMutation.mutate({ orderId: id, status: "delivered" })}
                      >
                        Mark Delivered
                      </Button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </div>
  );
}
