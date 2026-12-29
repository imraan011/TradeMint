import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@astryxdesign/core/Button";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { bill, getBatch, img, money } from "../api";
import { useLoad } from "../hooks";
import { useStore } from "../store";
import { Problem } from "./bits";

export function useCartLines() {
  const { cart } = useStore();
  const ids = cart.items.map((i) => i.productId);
  const products = useLoad(() => getBatch(ids), [ids.join()]);
  const lines = cart.items.map((i) => {
    const product = products.data?.find((p) => p._id === i.productId);
    return { ...i, product, unit: product?.price.amount ?? i.price ?? 0 };
  });
  return { lines, totals: bill(lines.reduce((s, l) => s + l.unit * l.quantity, 0)), error: products.error };
}

export function BillRows({ totals }) {
  return (
    <dl className="bill fig">
      <dt>Items</dt><dd>{money(totals.subtotal)}</dd>
      <dt>Tax (18%)</dt><dd>{money(totals.tax)}</dd>
      <dt>Shipping</dt><dd>{totals.shipping ? money(totals.shipping) : "Free"}</dd>
      <dt className="bill-total">Total</dt><dd className="bill-total">{money(totals.total)}</dd>
    </dl>
  );
}

export default function CartDrawer() {
  const { cartOpen, setCartOpen, setQuantity, removeItem } = useStore();
  const { lines, totals, error } = useCartLines();
  const [problem, setProblem] = useState("");
  const navigate = useNavigate();
  const run = (p) => p.then(() => setProblem(""), (e) => setProblem(e.message));

  return (
    <Dialog isOpen={cartOpen} onOpenChange={setCartOpen} width="min(560px, 94vw)">
      <div className="drawer">
        <DialogHeader title="Your cart" onOpenChange={setCartOpen} />
        <Problem message={problem || error} />
        {lines.length === 0 ? (
          <EmptyState title="Your cart is empty" actions={<Button label="Browse the shop" onClick={() => { setCartOpen(false); navigate("/shop"); }} />} />
        ) : (
          <>
            <div className="cart-lines">
              {lines.map((l) => (
                <div className="line" key={l.productId}>
                  <img src={img(l.product, 120)} alt="" />
                  <div>
                    <strong>{l.product?.title ?? "Product"}</strong>
                    <span className="fig">{money(l.unit)}</span>
                    <div className="qty">
                      <Button size="sm" label="Less" onClick={() => run(setQuantity(l.productId, l.quantity - 1))} />
                      <span className="fig">{l.quantity}</span>
                      <Button size="sm" label="More" onClick={() => run(setQuantity(l.productId, l.quantity + 1))} />
                      <Button size="sm" variant="ghost" label="Remove" onClick={() => run(removeItem(l.productId))} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <BillRows totals={totals} />
            <Button variant="primary" size="lg" label="Checkout" onClick={() => { setCartOpen(false); navigate("/checkout"); }} />
          </>
        )}
      </div>
    </Dialog>
  );
}
