import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useProducts } from "@/hooks/useProducts";
import { getErrorMessage } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { ProductGrid } from "@/components/product/ProductGrid";
import { PerspectiveTunnelHero } from "@/components/home/PerspectiveTunnelHero";
import { MetroHero } from "@/components/home/MetroHero";
import styles from "./Home.module.scss";

const QUICK_TILES = [
  { label: "Electronics", query: "electronics" },
  { label: "Gaming", query: "gta" },
  { label: "Fashion", query: "shirt" },
  { label: "Accessories", query: "watch" },
];

export function Home() {
  const [entryStage, setEntryStage] = useState(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return "done";
    }
    return "tunnel";
  });

  useEffect(() => {
    document.title = "TradeMint — Online Marketplace";
  }, []);

  const handleTunnelComplete = useCallback(() => setEntryStage("metro"), []);
  const handleMetroBack = useCallback(() => setEntryStage("tunnel"), []);
  const handleUnlock = useCallback(() => setEntryStage("done"), []);

  const { data: products = [], isLoading, isError, error, refetch } = useProducts({
    limit: 8,
  });

  return (
    <div className={styles.page}>
      {entryStage !== "done" && (
        <div className={styles.entryOverlay}>
          {entryStage === "tunnel" ? (
            <PerspectiveTunnelHero
              initialProgress={0}
              onComplete={handleTunnelComplete}
              onSkip={handleUnlock}
            />
          ) : (
            <MetroHero
              onComplete={handleUnlock}
              onBack={handleMetroBack}
              onSkip={handleUnlock}
            />
          )}
        </div>
      )}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>TradeMint Marketplace</span>
          <h1 className={styles.heroTitle}>
            Discover quality products from verified sellers.
          </h1>
          <p className={styles.heroText}>
            Browse curated listings, filter by your budget, and shop with instant checkout.
          </p>
          <div className={styles.heroActions}>
            <Button as={Link} to="/products" size="lg">
              Browse Products
              <ArrowRight size={16} />
            </Button>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Popular Searches</h2>
        <div className={styles.tiles}>
          {QUICK_TILES.map((tile) => (
            <Link
              key={tile.query}
              to={`/products?q=${encodeURIComponent(tile.query)}`}
              className={styles.tile}
            >
              {tile.label}
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Latest Products</h2>
          <Link to="/products" className={styles.viewAll}>
            View all
          </Link>
        </div>

        <ProductGrid
          products={products}
          isLoading={isLoading}
          isError={isError}
          errorMessage={isError ? getErrorMessage(error) : undefined}
          onRetry={refetch}
        />
      </section>
    </div>
  );
}
