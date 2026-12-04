import { useState } from "react";
import { Link } from "react-router-dom";
import { Package } from "lucide-react";
import { useOrders } from "@/hooks/useOrders";
import { getErrorMessage } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { Spinner } from "@/components/ui/Spinner";
import { OrderCard } from "@/components/order/OrderCard";
import styles from "./Orders.module.scss";

export function Orders() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error, refetch } = useOrders(page, 10);
  const orders = data?.orders ?? [];
  const totalPages = data?.meta?.totalPages ?? 1;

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
        title="Could not load orders"
        text={getErrorMessage(error)}
        action={<Button onClick={refetch}>Retry</Button>}
      />
    );
  }

  if (!orders.length) {
    return (
      <EmptyState
        icon={<Package size={40} />}
        title="No orders yet"
        text="Once you place an order, it will appear here."
        action={
          <Button as={Link} to="/products">
            Start Shopping
          </Button>
        }
      />
    );
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>My Orders</h1>

      <div className={styles.list}>
        {orders.map((order) => (
          <OrderCard key={order._id ?? order.id} order={order} />
        ))}
      </div>

      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </div>
  );
}
