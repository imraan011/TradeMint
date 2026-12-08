import { useState } from "react";
import { Heart, ImageOff, ShoppingCart } from "lucide-react";
import clsx from "clsx";
import { Button } from "@/components/ui/Button";
import styles from "./ProductRevealCard.module.scss";

export function ProductRevealCard({
  name,
  price,
  image,
  description,
  badge,
  highlights = [],
  inStock = true,
  isAdding = false,
  onAdd,
  onViewDetails,
  className,
}) {
  const [isFavorite, setIsFavorite] = useState(false);

  const handleFavorite = (e) => {
    e.stopPropagation();
    setIsFavorite((prev) => !prev);
  };

  const handleAdd = (e) => {
    e.stopPropagation();
    if (!inStock || isAdding) return;
    onAdd?.(e);
  };

  const handleDetails = (e) => {
    e.stopPropagation();
    onViewDetails?.(e);
  };

  return (
    <article
      className={clsx(styles.card, className)}
      onClick={onViewDetails}
      data-slot="product-reveal-card"
    >
      <div className={styles.media}>
        {image ? (
          <img src={image} alt={name} className={styles.image} loading="lazy" />
        ) : (
          <div className={styles.placeholder}>
            <ImageOff size={28} />
          </div>
        )}
        <div className={styles.imageGradient} aria-hidden="true" />

        {badge && <div className={styles.topLeft}>{badge}</div>}

        <button
          type="button"
          onClick={handleFavorite}
          className={clsx(styles.favoriteBtn, isFavorite && styles.favoriteActive)}
          aria-label={isFavorite ? `Remove ${name} from favorites` : `Save ${name} to favorites`}
          aria-pressed={isFavorite}
        >
          <Heart size={16} className={clsx(isFavorite && styles.heartFilled)} />
        </button>
      </div>

      <div className={styles.body}>
        <h3 className={styles.title}>{name}</h3>
        <div className={styles.priceRow}>
          <span className={styles.price}>{price}</span>
        </div>
      </div>

      {/* Hover / focus par product details aur quick actions reveal hote hain */}
      <div className={styles.overlay}>
        <div className={styles.overlayContent}>
          <div className={styles.overlaySection}>
            <h4 className={styles.overlayHeading}>Product Details</h4>
            <p className={styles.description}>
              {description || "View full specifications, seller info, and delivery options."}
            </p>
          </div>

          {highlights.length > 0 && (
            <div className={styles.highlightsGrid}>
              {highlights.slice(0, 2).map((item) => (
                <div key={item.label} className={styles.highlightBox}>
                  <div className={styles.highlightValue}>{item.value}</div>
                  <div className={styles.highlightLabel}>{item.label}</div>
                </div>
              ))}
            </div>
          )}

          <div className={styles.actions}>
            <Button
              size="md"
              disabled={!inStock}
              loading={isAdding}
              onClick={handleAdd}
              className={styles.actionBtn}
            >
              <ShoppingCart size={16} />
              {inStock ? "Add to Cart" : "Out of Stock"}
            </Button>

            <Button
              size="sm"
              variant="outline"
              onClick={handleDetails}
              className={styles.actionBtn}
            >
              View Details
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
