import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, XCircle } from "lucide-react";
import { CART_QUERY_KEY } from "@/hooks/useCart";
import * as orderService from "@/services/orderService";
import { getProduct } from "@/services/productService";
import { Button } from "@/components/ui/Button";
import { PriceTag } from "@/components/ui/PriceTag";
import { ReceiptCheckout } from "@/components/ui/ReceiptCheckout";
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

  const orderItems = order?.items ?? [];
  // Order items me product title na ho to receipt print ke liye fetch kar rahe hain
  const productQueries = useQueries({
    queries: orderItems.map((item) => {
      const pid = item.productId?._id ?? item.productId;
      return {
        queryKey: ["product", pid],
        queryFn: () => getProduct(pid),
        enabled:
          isSuccess &&
          Boolean(pid) &&
          typeof item.productId !== "object" &&
          !item.title,
        staleTime: 60_000,
      };
    }),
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
    if (isSuccess && order && orderItems.length > 0) {
    const receiptItems = orderItems.map((item, idx) => {
      const pid = item.productId?._id ?? item.productId;
      const product =
        typeof item.productId === "object"
          ? item.productId
          : productQueries[idx]?.data;
      const unitAmount = item.price?.amount ?? product?.price?.amount ?? 0;
      return {
        id: String(pid ?? idx),
        name: item.title ?? product?.title ?? `Item #${String(pid).slice(-6)}`,
        description: product?.category
          ? String(product.category).toUpperCase()
          : undefined,
        quantity: Math.max(1, Number(item.quantity) || 1),
        price: Math.max(0, Math.round(unitAmount * 100)),
      };
    });

    const orderCurrency = orderItems[0]?.price?.currency ?? "INR";
    const shortOrderNo = String(order._id ?? order.id)
      .slice(-8)
      .toUpperCase();

    return (
      <section className={styles.page}>
        <div className={styles.receiptWrap}>
          <ReceiptCheckout
            items={receiptItems}
            storeName="TRADEMINT"
            orderNumber={shortOrderNo}
            metaRight="PAID"
            currency={orderCurrency}
            locale="en-IN"
            shipping={Math.max(0, Math.round((order.shippingCharges ?? 0) * 100))}
            tax={Math.max(0, Math.round((order.tax ?? 0) * 100))}
            initialStatus="paid"
            successMessage="Thank you for your order. Payment verified."
          />
          <div className={styles.actions}>
            {orderId && (
              <Button as={Link} to={`/orders/${orderId}`}>
                View Order
              </Button>
            )}
            <Button as={Link} to="/products" variant="secondary">
              Continue Shopping
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
      <div className={styles.center}>
        <Spinner size="lg" />
      </div>
    );
  }

  if (isSuccess && order && orderItems.length > 0) {
    const receiptItems = orderItems.map((item, idx) => {
      const pid = item.productId?._id ?? item.productId;
      const product =
        typeof item.productId === "object"
          ? item.productId
          : productQueries[idx]?.data;
      const unitAmount = item.price?.amount ?? product?.price?.amount ?? 0;
      return {
        id: String(pid ?? idx),
        name: item.title ?? product?.title ?? `Item #${String(pid).slice(-6)}`,
        description: product?.category
          ? String(product.category).toUpperCase()
          : undefined,
        quantity: Math.max(1, Number(item.quantity) || 1),
        price: Math.max(0, Math.round(unitAmount * 100)),
      };
    });

    const orderCurrency = orderItems[0]?.price?.currency ?? "INR";
    const shortOrderNo = String(order._id ?? order.id)
      .slice(-8)
      .toUpperCase();

    return (
      <section className={styles.page}>
        <div className={styles.receiptWrap}>
          <ReceiptCheckout
            items={receiptItems}
            storeName="TRADEMINT"
            orderNumber={shortOrderNo}
            metaRight="PAID"
            currency={orderCurrency}
            locale="en-IN"
            shipping={Math.max(0, Math.round((order.shippingCharges ?? 0) * 100))}
            tax={Math.max(0, Math.round((order.tax ?? 0) * 100))}
            initialStatus="paid"
            successMessage="Thank you for your order. Payment verified."
          />
          <div className={styles.actions}>
            {orderId && (
              <Button as={Link} to={`/orders/${orderId}`}>
                View Order
              </Button>
            )}
            <Button as={Link} to="/products" variant="secondary">
              Continue Shopping
            </Button>
          </div>
        </div>
      </section>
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
