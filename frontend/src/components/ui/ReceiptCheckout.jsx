import { useRef, useState } from "react";

function calculateReceipt(items, shipping = 0, tax = 0) {
  const valid = (value) => Number.isSafeInteger(value) && value >= 0;
  if (
    !items.length ||
    !valid(shipping) ||
    !valid(tax) ||
    items.some(
      (item) =>
        !valid(item.price) ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1,
    )
  ) {
    throw new Error(
      "Provide at least one item, positive integer quantities, and non-negative integer amounts.",
    );
  }
  const subtotal = items.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0,
  );
  const total = subtotal + shipping + tax;
  if (!Number.isSafeInteger(total)) {
    throw new Error("Receipt total exceeds the supported range.");
  }
  return { subtotal, total };
}

export function ReceiptCheckout({
  items,
  storeName = "TRADEMINT",
  orderNumber = "000128",
  currency = "INR",
  locale = "en-IN",
  shipping = 0,
  tax = 0,
  onPay,
  payLabel = "Click to pay",
  initialStatus = "idle",
  metaRight = "CHECKOUT",
  successMessage = "Payment complete. Thank you!",
  className = "",
  style,
}) {
  // Order ya items badalne par fresh payment state milega
  const orderKey = JSON.stringify([
    items,
    currency,
    shipping,
    tax,
    orderNumber,
    initialStatus,
  ]);
  return (
    <ReceiptBody
      key={orderKey}
      items={items}
      storeName={storeName}
      orderNumber={orderNumber}
      currency={currency}
      locale={locale}
      shipping={shipping}
      tax={tax}
      onPay={onPay}
      payLabel={payLabel}
      initialStatus={initialStatus}
      metaRight={metaRight}
      successMessage={successMessage}
      className={className}
      style={style}
    />
  );
}

