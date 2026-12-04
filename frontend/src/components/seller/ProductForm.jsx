import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import styles from "./ProductForm.module.scss";

const CURRENCIES = [
  { value: "INR", label: "INR (₹)" },
  { value: "USD", label: "USD ($)" },
];

export function ProductForm({ initialValues, onSubmit, submitting = false }) {
  const isEdit = Boolean(initialValues);
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: initialValues?.title ?? "",
      description: initialValues?.description ?? "",
      amount: initialValues?.price?.amount ?? "",
      currency: initialValues?.price?.currency ?? "INR",
      stock: initialValues?.stock ?? 10,
    },
  });

  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [files]);

  const handleFileChange = (e) => {
    const picked = Array.from(e.target.files ?? []);
    if (picked.length > 5) {
      toast.error("Maximum 5 images allowed");
      return;
    }
    const invalid = picked.some((f) => !f.type.startsWith("image/"));
    if (invalid) {
      toast.error("Only image files are allowed");
      return;
    }
    setFiles(picked);
  };

  const handleFormSubmit = (values) => {
    if (!isEdit) {
      if (!files.length) {
        toast.error("Please select at least 1 product image");
        return;
      }
      const fd = new FormData();
      fd.append("title", values.title.trim());
      fd.append("description", values.description.trim());
      fd.append("price.amount", String(values.amount));
      fd.append("price.currency", values.currency);
      fd.append("stock", String(values.stock));
      // backend products.routes.js upload.array("images", 5) expect karta hai
      files.forEach((file) => fd.append("images", file));
      onSubmit(fd);
      return;
    }

    onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      price: {
        amount: Number(values.amount),
        currency: values.currency,
      },
    });
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit(handleFormSubmit)} noValidate>
      <Input
        label="Product Title"
        placeholder="Wireless Mechanical Keyboard"
        error={errors.title?.message}
        {...register("title", {
          required: "Title is required",
          minLength: { value: 3, message: "Minimum 3 characters" },
        })}
      />

      <div className={styles.field}>
        <label htmlFor="prod-desc" className={styles.label}>
          Description
        </label>
        <textarea
          id="prod-desc"
          rows={4}
          className={styles.textarea}
          placeholder="Describe your product..."
          aria-invalid={Boolean(errors.description) || undefined}
          {...register("description", { required: "Description is required" })}
        />
        {errors.description && (
          <p className={styles.error} role="alert">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className={styles.row}>
        <Input
          label="Price"
          type="number"
          step="any"
          placeholder="1999"
          error={errors.amount?.message}
          {...register("amount", {
            required: "Price is required",
            validate: (v) => Number(v) > 0 || "Price must be greater than 0",
          })}
        />

        <Select
          label="Currency"
          options={CURRENCIES}
          {...register("currency")}
        />

        {!isEdit && (
          <Input
            label="Stock"
            type="number"
            min="0"
            error={errors.stock?.message}
            {...register("stock", {
              required: "Stock is required",
              validate: (v) =>
                (Number.isInteger(Number(v)) && Number(v) >= 0) ||
                "Stock must be 0 or more",
            })}
          />
        )}
      </div>

      {isEdit && initialValues?.image?.length > 0 && (
        <div className={styles.field}>
          <span className={styles.label}>Current Images</span>
          <div className={styles.previews}>
            {initialValues.image.map((img, idx) => (
              <img
                key={img.id ?? idx}
                src={img.thumbnail || img.url}
                alt={`Product ${idx + 1}`}
                className={styles.previewImg}
              />
            ))}
          </div>
        </div>
      )}

      {!isEdit && (
        <div className={styles.field}>
          <label htmlFor="prod-images" className={styles.label}>
            Product Images (max 5)
          </label>
          <input
            id="prod-images"
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileChange}
            className={styles.fileInput}
          />
          {previews.length > 0 && (
            <div className={styles.previews}>
              {previews.map((src, idx) => (
                <img
                  key={src}
                  src={src}
                  alt={`Preview ${idx + 1}`}
                  className={styles.previewImg}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <div className={styles.actions}>
        <Button type="submit" size="lg" loading={submitting}>
          {isEdit ? "Update Product" : "Create Product"}
        </Button>
      </div>
    </form>
  );
}
