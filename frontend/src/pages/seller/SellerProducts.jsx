import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Package, Plus } from "lucide-react";
import { useDeleteProduct, useSellerProducts } from "@/hooks/useSellerDashboard";
import { getErrorMessage } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Spinner } from "@/components/ui/Spinner";
import { LowStockAlert } from "@/components/seller/LowStockAlert";
import { InventoryTable } from "@/components/seller/InventoryTable";
import styles from "./SellerPages.module.scss";

export function SellerProducts() {
  useEffect(() => {
    document.title = "Seller Products — TradeMint";
  }, []);
  const { data, isLoading, isError, error, refetch } = useSellerProducts();
  const deleteMutation = useDeleteProduct();

  if (isLoading) {
    return (
      <div className={styles.center}>
        <Spinner size="lg" />
      </div>
    );
  }

  if (isError) {
    return (
      <EmptyState
        title="Could not load products"
        text={getErrorMessage(error)}
        action={<Button onClick={refetch}>Retry</Button>}
      />
    );
  }

  const products = data?.products ?? [];
  const lowStockProducts = data?.lowStockProducts ?? [];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>My Products</h1>
        <Button as={Link} to="/seller/products/new">
          <Plus size={16} />
          Add product
        </Button>
      </div>

      <LowStockAlert products={lowStockProducts} />

      {!products.length ? (
        <EmptyState
          icon={<Package size={40} />}
          title="No products listed"
          text="Create your first product to start selling on TradeMint."
          action={
            <Button as={Link} to="/seller/products/new">
              Add product
            </Button>
          }
        />
      ) : (
        <InventoryTable
          products={products}
          deleting={deleteMutation.isPending}
          onDelete={(id) => deleteMutation.mutateAsync(id)}
        />
      )}
    </div>
  );
}
