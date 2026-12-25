import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@astryxdesign/core/Button";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { Selector } from "@astryxdesign/core/Selector";
import { TextInput } from "@astryxdesign/core/TextInput";
import { getProducts } from "../api";
import { Loading, Problem } from "../components/bits";
import ProductTile from "../components/ProductTile";

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price, low to high" },
  { value: "price_desc", label: "Price, high to low" },
  { value: "rating", label: "Top rated" },
];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const query = params.toString();
  const [skip, setSkip] = useState(0);
  const [state, setState] = useState({ items: [], loading: true, more: false, error: "" });
  const num = (k) => (params.get(k) ? Number(params.get(k)) : null);

  const change = (key) => (value) => {
    const next = new URLSearchParams(params);
    if (value === "" || value == null) next.delete(key);
    else next.set(key, value);
    setSkip(0);
    setParams(next, { replace: true });
  };

  useEffect(() => {
    const ac = new AbortController();
    const timer = setTimeout(() => {
      setState((s) => ({ ...s, items: skip ? s.items : [], loading: true, error: "" }));
      getProducts({ ...Object.fromEntries(new URLSearchParams(query)), skip, limit: 20 }, ac.signal).then(
        (page) =>
          setState((s) => {
            // Drop repeats, and stop offering more once a page brings nothing new.
            const seen = new Set((skip ? s.items : []).map((p) => p._id));
            const fresh = page.filter((p) => !seen.has(p._id));
            return { items: skip ? [...s.items, ...fresh] : fresh, loading: false, more: page.length === 20 && fresh.length > 0, next: skip + page.length, error: "" };
          }),
        (e) => e.name !== "AbortError" && setState((s) => ({ ...s, loading: false, error: e.message })),
      );
    }, 300);
    return () => {
      clearTimeout(timer);
      ac.abort();
    };
  }, [query, skip]);

  const { items, loading, more, next, error } = state;

  return (
    <div className="container page">
      <h1>{params.get("category") ?? "Shop"}</h1>
      <div className="filters">
        <TextInput label="Search" value={params.get("q") ?? ""} onChange={change("q")} startIcon="search" hasClear />
        <Selector label="Sort" options={SORTS} value={params.get("sort") ?? "newest"} onChange={change("sort")} />
        <NumberInput label="Min price" value={num("minprice")} onChange={change("minprice")} min={0} hasClear />
        <NumberInput label="Max price" value={num("maxprice")} onChange={change("maxprice")} min={0} hasClear />
      </div>
      {params.get("category") && <Button size="sm" label="All categories" onClick={() => change("category")("")} />}
      <Problem message={error} />
      {!error && !loading && items.length === 0 && (
        <EmptyState title="No products match" description="Try a shorter search or a wider price range." />
      )}
      <div className="grid">
        {items.map((p) => <ProductTile key={p._id} product={p} />)}
      </div>
      {loading && <Loading rows={2} height={200} />}
      {more && !loading && (
        <div className="actions actions--center"><Button label="Load more" onClick={() => setSkip(next)} /></div>
      )}
    </div>
  );
}
