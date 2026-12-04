import { Link } from "react-router-dom";
import { ImageOff, Trash2 } from "lucide-react";
import clsx from "clsx";
import { useProduct } from "@/hooks/useProduct";
import { useRemoveCartItem, useUpdateCartItem } from "@/hooks/useCart";
import { PriceTag } from "@/components/ui/PriceTag";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { Skeleton } from "@/components/ui/Skeleton";
import styles from "./CartItem.module.scss";

export function CartItem({ item, onNavigate }) {
  const productId = item.productId?._id ?? item.productId;
  const populated = typeof item.productId === "object" ? item.productId : null;
  const { data: fetchedProduct, isLoading } = useProduct(populated ? null : productId);
  const product = populated ?? fetchedProduct;

  const updateMutation = useUpdateCartItem();
  const removeMutation = useRemoveCartItem();
  const isPending = updateMutation.isPending || removeMutation.isPending;

  if (isLoading && !product) {
    return (
      <div className={styles.row}>
        <Skeleton width={64} height={64} />
        <div className={styles.details}>
          <Skeleton width="70%" height={16} />
          <Skeleton width="40%" height={14} />
        </div>
      </div>
    );
  }

  const title = product?.title ?? "Product";
  const imgSrc = product?.image?.[0]?.thumbnail || product?.image?.[0]?.url;
  const unitPrice = product?.price?.amount ?? 0;
  const currency = product?.price?.currency ?? "INR";
  const maxStock = product?.stock ?? 99;

  const handleQtyChange = (nextQty) => {
    if (nextQty <= 0) {
      removeMutation.mutate(productId);
      return;
    }
    updateMutation.mutate({ productId, quantity: nextQty });
  };

  return (
    <div className={clsx(styles.row, isPending && styles.pending)}>
      <Link to={`/products/${productId}`} className={styles.thumb} onClick={onNavigate}>
        {imgSrc ? (
          <img src={imgSrc} alt={title} className={styles.img} loading="lazy" />
        ) : (
          <ImageOff size={20} className={styles.placeholder} />
        )}
      </Link>

      <div className={styles.details}>
        <Link to={`/products/${productId}`} className={styles.title} onClick={onNavigate}>
          {title}
        </Link>

        <div className={styles.unitPrice}>
          <PriceTag amount={unitPrice} currency={currency} /> each
        </div>

        <div className={styles.controls}>
          <QuantityStepper
            value={item.quantity}
            min={0}
            max={Math.max(item.quantity, maxStock)}
            disabled={isPending}
            onChange={handleQtyChange}
          />

          <div className={styles.right}>
            <PriceTag
              amount={unitPrice * item.quantity}
              currency={currency}
              className={styles.lineTotal}
            />
            <button
              type="button"
              className={styles.removeBtn}
              disabled={isPending}
              onClick={() => removeMutation.mutate(productId)}
              aria-label={`Remove ${title}`}
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
