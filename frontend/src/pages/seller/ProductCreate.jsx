import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useCreateProduct } from "@/hooks/useSellerDashboard";
import { ProductForm } from "@/components/seller/ProductForm";
import styles from "./SellerPages.module.scss";

export function ProductCreate() {
  useEffect(() => {
    document.title = "New Product — TradeMint";
  }, []);
  const navigate = useNavigate();
  const createMutation = useCreateProduct();

  const handleSubmit = async (formData) => {
    await createMutation.mutateAsync(formData);
    navigate("/seller/products", { replace: true });
  };

  return (
    <div className={styles.page}>
      <Link to="/seller/products" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.875rem", color: "var(--text-muted)" }}>
        <ArrowLeft size={16} />
        Back to products
      </Link>

      <h1 className={styles.title}>Create New Product</h1>

      <ProductForm
        submitting={createMutation.isPending}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
