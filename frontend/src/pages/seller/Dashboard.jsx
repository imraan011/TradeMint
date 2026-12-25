import { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { api, money } from "../../api";
import { useLoad } from "../../hooks";
import { Loading, Problem } from "../../components/bits";

const SalesScene = lazy(() => import("../../three/SalesScene"));

// Signature: the sales ledger, one bar per day with paid orders.
function Ledger({ days }) {
  if (!days?.length) return <p className="note">Paid orders will show up here by day.</p>;
  const last = days.slice(-30);
  const max = Math.max(...last.map((d) => d.revenue), 1);
  return (
    <ul className="ledger">
      {last.map((d) => (
        <li key={d.date}>
          <span className="fig">{d.date.slice(5)}</span>
          <span className="ledger-track"><span style={{ transform: `scaleX(${d.revenue / max})` }} /></span>
          <span className="fig">{money(d.revenue)}</span>
        </li>
      ))}
    </ul>
  );
}

export default function Dashboard() {
  const metrics = useLoad(() => api("/seller/dashboard/metrics"), []);
  const stock = useLoad(() => api("/seller/dashboard/products"), []);
  const m = metrics.data;

  return (
    <div className="container page">
      <h1>Dashboard</h1>
      <Problem message={metrics.error || stock.error} onRetry={() => { metrics.reload(); stock.reload(); }} />
      {(metrics.loading || stock.loading) && <Loading />}
      {m && (
        <>
          <dl className="stats">
            <div className="stock"><dt>Revenue from paid orders</dt><dd className="fig">{money(m.totalRevenue)}</dd></div>
            <div className="stock"><dt>Paid orders</dt><dd className="fig">{m.totalSales}</dd></div>
            <div className="stock"><dt>Listed products</dt><dd className="fig">{stock.data?.products.length ?? 0}</dd></div>
          </dl>
          <Suspense fallback={<div className="scene scene--dash" />}>
            <SalesScene days={m.salesByDate ?? []} products={stock.data?.products ?? []} />
          </Suspense>
          <div className="split">
            <section className="stock panel"><h2>Sales by day</h2><Ledger days={m.salesByDate} /></section>
            <section className="stock panel">
              <h2>Running low</h2>
              {stock.data?.lowStockProducts.length === 0 && <p className="note">Everything has more than 5 units.</p>}
              {stock.data?.lowStockProducts.map((p) => (
                <p className="row" key={p._id}><span>{p.title}</span><span className="fig">{p.stock} left</span></p>
              ))}
              <Link to="/seller/products">Manage products</Link>
            </section>
          </div>
          <section className="stock panel">
            <h2>Best sellers</h2>
            {m.topProducts.length === 0 && <p><Link to="/seller/products?new=1">Add your first product</Link></p>}
            <ul className="ledger">
              {m.topProducts.map((p) => (
                <li className="best" key={p._id}>
                  <span className="best-title">{p.title}</span>
                  <span className="ledger-track"><span style={{ transform: `scaleX(${(p.salesCount ?? 0) / Math.max(...m.topProducts.map((x) => x.salesCount ?? 0), 1)})` }} /></span>
                  <span className="fig">{p.salesCount ?? 0} sold</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
