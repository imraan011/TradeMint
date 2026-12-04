import { useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useProduct } from "@/hooks/useProduct";
import { useUpdateProduct } from "@/hooks/useSellerDashboard";
import { getErrorMessage } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Spinner } from "@/components/ui/Spinner";
import { ProductForm } from "@/components/seller/ProductForm";
import styles from "./SellerPages.module.scss";

export function ProductEdit() {
  useEffect(() => {
    document.title = "Edit Product — TradeMint";
  }, []);
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: product, isLoading, isError, error, refetch } = useProduct(id);
  const updateMutation = useUpdateProduct(id);

  if (isLoading) {
    return (
      <div className={styles.center}>
        <Spinner size="lg" />
      </div>
    );
  }

  if (isError || !product) {
    return (
      <EmptyState
        title="Product not found"
        text={isError ? getErrorMessage(error) : "Could not load this product."}
        action={<Button onClick={refetch}>Retry</Button>}
      />
    );
  }

  const handleSubmit = async (payload) => {
    await updateMutation.mutateAsync(payload);
    navigate("/seller/products", { replace: true });
  };

  return (
    <div className={styles.page}>
      <Link to="/seller/products" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.875rem", color: "var(--text-muted)" }}>
        <ArrowLeft size={16} />
        Back to products
      </Link>

      <h1 className={styles.title}>Edit Product</h1>

      <ProductForm
        initialValues={product}
        submitting={updateMutation.isPending}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
