import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import styles from "./SearchBar.module.scss";

export function SearchBar({ className }) {
  const [searchParams] = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";
  const [text, setText] = useState(urlQuery);
  const navigate = useNavigate();

  // URL ka q param badle to input sync rakho
  useEffect(() => {
    setText(urlQuery);
  }, [urlQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    navigate(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : "/products");
  };

  return (
    <form
      className={`${styles.form}${className ? ` ${className}` : ""}`}
      onSubmit={handleSubmit}
      role="search"
    >
      <Search size={16} className={styles.icon} aria-hidden="true" />
      <input
        type="search"
        name="q"
        className={styles.input}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Search products..."
        aria-label="Search products"
      />
    </form>
  );
}
