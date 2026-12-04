import { useState } from "react";
import { ImageOff } from "lucide-react";
import clsx from "clsx";
import styles from "./ImageGallery.module.scss";

export function ImageGallery({ images = [], title = "Product" }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = activeIndex < images.length ? activeIndex : 0;
  const activeImage = images[safeIndex];
  const mainSrc = activeImage?.url || activeImage?.thumbnail;

  if (!images.length || !mainSrc) {
    return (
      <div className={styles.placeholder}>
        <ImageOff size={40} />
      </div>
    );
  }

  return (
    <div className={styles.gallery}>
      <div className={styles.main}>
        <img src={mainSrc} alt={title} className={styles.mainImg} />
      </div>

      {images.length > 1 && (
        <div className={styles.thumbs}>
          {images.map((img, idx) => {
            const thumbSrc = img.thumbnail || img.url;
            return (
              <button
                key={img.id ?? idx}
                type="button"
                className={clsx(styles.thumbBtn, idx === safeIndex && styles.thumbActive)}
                onClick={() => setActiveIndex(idx)}
                aria-label={`View image ${idx + 1}`}
                aria-pressed={idx === safeIndex}
              >
                <img
                  src={thumbSrc}
                  alt={`${title} thumbnail ${idx + 1}`}
                  className={styles.thumbImg}
                  loading="lazy"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
