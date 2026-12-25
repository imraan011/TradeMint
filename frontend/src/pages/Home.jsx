import { lazy, Suspense } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@astryxdesign/core/Button";
import { Carousel } from "@astryxdesign/core/Carousel";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { getProducts } from "../api";
import { useLoad } from "../hooks";
import { Loading, Problem } from "../components/bits";
import ProductTile from "../components/ProductTile";

const PressScene = lazy(() => import("../three/PressScene"));

const STEPS = [
  ["Placed", "Your cart becomes an order at that day's price."],
  ["Paid", "Razorpay confirms it and the order is stamped."],
  ["Shipped", "A six digit delivery code appears on your order."],
  ["Delivered", "Share the code once the parcel is in your hand."],
];

export default function Home() {
  const navigate = useNavigate();
  const { data, error, loading, reload } = useLoad(() => getProducts({ limit: 20, sort: "newest" }), []);
  const categories = [...new Set((data ?? []).map((p) => p.category).filter(Boolean))];

  return (
    <>
      <section className="desk hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <h1>Every order, stamped and tracked.</h1>
            <p className="lead">Buy from independent sellers and follow each parcel home.</p>
            <div className="actions">
              <Button variant="primary" size="lg" label="Shop the catalogue" onClick={() => navigate("/shop")} />
              <Button size="lg" label="Start selling" onClick={() => navigate("/auth?role=seller")} />
            </div>
          </div>
          <Suspense fallback={<div className="scene" />}><PressScene /></Suspense>
        </div>
      </section>

      <section className="container section">
        <h2>Just added</h2>
        <Problem message={error} onRetry={reload} />
        {loading && <Loading rows={1} height={320} />}
        {data?.length === 0 && <EmptyState title="No products yet" />}
        {data?.length > 0 && (
          <Carousel label="Just added" gap={4} hasSnap padding={2}>
            {data.slice(0, 12).map((p) => (
              <div className="slide" key={p._id}><ProductTile product={p} /></div>
            ))}
          </Carousel>
        )}
        {categories.length > 1 && (
          <p className="cats">
            {categories.map((c) => (
              <Link key={c} to={`/shop?category=${encodeURIComponent(c)}`}>{c}</Link>
            ))}
          </p>
        )}
      </section>

      <section className="desk section">
        <div className="container">
          <h2>From cart to doorstep</h2>
          <ol className="cards">
            {STEPS.map(([title, text]) => (
              <li className="stock" key={title}><h3>{title}</h3><p>{text}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="board section">
        <div className="container board-grid">
          <h2>List a product and start selling</h2>
          <div className="stock board-card">
            <p>Upload photos, set stock, ship paid orders and watch your sales.</p>
            <Button variant="primary" size="lg" label="Open a seller account" onClick={() => navigate("/auth?role=seller")} />
          </div>
        </div>
      </section>
    </>
  );
}
