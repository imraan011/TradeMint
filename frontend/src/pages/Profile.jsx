import { useEffect, useState } from "react";
import { MapPin, Plus } from "lucide-react";
import toast from "react-hot-toast";
import clsx from "clsx";
import { useAuth } from "@/hooks/useAuth";
import { useAddresses, useDeleteAddress } from "@/hooks/useAddresses";
import { getErrorMessage } from "@/lib/api";
import * as authService from "@/services/authService";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import { Spinner } from "@/components/ui/Spinner";
import { AddressCard } from "@/components/address/AddressCard";
import { AddressForm } from "@/components/address/AddressForm";
import styles from "./Profile.module.scss";

export function Profile() {
  useEffect(() => {
    document.title = "My Account — TradeMint";
  }, []);
  const { user, role } = useAuth();
  const [tab, setTab] = useState("profile");
  const [username, setUsername] = useState(user?.username ?? "");
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  const { addresses, isLoading } = useAddresses();
  const deleteMutation = useDeleteAddress();

  const handleProfileSave = async (e) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (trimmed.length < 3) {
      toast.error("Username must be at least 3 characters");
      return;
    }
    setSaving(true);
    try {
      await authService.updateMe({ username: trimmed });
      toast.success("Profile updated");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>My Account</h1>
        <Badge tone="neutral">{role}</Badge>
      </div>

      <div className={styles.tabs} role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "profile"}
          className={clsx(styles.tab, tab === "profile" && styles.tabActive)}
          onClick={() => setTab("profile")}
        >
          Profile
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "addresses"}
          className={clsx(styles.tab, tab === "addresses" && styles.tabActive)}
          onClick={() => setTab("addresses")}
        >
          Addresses ({addresses.length})
        </button>
      </div>

      {tab === "profile" ? (
        <form className={styles.profileCard} onSubmit={handleProfileSave}>
          <Input
            label="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <Input
            label="Email"
            value={user?.email ?? ""}
            disabled
            readOnly
          />
          <div className={styles.saveRow}>
            <Button type="submit" loading={saving}>
              Save Changes
            </Button>
          </div>
        </form>
      ) : (
        <div className={styles.addressesSection}>
          <div className={styles.addrHeader}>
            <h2 className={styles.subTitle}>Saved Addresses</h2>
            <Button size="sm" onClick={() => setFormOpen(true)}>
              <Plus size={14} />
              Add Address
            </Button>
          </div>

          {isLoading ? (
            <div className={styles.center}>
              <Spinner size="lg" />
            </div>
          ) : !addresses.length ? (
            <EmptyState
              icon={<MapPin size={36} />}
              title="No saved addresses"
              text="Add a delivery address for faster checkout."
              action={
                <Button onClick={() => setFormOpen(true)}>Add Address</Button>
              }
            />
          ) : (
            <div className={styles.addrGrid}>
              {addresses.map((addr) => (
                <AddressCard
                  key={addr._id ?? addr.id}
                  address={addr}
                  deleting={deleteMutation.isPending}
                  onDelete={(id) => deleteMutation.mutateAsync(id)}
                />
              ))}
            </div>
          )}

          <AddressForm open={formOpen} onClose={() => setFormOpen(false)} />
        </div>
      )}
    </div>
  );
}
