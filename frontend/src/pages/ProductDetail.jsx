import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ShoppingBag, ShoppingCart } from "lucide-react";
import { useProduct } from "@/hooks/useProduct";
import { useAuth } from "@/hooks/useAuth";
import { useAddToCart } from "@/hooks/useCart";
import { getErrorMessage } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { PriceTag } from "@/components/ui/PriceTag";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { ImageGallery } from "@/components/product/ImageGallery";
import { StockBadge } from "@/components/product/StockBadge";
import styles from "./ProductDetail.module.scss";

export function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const addMutation = useAddToCart();
  const [quantity, setQuantity] = useState(1);

  const { data: product, isLoading, isError, error, refetch } = useProduct(id);

  useEffect(() => {
    document.title = product?.title ? `${product.title} — TradeMint` : "Product — TradeMint";
  }, [product?.title]);

  if (isLoading) {
    return (
      <div className={styles.layout}>
        <Skeleton height={400} />
        <div className={styles.info}>
          <Skeleton width="30%" height={22} />
          <Skeleton width="80%" height={32} />
          <Skeleton width="40%" height={28} />
          <Skeleton height={96} />
        </div>
      </div>
    );
  }

  const status = error?.response?.status;
  if (status === 404 || status === 400 || (!isError && !product)) {
    return (
      <EmptyState
        title="Product not found"
        text="This product may have been removed or the link is invalid."
        action={
          <Button as={Link} to="/products">
            Browse Products
          </Button>
        }
      />
    );
  }

  if (isError) {
    return (
      <EmptyState
        title="Could not load product"
        text={getErrorMessage(error)}
        action={<Button onClick={refetch}>Retry</Button>}
      />
    );
  }

  const stock = product.stock ?? 0;
  const isOutOfStock = stock <= 0;
  const sellerName =
    typeof product.seller === "object" && product.seller !== null
      ? product.seller.username || product.seller.fullname?.firstname
      : null;

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: location } });
      return;
    }
    addMutation.mutate({ productId: product._id ?? product.id, quantity });
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: location } });
      return;
    }
    await addMutation.mutateAsync({ productId: product._id ?? product.id, quantity });
    navigate("/checkout");
  };

  return (
    <div className={styles.page}>
      <Link to="/products" className={styles.backLink}>
        <ArrowLeft size={16} />
        Back to products
      </Link>

      <div className={styles.layout}>
        <ImageGallery images={product.image} title={product.title} />

        <div className={styles.info}>
          <div className={styles.badges}>
            <StockBadge stock={stock} />
            {product.category && (
              <span className={styles.category}>{product.category}</span>
            )}
          </div>

          <h1 className={styles.title}>{product.title}</h1>

          <PriceTag
            amount={product.price?.amount ?? 0}
            currency={product.price?.currency ?? "INR"}
            className={styles.price}
          />

          {sellerName && (
            <p className={styles.seller}>
              Sold by <strong>{sellerName}</strong>
            </p>
          )}

          <p className={styles.description}>{product.description}</p>

          <div className={styles.purchaseBox}>
            <div className={styles.qtyRow}>
              <span className={styles.qtyLabel}>Quantity</span>
              <QuantityStepper
                value={quantity}
                min={1}
                max={Math.max(1, stock)}
                disabled={isOutOfStock}
                onChange={setQuantity}
              />
            </div>

            <div className={styles.actions}>
              <Button
                size="lg"
                disabled={isOutOfStock}
                loading={addMutation.isPending}
                onClick={handleAddToCart}
                className={styles.actionBtn}
              >
                <ShoppingCart size={18} />
                {isOutOfStock ? "Out of stock" : "Add to cart"}
              </Button>

              <Button
                variant="secondary"
                size="lg"
                disabled={isOutOfStock || addMutation.isPending}
                onClick={handleBuyNow}
                className={styles.actionBtn}
              >
                <ShoppingBag size={18} />
                Buy now
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
