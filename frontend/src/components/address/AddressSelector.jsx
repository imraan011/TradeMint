import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import clsx from "clsx";
import { useAddresses } from "@/hooks/useAddresses";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { AddressForm } from "./AddressForm";
import styles from "./AddressSelector.module.scss";

export function AddressSelector({ selectedId, onSelect }) {
  const { addresses, isLoading } = useAddresses();
  const [formOpen, setFormOpen] = useState(false);

  // pehli baar default address (ya first address) pre-select karo
  useEffect(() => {
    if (!addresses.length || selectedId) return;
    const def = addresses.find((a) => a.isDefault) ?? addresses[0];
    onSelect?.(def);
  }, [addresses, selectedId, onSelect]);

  if (isLoading) {
    return (
      <div className={styles.center}>
        <Spinner />
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <h2 className={styles.heading}>Delivery Address</h2>
        <Button variant="secondary" size="sm" onClick={() => setFormOpen(true)}>
          <Plus size={14} />
          Add new address
        </Button>
      </div>

      {!addresses.length ? (
        <p className={styles.empty}>
          No saved addresses yet. Add one to continue.
        </p>
      ) : (
        <div className={styles.list} role="radiogroup" aria-label="Delivery address">
          {addresses.map((addr) => {
            const id = addr._id ?? addr.id;
            const checked = selectedId === id;

            return (
              <label
                key={id}
                className={clsx(styles.option, checked && styles.optionSelected)}
              >
                <input
                  type="radio"
                  name="delivery-address"
                  checked={checked}
                  onChange={() => onSelect?.(addr)}
                  className={styles.radio}
                />
                <div className={styles.details}>
                  <div className={styles.top}>
                    <span className={styles.street}>{addr.street}</span>
                    {addr.isDefault && <Badge tone="success">Default</Badge>}
                  </div>
                  <span className={styles.meta}>
                    {addr.city}, {addr.state} — {addr.pincode}, {addr.country}
                  </span>
                  <span className={styles.meta}>Phone: {addr.phone}</span>
                </div>
              </label>
            );
          })}
        </div>
      )}

      <AddressForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={(newAddr) => {
          if (newAddr) onSelect?.(newAddr);
        }}
      />
    </div>
  );
}
