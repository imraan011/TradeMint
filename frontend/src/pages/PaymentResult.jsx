import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, XCircle } from "lucide-react";
import { CART_QUERY_KEY } from "@/hooks/useCart";
import * as orderService from "@/services/orderService";
import { Button } from "@/components/ui/Button";
import { PriceTag } from "@/components/ui/PriceTag";
import { Spinner } from "@/components/ui/Spinner";
import styles from "./PaymentResult.module.scss";

export function PaymentResult() {
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const status = searchParams.get("status");
  const orderId = searchParams.get("order");
  const isSuccess = status === "success";

  const { data: order, isLoading } = useQuery({
    queryKey: ["order", orderId],
    queryFn: () => orderService.getOrder(orderId),
    enabled: Boolean(orderId),
  });

  useEffect(() => {
    document.title = isSuccess
      ? "Payment Successful — TradeMint"
      : "Payment Failed — TradeMint";
  }, [isSuccess]);

  useEffect(() => {
    if (isSuccess) {
      queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["product"] });
      queryClient.invalidateQueries({ queryKey: ["seller", "products"] });
    }
  }, [isSuccess, queryClient]);

  if (isLoading && orderId) {
    return (
      <div className={styles.center}>
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <section className={styles.page}>
      <div className={styles.card}>
        {isSuccess ? (
          <CheckCircle2 size={48} className={styles.successIcon} />
        ) : (
          <XCircle size={48} className={styles.failIcon} />
        )}

        <h1 className={styles.title}>
          {isSuccess ? "Payment Successful" : "Payment Failed"}
        </h1>

        <p className={styles.text}>
          {isSuccess
            ? "Thank you for your order. Your payment has been verified."
            : "We could not complete your payment. You can retry from your order page."}
        </p>

        {order && (
          <div className={styles.summary}>
            <div className={styles.row}>
              <span>Order ID</span>
              <span className={styles.mono}>#{(order._id ?? order.id).slice(-8)}</span>
            </div>
            <div className={styles.row}>
              <span>Order Status</span>
              <span className={styles.status}>{order.status}</span>
            </div>
            <div className={styles.row}>
              <span>Total Amount</span>
              <PriceTag amount={order.totalAmount ?? 0} />
            </div>
          </div>
        )}

        <div className={styles.actions}>
          {isSuccess ? (
            <>
              {orderId && (
                <Button as={Link} to={`/orders/${orderId}`}>
                  View Order
                </Button>
              )}
              <Button as={Link} to="/products" variant="secondary">
                Continue Shopping
              </Button>
            </>
          ) : (
            <>
              {orderId && (
                <Button as={Link} to={`/orders/${orderId}`}>
                  Retry Payment
                </Button>
              )}
              <Button as={Link} to="/cart" variant="secondary">
                Back to Cart
              </Button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
