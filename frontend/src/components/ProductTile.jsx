import { Link } from "react-router-dom";
import { img, money } from "../api";

function tilt(e) {
  if (e.pointerType !== "mouse") return;
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 14}deg`);
  e.currentTarget.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 14}deg`);
}
function flat(e) {
  e.currentTarget.style.setProperty("--rx", "0deg");
  e.currentTarget.style.setProperty("--ry", "0deg");
}

export default function ProductTile({ product: p }) {
  return (
    <Link to={`/shop/${p._id}`} className="tile stock" onPointerMove={tilt} onPointerLeave={flat}>
      <img src={img(p, 500)} alt="" loading="lazy" />
      <span className="tile-title">{p.title}</span>
      <span className="tile-price">{money(p.price?.amount, p.price?.currency)}</span>
      {p.stock <= 0 ? <span className="note">Sold out</span> : p.stock <= 5 ? <span className="note">Only {p.stock} left</span> : null}
    </Link>
  );
}
