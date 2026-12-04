import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import styles from "./AddressCard.module.scss";

export function AddressCard({ address, onDelete, deleting = false }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const id = address._id ?? address.id;

  const handleConfirm = async () => {
    await onDelete(id);
    setConfirmOpen(false);
  };

  return (
    <div className={styles.card}>
      <div className={styles.top}>
        <p className={styles.street}>{address.street}</p>
        {address.isDefault && <Badge tone="success">Default</Badge>}
      </div>

      <p className={styles.line}>
        {address.city}, {address.state} — {address.pincode}
      </p>
      <p className={styles.line}>{address.country}</p>
      <p className={styles.phone}>Phone: {address.phone}</p>

      {onDelete && (
        <div className={styles.actions}>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setConfirmOpen(true)}
            aria-label="Delete address"
          >
            <Trash2 size={14} />
            Delete
          </Button>
        </div>
      )}

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Delete address?"
      >
        <p className={styles.modalText}>
          Are you sure you want to remove this saved address?
        </p>
        <div className={styles.modalActions}>
          <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" loading={deleting} onClick={handleConfirm}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}
