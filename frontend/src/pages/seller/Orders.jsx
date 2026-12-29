import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@astryxdesign/core/Button";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { TextInput } from "@astryxdesign/core/TextInput";
import { api, getBatch, money } from "../../api";
import { useLoad } from "../../hooks";
import { Loading, Problem, Stamp, STATUS } from "../../components/bits";

function OrderRow({ order, titles, onChange }) {
  const [otp, setOtp] = useState("");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const status = order.status.toLowerCase();
  const a = order.shippingAddress;

  const move = async (next) => {
    setBusy(true);
    setProblem("");
    try {
      await api(`/orders/${order._id}/status`, { method: "PATCH", body: { status: next, otp } });
      onChange(order._id, next);
    } catch (e) {
      setProblem(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="stock panel">
      <div className="row"><strong className="fig">#{order._id.slice(-6)}</strong><Stamp status={status} /></div>
      {order.items.map((i) => (
        <p className="row" key={i.productId}><span>{titles[i.productId] ?? "Product"} × {i.quantity}</span><span className="fig">{money(i.price.amount * i.quantity)}</span></p>
      ))}
      <p className="note">{a.street}, {a.city}, {a.state} {a.pincode}</p>
      <Problem message={problem} />
      {status === "confirmed" && <Button variant="primary" label="Mark shipped" isLoading={busy} onClick={() => move("shipped")} />}
      {status === "shipped" && (
        <div className="otp">
          <TextInput label="Buyer's delivery code" inputMode="numeric" value={otp} onChange={setOtp} />
          <Button variant="primary" label="Mark delivered" isDisabled={otp.length !== 6} isLoading={busy} onClick={() => move("delivered")} />
        </div>
      )}
      {status === "pending" && <p className="note">You can ship once the buyer has paid.</p>}
    </article>
  );
}

export default function SellerOrders() {
  const [params, setParams] = useSearchParams();
  const filter = params.get("status") ?? "all";
  const { data, error, loading, reload, setData } = useLoad(async () => {
    const [orderRes, productRes] = await Promise.all([api("/orders/seller"), api("/products/seller")]);
    return {
      orders: orderRes.orders ?? [],
      titles: Object.fromEntries((productRes.products ?? []).map((p) => [p._id, p.title])),
    };
  }, []);
  const shown = data?.orders.filter((o) => filter === "all" || o.status.toLowerCase() === filter) ?? [];
  const onChange = (id, status) => setData((d) => ({ ...d, orders: d.orders.map((o) => (o._id === id ? { ...o, status } : o)) }));

  return (
    <div className="container page">
      <h1>Orders</h1>
      <div className="scroll">
        <SegmentedControl label="Filter by status" value={filter} onChange={(status) => setParams(status === "all" ? {} : { status })}>
          <SegmentedControlItem value="all" label="All" />
          {Object.entries(STATUS).map(([value, label]) => <SegmentedControlItem key={value} value={value} label={label} />)}
        </SegmentedControl>
      </div>
      <Problem message={error} onRetry={reload} />
      {loading && <Loading />}
      {data && shown.length === 0 && <EmptyState title="No orders here" />}
      <div className="stack">
        {shown.map((o) => <OrderRow key={o._id} order={o} titles={data.titles} onChange={onChange} />)}
      </div>
    </div>
  );
}
