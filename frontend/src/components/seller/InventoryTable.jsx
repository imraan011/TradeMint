import { useState } from "react";
import { Link } from "react-router-dom";
import { Edit, ImageOff, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { PriceTag } from "@/components/ui/PriceTag";
import { StockBadge } from "@/components/product/StockBadge";
import styles from "./InventoryTable.module.scss";

export function InventoryTable({ products = [], onDelete, deleting = false }) {
  const [target, setTarget] = useState(null);

  const handleConfirmDelete = async () => {
    if (!target) return;
    await onDelete(target._id ?? target.id);
    setTarget(null);
  };

  return (
    <>
      <div className={styles.wrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Product</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th className={styles.right}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const id = product._id ?? product.id;
              const imgSrc = product.image?.[0]?.thumbnail || product.image?.[0]?.url;

              return (
                <tr key={id}>
                  <td>
                    <div className={styles.productCell}>
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={product.title}
                          className={styles.thumb}
                          loading="lazy"
                        />
                      ) : (
                        <span className={styles.placeholder}>
                          <ImageOff size={16} />
                        </span>
                      )}
                      <span className={styles.name}>{product.title}</span>
                    </div>
                  </td>
                  <td>
                    <PriceTag
                      amount={product.price?.amount ?? 0}
                      currency={product.price?.currency ?? "INR"}
                    />
                  </td>
                  <td>{product.stock ?? 0}</td>
                  <td>
                    <StockBadge stock={product.stock} />
                  </td>
                  <td className={styles.right}>
                    <div className={styles.actions}>
                      <Button
                        as={Link}
                        to={`/seller/products/${id}/edit`}
                        variant="ghost"
                        size="sm"
                        aria-label={`Edit ${product.title}`}
                      >
                        <Edit size={14} />
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setTarget(product)}
                        aria-label={`Delete ${product.title}`}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title="Delete product?"
      >
        <p className={styles.modalText}>
          Are you sure you want to delete <strong>{target?.title}</strong>?
        </p>
        <div className={styles.modalActions}>
          <Button variant="secondary" onClick={() => setTarget(null)}>
            Cancel
          </Button>
          <Button variant="danger" loading={deleting} onClick={handleConfirmDelete}>
            Delete
          </Button>
        </div>
      </Modal>
    </>
  );
}