function ReceiptBody({
  items,
  storeName,
  orderNumber,
  currency,
  locale,
  shipping,
  tax,
  onPay,
  payLabel,
  initialStatus,
  metaRight,
  successMessage,
  className,
  style,
}) {
  const [status, setStatus] = useState(initialStatus);
  const [print, setPrint] = useState(0);
  const [instant, setInstant] = useState(false);
  const busy = useRef(false);

  const { subtotal, total } = calculateReceipt(items, shipping, tax);
  const formatter = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  });
  const factor = 10 ** (formatter.resolvedOptions().maximumFractionDigits ?? 2);
  const money = (amount) => formatter.format(amount / factor);

  async function pay() {
    if (busy.current || !onPay) return;
    busy.current = true;
    setStatus("paying");
    try {
      await onPay({
        orderNumber,
        items: items.map((item) => ({ ...item })),
        subtotal,
        shipping,
        tax,
        total,
        currency,
      });
      setStatus("paid");
    } catch {
      busy.current = false;
      setStatus("error");
    }
  }

  return (
    <section
      className={`rt-checkout ${className}`}
      style={style}
      aria-label={`${storeName} checkout`}
    >
      <style>{styles}</style>
      <div className="rt-printer" aria-hidden="true">
        <div className="rt-slot" />
        <span className="rt-light" />
      </div>
      <div className="rt-feed">
        <article
          key={print}
          className={`rt-paper${instant ? " rt-instant" : ""}`}
        >
          <header className="rt-heading">
            <h2>{storeName}</h2>
            <p className="rt-script">your receipt</p>
          </header>
          <div className="rt-meta">
            <span>ORDER NO. {orderNumber}</span>
            <span>{metaRight}</span>
          </div>
          <div className="rt-columns" aria-hidden="true">
            <span>ITEM / QTY</span>
            <span>AMOUNT</span>
          </div>
          <ul className="rt-items">
            {items.map((item, index) => (
              <li key={`${item.id}-${index}`}>
                <span className="rt-index">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="rt-product">
                  <span>{item.name}</span>
                  <small>
                    {item.description ? `${item.description} · ` : ""}QTY{" "}
                    {item.quantity}
                  </small>
                </div>
                <span className="rt-price">
                  {money(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <dl className="rt-summary">
            <div>
              <dt>Subtotal</dt>
              <dd>{money(subtotal)}</dd>
            </div>
            <div>
              <dt>Shipping</dt>
              <dd>{shipping ? money(shipping) : "On us"}</dd>
            </div>
            {tax > 0 && (
              <div>
                <dt>Tax</dt>
                <dd>{money(tax)}</dd>
              </div>
            )}
            <div className="rt-total">
              <dt>Total</dt>
              <dd>{money(total)}</dd>
            </div>
          </dl>
          {status !== "paid" && onPay && (
            <button
              type="button"
              className="rt-pay"
              onClick={pay}
              disabled={status === "paying"}
              aria-busy={status === "paying"}
            >
              {status === "paying"
                ? "Processing…"
                : `${status === "error" ? "Try again" : payLabel} ${money(total)}`}
            </button>
          )}
          <div className="rt-status" role="status" aria-atomic="true">
            {status === "paid" && (
              <>
                <strong className="rt-stamp">PAID</strong>
                <span>{successMessage}</span>
              </>
            )}
            {status === "error" &&
              "Payment didn’t go through. Please try again."}
          </div>
        </article>
      </div>
      <button
        type="button"
        className="rt-reprint"
        disabled={status === "paying"}
        onClick={(event) => {
          setInstant(event.detail === 0);
          setPrint((value) => value + 1);
        }}
      >
        <span aria-hidden="true">↻</span> Replay print
      </button>
    </section>
  );
}

const styles = `
.rt-checkout{--rt-pay-ink:#111827;width:min(100%,480px);position:relative;isolation:isolate;color:#242225;font-family:'Courier New',monospace;font-weight:600;-webkit-font-smoothing:antialiased;margin-inline:auto}.rt-checkout *{box-sizing:border-box}.rt-printer{height:80px;position:relative;z-index:3;border-radius:15px;border:1px solid #c5c3c6;background:linear-gradient(180deg,#efedf0 0%,#a09fa1 5%,#f2f1f1 12%,#c9c8ca 26%,#99999d 56%,#b4b3b6 90%,#8d8b8e 100%);box-shadow:0 3px 3px #0005,0 16px 27px #09020d40,inset 0 0 0 5px #ffffff38,inset 0 1px 2px 2px #fff9}.rt-slot{position:absolute;left:8%;right:8%;top:38px;height:7px;border-radius:8px;background:#17151a;box-shadow:0 -2px 2px #0005,0 2px 1px #fff9,inset 0 2px 2px #000}.rt-light{position:absolute;width:4px;height:4px;right:5%;top:40px;border-radius:50%;background:#c9e6bb;box-shadow:0 0 5px #d8f8c3}.rt-feed{position:relative;z-index:4;margin:-37px auto 0;width:80%;overflow:hidden;padding-bottom:18px;filter:drop-shadow(0 13px 10px #0e05184d);pointer-events:none}.rt-paper{pointer-events:auto;background:linear-gradient(180deg,#a8a7a5 0,#e4e3df 9px,#fdfcf8 35px,#faf9f5 70%,#f0efeb 100%);padding:20px 22px 22px;clip-path:polygon(0 0,100% 0,100% calc(100% - 9px),98% 100%,95% calc(100% - 9px),92% 100%,89% calc(100% - 9px),86% 100%,83% calc(100% - 9px),80% 100%,77% calc(100% - 9px),74% 100%,71% calc(100% - 9px),68% 100%,65% calc(100% - 9px),62% 100%,59% calc(100% - 9px),56% 100%,53% calc(100% - 9px),50% 100%,47% calc(100% - 9px),44% 100%,41% calc(100% - 9px),38% 100%,35% calc(100% - 9px),32% 100%,29% calc(100% - 9px),26% 100%,23% calc(100% - 9px),20% 100%,17% calc(100% - 9px),14% 100%,11% calc(100% - 9px),8% 100%,5% calc(100% - 9px),2% 100%,0 calc(100% - 9px));animation:rt-feed 1600ms cubic-bezier(.77,0,.175,1) both}.rt-instant{animation:none}@keyframes rt-feed{from{transform:translateY(calc(-100% + 15px))}to{transform:translateY(0)}}.rt-heading{
  margin-inline:-3.5%;
  text-align:center;
  container-type:inline-size;
}
.rt-heading h2{
  margin:0 0 .08em;
  font:900 20cqi/.98 "Arial Black","Helvetica Neue",Arial,sans-serif;
  letter-spacing:-.055em;
  overflow-wrap:anywhere;
}.rt-script{font:italic 32px/1.2 'Snell Roundhand','Brush Script MT',cursive;margin:0 0 10px}.rt-meta{display:flex;justify-content:space-between;gap:8px;border-block:2px dotted #777;padding:7px 0;font-size:11px;letter-spacing:0.5px}.rt-columns{display:flex;justify-content:space-between;font-size:11px;letter-spacing:0.5px;color:#77716f;margin-top:12px}.rt-items{list-style:none;padding:0;margin:4px 0 9px}.rt-items li{display:flex;align-items:start;gap:10px;padding:7px 0}.rt-index{font-size:10px;color:#77716f;padding-top:3px}.rt-product{flex:1;min-width:0;font-size:13px;line-height:1.3}.rt-product>span{display:block;overflow-wrap:anywhere}.rt-product small{display:block;font-size:11px;letter-spacing:.5px;color:#77716f;margin-top:5px}.rt-price{font-size:12px;padding-top:1px;white-space:nowrap}.rt-summary{border-top:2px dotted #777;margin:0;padding:8px 0 10px;font-size:11px}.rt-summary>div{display:flex;justify-content:space-between;gap:12px;margin:7px 0}.rt-summary dd{margin:0}.rt-summary .rt-total{font-weight:bold;font-size:20px;border-top:1px solid #b7b2ac;margin-top:14px;padding-top:15px}.rt-pay{font-family:inherit;font-size:12px;display:block;text-align:center;width:100%;border:0;border-radius:5px;padding:15px 16px;color:#fffaf6;background:var(--rt-pay-ink);cursor:pointer;transition:transform 140ms cubic-bezier(.23,1,.32,1),background 140ms ease}.rt-pay:disabled{cursor:default}.rt-pay[aria-busy=true]{opacity:.7}.rt-pay:active:not(:disabled){transform:scale(.98)}.rt-pay:focus-visible,.rt-reprint:focus-visible{outline:3px solid #2563eb;outline-offset:4px}.rt-status:empty{margin:0;min-height:0}.rt-stamp{
  display:table;
  margin:0 auto 6px;
  padding:4px 10px 3px 13px;
  border:2px solid currentColor;
  border-radius:3px;
  color:var(--rt-pay-ink);
  font:900 26px/1 Arial,sans-serif;
  letter-spacing:3px;
}
.rt-status{font-size:11px;line-height:1.5;text-align:center;min-height:24px;margin:9px 0 10px;letter-spacing:.5px}.rt-reprint{display:block;margin:0 auto;border:0;background:transparent;color:var(--text-muted,#6b7280);font:10px 'Courier New',monospace;letter-spacing:1px;cursor:pointer;padding:9px 12px}.rt-reprint span{font-size:16px;vertical-align:-1px;margin-right:5px}.rt-reprint:disabled{opacity:.5;cursor:default}@media(hover:hover) and (pointer:fine){.rt-pay:hover:not(:disabled){background:#1f2937}.rt-reprint:hover{color:var(--text,#111827)}}@media(prefers-reduced-motion:reduce){.rt-paper{animation:none}.rt-pay{transition:none}.rt-pay:active:not(:disabled){transform:none}}@media(max-width:420px){.rt-feed{width:85%}.rt-paper{padding-inline:19px}.rt-product{font-size:12px}.rt-price{font-size:11px}}
`;
