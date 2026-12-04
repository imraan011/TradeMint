import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { useCart, useClearCart } from "@/hooks/useCart";
import { getErrorMessage } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { Spinner } from "@/components/ui/Spinner";
import { CartItem } from "@/components/cart/CartItem";
import { CartSummary } from "@/components/cart/CartSummary";
import styles from "./Cart.module.scss";

export function Cart() {
  useEffect(() => {
    document.title = "Shopping Cart — TradeMint";
  }, []);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { items, totalAmount, isLoading, isError, error, refetch } = useCart();
  const clearMutation = useClearCart();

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
          <CartSummary
            items={items}
            totalAmount={totalAmount}
            actions={
              <Button as={Link} to="/checkout" size="lg">
                Proceed to checkout
              </Button>
            }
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
