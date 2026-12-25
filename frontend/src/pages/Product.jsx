import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Button } from "@astryxdesign/core/Button";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { Selector } from "@astryxdesign/core/Selector";
import { TextArea } from "@astryxdesign/core/TextArea";
import { api, getProduct, money } from "../api";
import { useLoad } from "../hooks";
import { useStore } from "../store";
import { Loading, Problem } from "../components/bits";

export default function Product() {
  const { id } = useParams();
  const { user, isBuyer, addToCart } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const { data: p, error, loading, reload } = useLoad(() => getProduct(id), [id]);
  const saved = useLoad(
    () => (isBuyer ? api("/products/wishlist").then((r) => r.data.products.some((x) => x._id === id)) : Promise.resolve(false)),
    [id, isBuyer],
  );
  const [shot, setShot] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState({ rating: "5", comment: "" });

  if (error) return <div className="container page"><Problem message={error} onRetry={reload} /></div>;
  if (loading && !p) return <div className="container page"><Loading height={160} /></div>;

  const buyerOnly = (fn) => async () => {
    if (!user) return navigate("/auth", { state: { from: location.pathname } });
    setBusy(true);
    setProblem("");
    try {
      await fn();
    } catch (e) {
      setProblem(e.message);
    } finally {
      setBusy(false);
    }
  };
  const photos = p.image ?? [];

  return (
    <div className="container page">
      <div className="product">
        <div>
          <div className="shot stock">
            {photos[shot] && <img src={photos[shot].url} alt={p.title} />}
          </div>
          {photos.length > 1 && (
            <div className="thumbs">
              {photos.map((ph, i) => (
                <button key={ph.url} type="button" aria-label={`Photo ${i + 1}`} aria-pressed={i === shot} onClick={() => setShot(i)}>
                  <img src={ph.thumbnail || ph.url} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="stack">
          <h1>{p.title}</h1>
          {p.sellerName && <p className="note">Sold by {p.sellerName}</p>}
          <p className="price">{money(p.price.amount, p.price.currency)}</p>
          <p>{p.description}</p>
          <p className="note">{p.stock > 0 ? `${p.stock} in stock` : "Sold out"}</p>
          <Problem message={problem} />
          {user && !isBuyer ? (
            <p className="note">Log in with a buyer account to buy.</p>
          ) : (
            <>
              <NumberInput label="Quantity" value={quantity} min={1} max={Math.max(p.stock, 1)} onChange={setQuantity} />
              <div className="actions">
                <Button variant="primary" size="lg" label="Add to cart" isDisabled={p.stock <= 0} isLoading={busy} onClick={buyerOnly(() => addToCart(p._id, quantity))} />
                <Button size="lg" label={saved.data ? "Saved" : "Save for later"} onClick={buyerOnly(async () => {
                  await api(`/products/${id}/wishlist`, { method: "POST" });
                  saved.reload();
                })} />
              </div>
            </>
          )}
        </div>
      </div>

      <section className="section reviews">
        <h2>Reviews</h2>
        {p.reviewCount ? <p>{p.averageRating} out of 5 from {p.reviewCount}</p> : <p className="note">No reviews yet.</p>}
        {(p.reviews ?? []).map((r) => (
          <article className="stock review" key={r._id}>
            <strong>{r.userName}, {r.rating} out of 5</strong>
            <p>{r.comment}</p>
          </article>
        ))}
        {isBuyer && (
          <div className="form">
            <Selector label="Rating" options={["5", "4", "3", "2", "1"]} value={review.rating} onChange={(rating) => setReview({ ...review, rating })} />
            <TextArea label="Your review" value={review.comment} onChange={(comment) => setReview({ ...review, comment })} />
            <Button label="Post review" isLoading={busy} onClick={buyerOnly(async () => {
              await api(`/products/${id}/reviews`, { method: "POST", body: { rating: Number(review.rating), comment: review.comment } });
              reload();
            })} />
          </div>
        )}
      </section>
    </div>
  );
}
