import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";
import { useProducts } from "@/hooks/useProducts";
import { getErrorMessage } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { ProductFilters } from "@/components/product/ProductFilters";
import { ProductGrid } from "@/components/product/ProductGrid";
import styles from "./ProductList.module.scss";

const LIMIT = 12;

export function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const q = searchParams.get("q") ?? "";

  useEffect(() => {
    document.title = q ? `${q} — TradeMint` : "Products — TradeMint";
  }, [q]);
  const minprice = searchParams.get("minprice") ?? "";
  const maxprice = searchParams.get("maxprice") ?? "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const queryParams = useMemo(
    () => ({
      ...(q ? { q } : {}),
      ...(minprice ? { minprice } : {}),
      ...(maxprice ? { maxprice } : {}),
      skip: (page - 1) * LIMIT,
      limit: LIMIT,
    }),
    [q, minprice, maxprice, page],
  );

  const { data: products = [], isLoading, isError, error, refetch } = useProducts(queryParams);
  const hasNext = products.length === LIMIT;

  const updateParams = useCallback(
    (updates) => {
      const next = new URLSearchParams(searchParams);
      Object.entries(updates).forEach(([key, val]) => {
        if (val === "" || val === null || val === undefined) {
          next.delete(key);
        } else {
          next.set(key, String(val));
        }
      });
      setSearchParams(next);
    },
    [searchParams, setSearchParams],
  );

  const handleFilterChange = useCallback(
    ({ minprice: nextMin, maxprice: nextMax }) => {
      updateParams({ minprice: nextMin, maxprice: nextMax, page: 1 });
    },
    [updateParams],
  );

  const handleClearFilters = useCallback(() => {
    updateParams({ minprice: "", maxprice: "", page: 1 });
  }, [updateParams]);

  const setPage = (nextPage) => updateParams({ page: nextPage });

  const isEmptyBeyondPageOne = !isLoading && !isError && page > 1 && products.length === 0;

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <div>
          <h1 className={styles.title}>{q ? `Results for "${q}"` : "All Products"}</h1>
        </div>

        <Button
          variant="secondary"
          size="sm"
          className={styles.mobileFilterBtn}
          onClick={() => setFiltersOpen(true)}
        >
          <SlidersHorizontal size={16} />
          Filters
        </Button>
      </div>

      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <ProductFilters
            minprice={minprice}
            maxprice={maxprice}
            onChange={handleFilterChange}
            onClear={handleClearFilters}
          />
        </aside>

        <div className={styles.content}>
          <ProductGrid
            products={products}
            isLoading={isLoading}
            isError={isError}
            errorMessage={isError ? getErrorMessage(error) : undefined}
            onRetry={refetch}
            emptyTitle={isEmptyBeyondPageOne ? "No more products" : "No products found"}
            emptyText={
              isEmptyBeyondPageOne
                ? "You have reached the end of the catalog."
                : "Try adjusting your search or price filters."
            }
            emptyAction={
              isEmptyBeyondPageOne ? (
                <Button variant="secondary" onClick={() => setPage(page - 1)}>
                  Back to previous page
                </Button>
              ) : undefined
            }
          />

          {!isLoading && !isError && (page > 1 || hasNext) && (
            <nav className={styles.pagination} aria-label="Product pagination">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                <ChevronLeft size={16} />
                Prev
              </Button>
              <span className={styles.pageLabel}>Page {page}</span>
              <Button
                variant="secondary"
                size="sm"
                disabled={!hasNext}
                onClick={() => setPage(page + 1)}
              >
                Next
                <ChevronRight size={16} />
              </Button>
            </nav>
          )}
        </div>
      </div>

      <Drawer
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        side="left"
        title="Filters"
      >
        <ProductFilters
          minprice={minprice}
          maxprice={maxprice}
          onChange={handleFilterChange}
          onClear={() => {
            handleClearFilters();
            setFiltersOpen(false);
          }}
        />
      </Drawer>
    </div>
  );
}
