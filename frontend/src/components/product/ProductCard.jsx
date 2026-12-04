import { Link, useLocation, useNavigate } from "react-router-dom";
import { ImageOff, ShoppingCart } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useAddToCart } from "@/hooks/useCart";
import { Button } from "@/components/ui/Button";
import { PriceTag } from "@/components/ui/PriceTag";
import { StockBadge } from "./StockBadge";
import styles from "./ProductCard.module.scss";

export function ProductCard({ product, onAddToCart }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const addMutation = useAddToCart();
  const id = product._id ?? product.id;
  const imgSrc = product.image?.[0]?.thumbnail || product.image?.[0]?.url;
  const isOutOfStock = (product.stock ?? 0) <= 0;

  const handleAdd = (e) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    if (onAddToCart) {
      onAddToCart(product);
      return;
    }
    if (!isAuthenticated) {
      navigate("/login", { state: { from: location } });
      return;
    }
    addMutation.mutate({ productId: id, quantity: 1 });
  };

  return (
    <article
      className={styles.card}
      onClick={() => navigate(`/products/${id}`)}
    >
      <Link
        to={`/products/${id}`}
        className={styles.media}
        onClick={(e) => e.stopPropagation()}
      >
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={product.title}
            className={styles.image}
            loading="lazy"
          />
        ) : (
          <div className={styles.placeholder}>
            <ImageOff size={28} />
          </div>
        )}
      </Link>

      <div className={styles.body}>
        <div className={styles.meta}>
          <StockBadge stock={product.stock} />
        </div>

        <Link
          to={`/products/${id}`}
          className={styles.title}
          onClick={(e) => e.stopPropagation()}
        >
          {product.title}
        </Link>

        <div className={styles.footer}>
          <PriceTag
            amount={product.price?.amount ?? 0}
            currency={product.price?.currency ?? "INR"}
            className={styles.price}
          />
          <Button
            size="sm"
            variant="secondary"
            disabled={isOutOfStock}
            loading={addMutation.isPending}
            onClick={handleAdd}
            aria-label={`Add ${product.title} to cart`}
          >
            <ShoppingCart size={14} />
            Add
          </Button>
        </div>
      </div>
    </article>
  );
}
