import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@astryxdesign/core/Button";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { FileInput } from "@astryxdesign/core/FileInput";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { Table } from "@astryxdesign/core/Table";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import { api, img, money } from "../../api";
import { useLoad } from "../../hooks";
import { Loading, Problem } from "../../components/bits";

function ProductForm({ product, onDone }) {
  const [form, setForm] = useState({
    title: product?.title ?? "",
    description: product?.description ?? "",
    category: product?.category ?? "",
    amount: product?.price.amount ?? null,
    stock: product?.stock ?? 10,
  });
  const [files, setFiles] = useState(null);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (key) => (v) => setForm((f) => ({ ...f, [key]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setProblem("");
    const { amount, category, ...rest } = form;
    try {
      if (product) {
        await api(`/products/${product._id}`, { method: "PATCH", body: { ...rest, ...(category && { category }), price: { amount } } });
      } else {
        const list = [files].flat().filter(Boolean);
        if (!list.length) throw new Error("Add at least one photo.");
        if (list.length > 5) throw new Error("Five photos at most.");
        const body = new FormData();
        Object.entries({ ...rest, category, "price[amount]": amount ?? "" }).forEach(([k, v]) => body.append(k, v));
        list.forEach((f) => body.append("images", f));
        await api("/products", { method: "POST", body });
      }
      onDone();
    } catch (err) {
      setProblem(err.message);
      setBusy(false);
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <TextInput label="Title" value={form.title} onChange={set("title")} isRequired />
      <TextArea label="Description" value={form.description} onChange={set("description")} />
      <TextInput label="Category" value={form.category} onChange={set("category")} />
      <NumberInput label="Price in rupees" value={form.amount} onChange={set("amount")} min={1} />
      <NumberInput label="Stock" value={form.stock} onChange={set("stock")} min={0} />
      {!product && <FileInput label="Photos (up to 5)" accept="image/*" isMultiple value={files} onChange={setFiles} />}
      <Problem message={problem} />
      <Button type="submit" variant="primary" isLoading={busy} label={product ? "Save changes" : "List product"} />
    </form>
  );
}

export default function SellerProducts() {
  const [params] = useSearchParams();
  const { data, error, loading, reload } = useLoad(() => api("/seller/dashboard/products").then((r) => r.products), []);
  const [editing, setEditing] = useState(params.has("new") ? {} : null);
  const [removing, setRemoving] = useState(null);
  const [problem, setProblem] = useState("");
  const [note, setNote] = useState("");
  const close = () => setEditing(null);

  // The dashboard copy updates through RabbitMQ, so give it a moment before reading again.
  const done = () => {
    close();
    setNote("Saved. The list updates in a moment.");
    setTimeout(reload, 1500);
  };
  // Read the product service for the edit form, which also has the category.
  const edit = (p) => api(`/products/${p._id}`).then((r) => setEditing(r.productData), (e) => setProblem(e.message));
  const remove = async (p) => {
    if (removing !== p._id) return setRemoving(p._id);
    try {
      await api(`/products/${p._id}`, { method: "DELETE" });
      done();
    } catch (e) {
      setProblem(e.message);
    }
  };

  const columns = [
    { key: "title", header: "Product", renderCell: (p) => <span className="cell"><img src={img(p, 80)} alt="" />{p.title}</span> },
    { key: "price", header: "Price", renderCell: (p) => <span className="fig">{money(p.price.amount)}</span> },
    { key: "stock", header: "Stock", renderCell: (p) => <span className="fig">{p.stock}</span> },
    {
      key: "actions",
      header: "Actions",
      renderCell: (p) => (
        <span className="cell">
          <Button size="sm" label="Edit" onClick={() => edit(p)} />
          <Button size="sm" variant={removing === p._id ? "destructive" : "ghost"} label={removing === p._id ? "Confirm delete" : "Delete"} onClick={() => remove(p)} />
        </span>
      ),
    },
  ];

  return (
    <div className="container page">
      <div className="row row--head">
        <h1>Products</h1>
        <Button variant="primary" label="Add product" onClick={() => setEditing({})} />
      </div>
      <p className="note" role="status">{note}</p>
      <Problem message={error || problem} onRetry={error ? reload : undefined} />
      {loading && !data && <Loading rows={4} height={56} />}
      {data?.length === 0 && <EmptyState title="Nothing listed yet" description="Add a product with a photo, price and stock." />}
      {data?.length > 0 && <div className="table"><Table data={data} columns={columns} idKey="_id" /></div>}
      <Dialog isOpen={editing !== null} onOpenChange={(open) => !open && close()} purpose="form" width="min(480px, 100vw)" position={{ top: 0, right: 0 }}>
        <div className="drawer">
          <DialogHeader title={editing?._id ? "Edit product" : "Add product"} onOpenChange={close} />
          {editing && <ProductForm key={editing._id ?? "new"} product={editing._id ? editing : null} onDone={done} />}
        </div>
      </Dialog>
    </div>
  );
}
