import { useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { Button } from "@astryxdesign/core/Button";
import { api, getBatch, img, money, payForOrder } from "../api";
import { useLoad } from "../hooks";
import { Loading, Problem, Stamp, STATUS } from "../components/bits";
import { BillRows } from "../components/CartDrawer";

const STEPS = ["pending", "confirmed", "shipped", "delivered"];

export default function OrderDetail() {
  const { id } = useParams();
  const [problem, setProblem] = useState(useLocation().state?.problem ?? "");
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const { data, error, loading, reload } = useLoad(async () => {
    const { order } = await api(`/orders/${id}`);
    return { order, products: await getBatch(order.items.map((i) => i.productId)) };
  }, [id]);

  if (error) return <div className="container page"><Problem message={error} onRetry={reload} /></div>;
  if (loading && !data) return <div className="container page"><Loading /></div>;

  const { order, products } = data;
  const status = order.status.toLowerCase();
  const at = STEPS.indexOf(status);
  const run = async (fn) => {
    setBusy(true);
    setProblem("");
    try {
      await fn();
      reload();
    } catch (e) {
      setProblem(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container page">
      <div className="row row--head">
        <h1>Order <span className="fig">#{id.slice(-6)}</span></h1>
        <Stamp status={status} />
      </div>
      <Problem message={problem} />
      {status !== "canceled" && (
        <ol className="track">
          {STEPS.map((s, i) => (
            <li key={s} data-done={i <= at} aria-current={i === at ? "step" : undefined}>{i === 0 ? "Placed" : STATUS[s]}</li>
          ))}
        </ol>
      )}
      {status === "shipped" && order.deliveryOtp && (
        <div className="board ticket">
          <p>Delivery code. Share it only when the parcel is in your hand.</p>
          <p className="ticket-code fig">{order.deliveryOtp}</p>
        </div>
      )}
      <div className="split">
        <section className="stack">
          {order.items.map((item) => {
            const p = products.find((x) => x._id === item.productId);
            return (
              <div className="line" key={item.productId}>
                <img src={img(p, 120)} alt="" />
                <div>
                  <strong>{p?.title ?? "Product no longer listed"}</strong>
                  <span className="fig">{money(item.price.amount)} × {item.quantity}</span>
                </div>
              </div>
            );
          })}
          <p>Delivering to {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}</p>
        </section>
        <aside className="stock sheet sheet--side">
          <BillRows totals={{ subtotal: order.totalAmount - order.tax - order.shippingCharges, tax: order.tax, shipping: order.shippingCharges, total: order.totalAmount }} />
          {status === "pending" && (
            <>
              <Button variant="primary" label="Pay now" isLoading={busy} onClick={() => run(() => payForOrder(id))} />
              <Button
                variant={confirming ? "destructive" : "ghost"}
                label={confirming ? "Yes, cancel this order" : "Cancel order"}
                onClick={() => (confirming ? run(() => api(`/orders/${id}/cancel`, { method: "POST" })) : setConfirming(true))}
              />
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
