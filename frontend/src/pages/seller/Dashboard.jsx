import { useEffect } from "react";
import { AlertTriangle, IndianRupee, PackageCheck, ShoppingBag } from "lucide-react";
import { useSellerMetrics, useSellerProducts } from "@/hooks/useSellerDashboard";
import { getErrorMessage } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Spinner } from "@/components/ui/Spinner";
import { StatCard } from "@/components/seller/StatCard";
import { TopProductsList } from "@/components/seller/TopProductsList";
import styles from "./SellerPages.module.scss";

export function Dashboard() {
  useEffect(() => {
    document.title = "Seller Dashboard — TradeMint";
  }, []);
  const { data: metrics, isLoading, isError, error, refetch } = useSellerMetrics();
  const { data: productData } = useSellerProducts();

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
        title="Could not load dashboard"
        text={getErrorMessage(error)}
        action={<Button onClick={refetch}>Retry</Button>}
      />
    );
  }

  const totalSales = metrics?.totalSales ?? 0;
  const totalRevenue = metrics?.totalRevenue ?? 0;
  const topProducts = metrics?.topProducts ?? [];
  const productsCount = productData?.products?.length ?? 0;
  const lowStockCount = productData?.lowStockProducts?.length ?? 0;

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Seller Overview</h1>

      <div className={styles.statsGrid}>
        <StatCard
          label="Total Revenue"
          value={formatPrice(totalRevenue)}
          icon={<IndianRupee size={18} />}
        />
        <StatCard
          label="Total Orders"
          value={totalSales}
          icon={<ShoppingBag size={18} />}
        />
        <StatCard
          label="Listed Products"
          value={productsCount}
          icon={<PackageCheck size={18} />}
        />
        <StatCard
          label="Low Stock Items"
          value={lowStockCount}
          icon={<AlertTriangle size={18} />}
        />
      </div>

      <TopProductsList products={topProducts} />
    </div>
  );
}
