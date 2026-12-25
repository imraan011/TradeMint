import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@astryxdesign/core/Button";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { api, money } from "../api";
import { useLoad } from "../hooks";
import { Loading, Problem, Stamp } from "../components/bits";

export default function Orders() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page") ?? 1);
  const { data, error, loading, reload } = useLoad(() => api(`/orders/me?page=${page}&limit=10`), [page]);

  return (
    <div className="container page">
      <h1>Your orders</h1>
      <Problem message={error} onRetry={reload} />
      {loading && <Loading />}
      {!loading && data?.orders.length === 0 && <EmptyState title="No orders yet" actions={<Link to="/shop">Find something to buy</Link>} />}
      {!loading && data?.orders.map((o) => (
        <Link className="stock record" key={o._id} to={`/orders/${o._id}`}>
          <span><strong className="fig">#{o._id.slice(-6)}</strong> {new Date(o.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}</span>
          <span className="fig">{money(o.totalAmount)}</span>
          <Stamp status={o.status} />
        </Link>
      ))}
      {data?.meta.totalPages > 1 && (
        <div className="actions actions--center">
          <Button label="Newer" isDisabled={page <= 1} onClick={() => setParams({ page: page - 1 })} />
          <Button label="Older" isDisabled={page >= data.meta.totalPages} onClick={() => setParams({ page: page + 1 })} />
        </div>
      )}
    </div>
  );
}
