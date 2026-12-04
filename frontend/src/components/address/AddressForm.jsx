import { useForm } from "react-hook-form";
import { useAddAddress } from "@/hooks/useAddresses";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import styles from "./AddressForm.module.scss";

export function AddressForm({ open, onClose, onSaved }) {
  const addMutation = useAddAddress();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      street: "",
      city: "",
      state: "",
      country: "India",
      pincode: "",
      phone: "",
      isDefault: false,
    },
  });

  const onSubmit = async (values) => {
    const res = await addMutation.mutateAsync({
      ...values,
      street: values.street.trim(),
      city: values.city.trim(),
      state: values.state.trim(),
      country: values.country.trim(),
    });
    reset();
    onSaved?.(res?.address);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Add New Address">
      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        <Input
          label="Street address"
          placeholder="221B MG Road, Flat 4"
          error={errors.street?.message}
          {...register("street", { required: "Street is required" })}
        />

        <div className={styles.row}>
          <Input
            label="City"
            placeholder="Bengaluru"
            error={errors.city?.message}
            {...register("city", { required: "City is required" })}
          />
          <Input
            label="State"
            placeholder="Karnataka"
            error={errors.state?.message}
            {...register("state", { required: "State is required" })}
          />
        </div>

        <div className={styles.row}>
          <Input
            label="Pincode"
            placeholder="560001"
            error={errors.pincode?.message}
            {...register("pincode", {
              required: "Pincode is required",
              pattern: {
                value: /^[1-9][0-9]{5}$/,
                message: "Enter a valid 6-digit pincode",
              },
            })}
          />
          <Input
            label="Country"
            error={errors.country?.message}
            {...register("country", { required: "Country is required" })}
          />
        </div>

        <Input
          label="Phone number"
          type="tel"
          placeholder="9876543210"
          error={errors.phone?.message}
          {...register("phone", {
            required: "Phone number is required",
            pattern: {
              value: /^[6-9][0-9]{9}$/,
              message: "Enter a valid 10-digit Indian mobile number",
            },
          })}
        />

        <label className={styles.checkbox}>
          <input type="checkbox" {...register("isDefault")} />
          <span>Set as default address</span>
        </label>

        <div className={styles.actions}>
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={addMutation.isPending}>
            Save Address
          </Button>
        </div>
      </form>
    </Modal>
  );
}
