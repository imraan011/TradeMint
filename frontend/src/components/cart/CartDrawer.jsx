import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Spinner } from "@/components/ui/Spinner";
import { CartItem } from "./CartItem";
import { CartSummary } from "./CartSummary";
import styles from "./CartDrawer.module.scss";

export function CartDrawer({ open, onClose }) {
  const { isAuthenticated } = useAuth();
  const { items, totalAmount, isLoading } = useCart();

  return (
    <Drawer open={open} onClose={onClose} side="right" title="Your Cart">
      {!isAuthenticated ? (
        <EmptyState
          icon={<ShoppingBag size={36} />}
          title="Sign in to view your cart"
          text="Your saved items will appear here once you sign in."
          action={
            <Button as={Link} to="/login" onClick={onClose}>
              Sign in
            </Button>
          }
        />
      ) : isLoading ? (
        <div className={styles.center}>
          <Spinner size="lg" />
        </div>
      ) : !items.length ? (
        <EmptyState
          icon={<ShoppingBag size={36} />}
          title="Your cart is empty"
          text="Add products to your cart to see them here."
          action={
            <Button as={Link} to="/products" onClick={onClose}>
              Browse Products
            </Button>
          }
        />
      ) : (
        <div className={styles.content}>
          <div className={styles.list}>
            {items.map((item) => (
              <CartItem
                key={item.productId?._id ?? item.productId}
                item={item}
                onNavigate={onClose}
              />
            ))}
          </div>

          <CartSummary
            items={items}
            totalAmount={totalAmount}
            actions={
              <>
                <Button as={Link} to="/checkout" onClick={onClose}>
                  Checkout
                </Button>
                <Button
                  as={Link}
                  to="/cart"
                  variant="secondary"
                  onClick={onClose}
                >
                  View Cart
                </Button>
              </>
            }
          />
        </div>
      )}
    </Drawer>
  );
}
