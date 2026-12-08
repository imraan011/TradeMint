import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useAddToCart } from "@/hooks/useCart";
import { formatPrice } from "@/lib/format";
import { ProductRevealCard } from "@/components/ui/ProductRevealCard";
import { StockBadge } from "./StockBadge";

export function ProductCard({ product, onAddToCart }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const addMutation = useAddToCart();

  const id = product._id ?? product.id;
  const imgSrc = product.image?.[0]?.thumbnail || product.image?.[0]?.url;
  const stock = product.stock ?? 0;
  const isOutOfStock = stock <= 0;
  const amount = product.price?.amount ?? 0;
  const currency = product.price?.currency ?? "INR";

  const handleAdd = () => {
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

  const highlights = [
    {
      value: isOutOfStock ? "Unavailable" : `${stock} Left`,
      label: "Availability",
    },
    {
      value: currency,
      label: "Secure Pay",
    },
  ];

  return (
    <ProductRevealCard
      name={product.title}
      price={formatPrice(amount, currency)}
      image={imgSrc}
      description={product.description}
      badge={<StockBadge stock={stock} />}
      highlights={highlights}
      inStock={!isOutOfStock}
      isAdding={addMutation.isPending}
      onAdd={handleAdd}
      onViewDetails={() => navigate(`/products/${id}`)}
    />
  );
}
