import { PackageSearch } from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { ProductCard } from "./ProductCard";
import styles from "./ProductGrid.module.scss";

export function ProductGrid({
  products = [],
  isLoading,
  isError,
  errorMessage,
  onRetry,
  emptyTitle = "No products found",
  emptyText = "Try adjusting your search or price filters.",
  emptyAction,
}) {
  if (isLoading) {
    return (
      <div className={styles.grid}>
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className={styles.skeletonCard}>
            <Skeleton height={180} />
            <Skeleton width="75%" height={18} />
            <Skeleton width="45%" height={18} />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <EmptyState
        title="Could not load products"
        text={errorMessage || "Something went wrong while fetching products."}
        action={onRetry && <Button onClick={onRetry}>Retry</Button>}
      />
    );
  }

  if (!products.length) {
    return (
      <EmptyState
        icon={<PackageSearch size={36} />}
        title={emptyTitle}
        text={emptyText}
        action={emptyAction}
      />
    );
  }

  return (
    <div className={styles.grid}>
      {products.map((product) => (
        <ProductCard key={product._id ?? product.id} product={product} />
      ))}
    </div>
  );
}
