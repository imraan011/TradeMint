import { Button } from "@astryxdesign/core/Button";
import { api } from "../api";
import { useLoad } from "../hooks";
import { useStore } from "../store";
import { Loading, Problem } from "../components/bits";
import AddressForm from "../components/AddressForm";
import ProductTile from "../components/ProductTile";

export default function Account() {
  const { user } = useStore();
  const addresses = useLoad(() => api("/auth/users/me/addresses").then((r) => r.data.addresses), []);
  const saved = useLoad(() => api("/products/wishlist").then((r) => r.data.products), []);
  const remove = (id) => api(`/auth/users/me/addresses/${id}`, { method: "DELETE" }).then(addresses.reload, addresses.reload);

  return (
    <div className="container page">
      <h1>{user.username}</h1>
      <p className="note">{user.email}</p>
      <section className="section">
        <h2>Saved products</h2>
        <Problem message={saved.error} onRetry={saved.reload} />
        {saved.loading && <Loading rows={1} height={200} />}
        {saved.data?.length === 0 && <p className="note">Press "Save for later" on a product and it appears here.</p>}
        <div className="grid">{saved.data?.map((p) => <ProductTile key={p._id} product={p} />)}</div>
      </section>
      <section className="section stack">
        <h2>Addresses</h2>
        <Problem message={addresses.error} onRetry={addresses.reload} />
        {addresses.data?.map((a) => (
          <div className="stock record" key={a._id}>
            <span>{a.street}, {a.city}, {a.state} {a.pincode}</span>
            <Button size="sm" variant="ghost" label="Remove" onClick={() => remove(a._id)} />
          </div>
        ))}
        <AddressForm onSaved={addresses.reload} />
      </section>
    </div>
  );
}
