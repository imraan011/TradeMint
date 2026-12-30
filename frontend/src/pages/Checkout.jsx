import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@astryxdesign/core/Button";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { api, money, payForOrder } from "../api";
import { useLoad } from "../hooks";
import { useStore } from "../store";
import { Loading, Problem } from "../components/bits";
import AddressForm from "../components/AddressForm";
import { BillRows, useCartLines } from "../components/CartDrawer";

export default function Checkout() {
  const { cart, clearLocalCart } = useStore();
  const { lines, totals } = useCartLines();
  const addresses = useLoad(() => api("/auth/users/me/addresses").then((r) => r.data.addresses), []);
  const [picked, setPicked] = useState(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const navigate = useNavigate();
  const list = addresses.data ?? [];
  const chosen = list.find((a) => a._id === picked) ?? list[0];

  if (cart.items.length === 0 && !busy) {
    return <div className="container page"><EmptyState title="Nothing to check out" actions={<Link to="/shop">Go to the shop</Link>} /></div>;
  }

  const place = async () => {
    setBusy(true);
    setProblem("");
    let order;
    try {
      const { street, city, state, pincode, country } = chosen;
      const res = await api("/orders", { method: "POST", body: { shippingAddress: { street, city, state, pincode, country } } });
      const created = res.data.orders ?? [res.data.order];
      order = created[0];
      if (created.length === 1) {
        await payForOrder(order._id);
        clearLocalCart();
        navigate(`/orders/${order._id}`);
      } else {
        // Multi-seller cart splits into separate orders so each seller fulfills independently.
        clearLocalCart();
        navigate("/orders");
      }
    } catch (e) {
      // The order exists once created, so an unfinished payment continues on its page.
      if (order) {
        clearLocalCart();
        navigate(`/orders/${order._id}`, { state: { problem: e.message } });
      } else {
        setProblem(e.message);
        setBusy(false);
      }
    }
  };

  return (
    <div className="container page">
      <h1>Checkout</h1>
      <div className="split">
        <section className="stack">
          <h2>Deliver to</h2>
          <Problem message={addresses.error} onRetry={addresses.reload} />
          {addresses.loading && !addresses.data && <Loading rows={2} />}
          {list.map((a) => (
            <label className="stock choice" key={a._id}>
              <input type="radio" name="address" checked={chosen?._id === a._id} onChange={() => setPicked(a._id)} />
              <span>{a.street}, {a.city}, {a.state} {a.pincode}, {a.country}. Phone {a.phone}</span>
            </label>
          ))}
          <details open={list.length === 0}>
            <summary>Add a new address</summary>
            <AddressForm onSaved={(a) => { setPicked(a._id); addresses.reload(); }} />
          </details>
        </section>
        <aside className="stock sheet sheet--side">
          <h2>Your bill</h2>
          {lines.map((l) => (
            <p className="row" key={l.productId}><span>{l.product?.title} × {l.quantity}</span><span className="fig">{money(l.unit * l.quantity)}</span></p>
          ))}
          <BillRows totals={totals} />
          <Problem message={problem} />
          <Button variant="primary" size="lg" label="Place order and pay" isDisabled={!chosen} isLoading={busy} onClick={place} />
        </aside>
      </div>
    </div>
  );
}
