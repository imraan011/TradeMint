import { useEffect, useState } from "react";
import { ShoppingBag } from "lucide-react";
import { useSellerOrders, useUpdateOrderStatus } from "@/hooks/useSellerDashboard";
import { getErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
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
  const [deliverTargetId, setDeliverTargetId] = useState(null);
  const [otp, setOtp] = useState("");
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
                        onClick={() => {
                          setOtp("");
                          setDeliverTargetId(id);
                        }}
                      >
                        Verify &amp; Deliver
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

      <Modal
        open={Boolean(deliverTargetId)}
        onClose={() => setDeliverTargetId(null)}
        title="Verify Delivery OTP"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!deliverTargetId) return;
            await statusMutation.mutateAsync({
              orderId: deliverTargetId,
              status: "delivered",
              otp: otp.trim(),
            });
            setDeliverTargetId(null);
            setOtp("");
          }}
          style={{ display: "flex", flexDirection: "column", gap: 14 }}
        >
          <Input
            label="6-digit Delivery OTP (from customer)"
            placeholder="123456"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            required
          />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <Button type="button" variant="secondary" onClick={() => setDeliverTargetId(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={statusMutation.isPending} disabled={otp.trim().length < 6}>
              Confirm Delivery
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
