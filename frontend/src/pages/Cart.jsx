import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQueries } from "@tanstack/react-query";
import { ShoppingBag } from "lucide-react";
import { useCart, useClearCart } from "@/hooks/useCart";
import { getErrorMessage } from "@/lib/api";
import { getProduct } from "@/services/productService";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { ReceiptCheckout } from "@/components/ui/ReceiptCheckout";
import { Spinner } from "@/components/ui/Spinner";
import { CartItem } from "@/components/cart/CartItem";
import styles from "./Cart.module.scss";

export function Cart() {
  useEffect(() => {
    document.title = "Shopping Cart — TradeMint";
  }, []);
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { items, isLoading, isError, error, refetch } = useCart();
  const clearMutation = useClearCart();

  // Cart items me product details na ho to receipt ke liye fetch kar rahe hain
  const productQueries = useQueries({
    queries: items.map((item) => {
      const id = item.productId?._id ?? item.productId;
      return {
        queryKey: ["product", id],
        queryFn: () => getProduct(id),
        enabled: Boolean(id) && typeof item.productId !== "object",
        staleTime: 60_000,
      };
    }),
  });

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
        title="Could not load cart"
        text={getErrorMessage(error)}
        action={<Button onClick={refetch}>Retry</Button>}
      />
    );
  }

  if (!items.length) {
    return (
      <EmptyState
        icon={<ShoppingBag size={40} />}
        title="Your cart is empty"
        text="Looks like you haven't added anything yet."
        action={
          <Button as={Link} to="/products">
            Browse Products
          </Button>
        }
      />
    );
  }

  const receiptItems = items.map((item, idx) => {
    const pid = item.productId?._id ?? item.productId;
    const product =
      typeof item.productId === "object"
        ? item.productId
        : productQueries[idx]?.data;
    const unitAmount = product?.price?.amount ?? 0;
    return {
      id: String(pid ?? idx),
      name: product?.title ?? `Item #${String(pid).slice(-6)}`,
      description: product?.category ? String(product.category).toUpperCase() : undefined,
      quantity: Math.max(1, Number(item.quantity) || 1),
      price: Math.max(0, Math.round(unitAmount * 100)),
    };
  });

  const cartCurrency =
    (typeof items[0]?.productId === "object"
      ? items[0].productId?.price?.currency
      : productQueries[0]?.data?.price?.currency) ?? "INR";

  const handleConfirmClear = async () => {
    await clearMutation.mutateAsync();
    setConfirmOpen(false);
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Shopping Cart</h1>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setConfirmOpen(true)}
        >
          Clear cart
        </Button>
      </div>

      <div className={styles.layout}>
        <div className={styles.items}>
          {items.map((item) => (
            <CartItem
              key={item.productId?._id ?? item.productId}
              item={item}
            />
          ))}
        </div>

        <aside className={styles.sidebar}>
          <ReceiptCheckout
            items={receiptItems}
            storeName="TRADEMINT"
            orderNumber="CART"
            metaRight="SUMMARY"
            currency={cartCurrency}
            locale="en-IN"
            payLabel="Checkout"
            onPay={() => navigate("/checkout")}
          />
        </aside>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Clear your cart?"
      >
        <p className={styles.modalText}>
          This will remove all items from your cart. This action cannot be undone.
        </p>
        <div className={styles.modalActions}>
          <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            loading={clearMutation.isPending}
            onClick={handleConfirmClear}
          >
            Clear cart
          </Button>
        </div>
      </Modal>
    </div>
  );
}
