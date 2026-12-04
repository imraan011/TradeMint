import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { CART_QUERY_KEY, useCart } from "@/hooks/useCart";
import { getErrorMessage } from "@/lib/api";
import * as orderService from "@/services/orderService";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { AddressSelector } from "@/components/address/AddressSelector";
import { CartItem } from "@/components/cart/CartItem";
import { CartSummary } from "@/components/cart/CartSummary";
import styles from "./Checkout.module.scss";

export function Checkout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { items, totalAmount, isLoading } = useCart();
  const [selectedAddress, setSelectedAddress] = useState(null);

  const createOrderMutation = useMutation({
    mutationFn: (shippingAddress) => orderService.createOrder({ shippingAddress }),
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Order created! Payment will launch in Phase I.");
      const orderId = order?._id ?? order?.id;
      navigate(orderId ? `/orders/${orderId}` : "/orders", { replace: true });
    },
    onError: (err) => {
      toast.error(getErrorMessage(err));
      // stock khatam hone jaise error par cart dubara sync karo
      queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
    },
  });

  if (isLoading) {
    return (
      <div className={styles.center}>
        <Spinner size="lg" />
      </div>
    );
  }

  if (!items.length) {
    return <Navigate to="/cart" replace />;
  }

  const handlePlaceOrder = () => {
    if (!selectedAddress || createOrderMutation.isPending) return;

    const { street, city, state, pincode, country, phone } = selectedAddress;
    createOrderMutation.mutate({ street, city, state, pincode, country, phone });
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Checkout</h1>

      <div className={styles.layout}>
        <div className={styles.main}>
          <section className={styles.card}>
            <AddressSelector
              selectedId={selectedAddress?._id ?? selectedAddress?.id}
              onSelect={setSelectedAddress}
            />
          </section>

          <section className={styles.card}>
            <h2 className={styles.sectionTitle}>Order Items ({items.length})</h2>
            <div className={styles.items}>
              {items.map((item) => (
                <CartItem
                  key={item.productId?._id ?? item.productId}
                  item={item}
                />
              ))}
            </div>
          </section>
        </div>

        <aside className={styles.sidebar}>
          <CartSummary
            items={items}
            totalAmount={totalAmount}
            actions={
              <Button
                size="lg"
                disabled={!selectedAddress || createOrderMutation.isPending}
                loading={createOrderMutation.isPending}
                onClick={handlePlaceOrder}
              >
                Place order &amp; pay
              </Button>
            }
          />
        </aside>
      </div>
    </div>
  );
}
