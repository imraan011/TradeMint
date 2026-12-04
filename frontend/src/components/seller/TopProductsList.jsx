import { Link } from "react-router-dom";
import { PriceTag } from "@/components/ui/PriceTag";
import styles from "./TopProductsList.module.scss";

export function TopProductsList({ products = [] }) {
  return (
    <section className={styles.card}>
      <h2 className={styles.title}>Top Products</h2>

      {!products.length ? (
        <p className={styles.empty}>No product sales data yet.</p>
      ) : (
        <ul className={styles.list}>
          {products.map((product) => {
            const id = product._id ?? product.id;
            return (
              <li key={id} className={styles.item}>
                <Link to={`/seller/products/${id}/edit`} className={styles.name}>
                  {product.title}
                </Link>
                <div className={styles.meta}>
                  <PriceTag amount={product.price?.amount ?? 0} />
                  <span className={styles.stock}>Stock: {product.stock ?? 0}</span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
