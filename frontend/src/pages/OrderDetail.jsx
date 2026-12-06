import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useCancelOrder, useOrder, useUpdateOrderAddress } from "@/hooks/useOrders";
import { usePayment } from "@/hooks/usePayment";
import { getErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { PriceTag } from "@/components/ui/PriceTag";
import { Spinner } from "@/components/ui/Spinner";
import { AddressSelector } from "@/components/address/AddressSelector";
import { OrderStatusBadge } from "@/components/order/OrderStatusBadge";
import { OrderTimeline } from "@/components/order/OrderTimeline";
import styles from "./OrderDetail.module.scss";

export function OrderDetail() {
  const { id } = useParams();

  useEffect(() => {
    document.title = id ? `Order #${id.slice(-8)} — TradeMint` : "Order Detail — TradeMint";
  }, [id]);
  const { user } = useAuth();
  const { pay, paying } = usePayment();
  const { data: order, isLoading, isError, error, refetch } = useOrder(id);
  const cancelMutation = useCancelOrder(id);
  const updateAddrMutation = useUpdateOrderAddress(id);

  const [cancelOpen, setCancelOpen] = useState(false);
  const [addrOpen, setAddrOpen] = useState(false);
  const [selectedAddr, setSelectedAddr] = useState(null);

  if (isLoading) {
    return (
      <div className={styles.center}>
        <Spinner size="lg" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <EmptyState
        title="Order not found"
        text={isError ? getErrorMessage(error) : "We could not find this order."}
        action={
          <Button onClick={refetch} variant="secondary">
            Retry
          </Button>
        }
      />
    );
  }

  const orderId = order._id ?? order.id;
  const isPending = String(order.status).toLowerCase() === "pending";
  const addr = order.shippingAddress;

  const handleConfirmCancel = async () => {
    await cancelMutation.mutateAsync();
    setCancelOpen(false);
  };

  const handleSaveAddress = async () => {
    if (!selectedAddr) return;
    const { street, city, state, pincode, country, phone } = selectedAddr;
    await updateAddrMutation.mutateAsync({ street, city, state, pincode, country, phone });
    setAddrOpen(false);
  };

  return (
    <div className={styles.page}>
      <Link to="/orders" className={styles.backLink}>
        <ArrowLeft size={16} />
        Back to orders
      </Link>

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Order #{String(orderId).slice(-8)}</h1>
          <p className={styles.date}>
            Placed on {order.createdAt ? formatDate(order.createdAt) : "—"}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <section className={styles.card}>
        <OrderTimeline status={order.status} />
        {String(order.status).toLowerCase() === "shipped" && order.deliveryOtp && (
          <div
            style={{
              marginTop: 14,
              padding: "12px 16px",
              borderRadius: "var(--radius)",
              backgroundColor: "var(--surface)",
              border: "1px dashed var(--accent)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <span style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>
              Share this 6-digit Delivery OTP upon delivery:
            </span>
            <strong style={{ fontSize: "1.25rem", letterSpacing: "0.2em", fontFamily: "monospace" }}>
              {order.deliveryOtp}
            </strong>
          </div>
        )}
      </section>

      <section className={styles.card}>
        <h2 className={styles.sectionTitle}>Items</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Product</th>
                <th>Qty</th>
                <th>Unit Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {(order.items ?? []).map((item, idx) => {
                const pid = item.productId?._id ?? item.productId;
                const name = item.title ?? item.productId?.title ?? `Product #${String(pid).slice(-6)}`;
                const unit = item.price?.amount ?? 0;
                const currency = item.price?.currency ?? "INR";

                return (
                  <tr key={pid ?? idx}>
                    <td>
                      <Link to={`/products/${pid}`} className={styles.productLink}>
                        {name}
                      </Link>
                    </td>
                    <td>{item.quantity}</td>
                    <td>
                      <PriceTag amount={unit} currency={currency} />
                    </td>
                    <td>
                      <PriceTag amount={unit * item.quantity} currency={currency} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className={styles.grid}>
        <section className={styles.card}>
          <h2 className={styles.sectionTitle}>Shipping Address</h2>
          {addr ? (
            <div className={styles.addrBlock}>
              <p className={styles.bold}>{addr.street}</p>
              <p>
                {addr.city}, {addr.state} — {addr.pincode}
              </p>
              <p>{addr.country}</p>
              {addr.phone && <p>Phone: {addr.phone}</p>}
            </div>
          ) : (
            <p className={styles.muted}>No shipping address recorded.</p>
          )}
        </section>

        <section className={styles.card}>
          <h2 className={styles.sectionTitle}>Payment Summary</h2>
          <div className={styles.summaryRows}>
            <div className={styles.row}>
              <span>Tax (GST)</span>
              <PriceTag amount={order.tax ?? 0} />
            </div>
            <div className={styles.row}>
              <span>Shipping</span>
              <PriceTag amount={order.shippingCharges ?? 0} />
            </div>
            <div className={`${styles.row} ${styles.totalRow}`}>
              <span>Total</span>
              <PriceTag amount={order.totalAmount ?? 0} />
            </div>
          </div>
        </section>
      </div>

      {isPending && (
        <div className={styles.actions}>
          <Button loading={paying} onClick={() => pay(order, user)}>
            Pay now
          </Button>
          <Button variant="secondary" onClick={() => setAddrOpen(true)}>
            Change address
          </Button>
          <Button variant="danger" onClick={() => setCancelOpen(true)}>
            Cancel order
          </Button>
        </div>
      )}

      <Modal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel this order?"
      >
        <p className={styles.muted}>
          Are you sure you want to cancel Order #{String(orderId).slice(-8)}?
        </p>
        <div className={styles.modalActions}>
          <Button variant="secondary" onClick={() => setCancelOpen(false)}>
            Keep order
          </Button>
          <Button
            variant="danger"
            loading={cancelMutation.isPending}
            onClick={handleConfirmCancel}
          >
            Yes, cancel order
          </Button>
        </div>
      </Modal>

      <Modal
        open={addrOpen}
        onClose={() => setAddrOpen(false)}
        title="Change Shipping Address"
      >
        <AddressSelector
          selectedId={selectedAddr?._id ?? selectedAddr?.id}
          onSelect={setSelectedAddr}
        />
        <div className={styles.modalActions}>
          <Button variant="secondary" onClick={() => setAddrOpen(false)}>
            Cancel
          </Button>
          <Button
            disabled={!selectedAddr}
            loading={updateAddrMutation.isPending}
            onClick={handleSaveAddress}
          >
            Update Address
          </Button>
        </div>
      </Modal>
    </div>
  );
}
