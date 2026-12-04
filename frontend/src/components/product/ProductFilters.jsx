import { useEffect, useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import styles from "./ProductFilters.module.scss";

export function ProductFilters({ minprice = "", maxprice = "", onChange, onClear }) {
  const [min, setMin] = useState(minprice);
  const [max, setMax] = useState(maxprice);

  const debouncedMin = useDebounce(min, 500);
  const debouncedMax = useDebounce(max, 500);

  // URL se external clear/reset hone par local inputs sync karo
  useEffect(() => {
    setMin(minprice);
    setMax(maxprice);
  }, [minprice, maxprice]);

  // debounced values badalne par parent/URL update karo
  useEffect(() => {
    if (debouncedMin !== minprice || debouncedMax !== maxprice) {
      onChange({ minprice: debouncedMin, maxprice: debouncedMax });
    }
  }, [debouncedMin, debouncedMax, minprice, maxprice, onChange]);

  const hasFilters = Boolean(min || max);

  return (
    <div className={styles.filters}>
      <h2 className={styles.heading}>Price Filter</h2>

      <div className={styles.inputs}>
        <Input
          label="Min price (₹)"
          type="number"
          min="0"
          placeholder="0"
          value={min}
          onChange={(e) => setMin(e.target.value)}
        />
        <Input
          label="Max price (₹)"
          type="number"
          min="0"
          placeholder="50000"
          value={max}
          onChange={(e) => setMax(e.target.value)}
        />
      </div>

      {hasFilters && (
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            setMin("");
            setMax("");
            onClear();
          }}
        >
          Clear filters
        </Button>
      )}
    </div>
  );
}
