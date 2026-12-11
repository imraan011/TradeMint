import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { HERO_COPY, TUNNEL_ITEMS } from "@/data/heroShowcase";
import styles from "./PerspectiveTunnelHero.module.scss";

const TUNNEL_CARDS = TUNNEL_ITEMS.map((item, i) => {
  const goldenAngle = i * 137.5 * (Math.PI / 180);
  return {
    item,
    angleCos: Math.cos(goldenAngle),
    angleSin: Math.sin(goldenAngle),
    radiusFactorX: 0.28 + (i % 3) * 0.08,
    radiusFactorY: 0.26 + (i % 2) * 0.09,
    rotationZ: (i % 2 === 0 ? 1 : -1) * (3 + (i % 5) * 2),
    index: i,
  };
});

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

function mapRange(value, inMin, inMax, outMin, outMax) {
  const t = clamp((value - inMin) / (inMax - inMin), 0, 1);
  return outMin + (outMax - outMin) * t;
}

/**
 * Stage 1 entry animation: wheel/touch-driven 3D Z-space product tunnel.
 * Transitions to Stage 2 (`onComplete`) once scrubbed past the end.
 */
export function PerspectiveTunnelHero({ initialProgress = 0, onComplete, onSkip }) {
  const containerRef = useRef(null);
  const anchorRef = useRef(null);
  const promptRef = useRef(null);
  const cardRefs = useRef([]);

  const [stage, setStage] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 1440,
    height: typeof window !== "undefined" ? window.innerHeight : 900,
    isMobile: typeof window !== "undefined" ? window.innerWidth < 768 : false,
  });

  useEffect(() => {
    const updateDimensions = () => {
      setStage({
        width: window.innerWidth,
        height: window.innerHeight,
        isMobile: window.innerWidth < 768,
      });
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let targetProgress = clamp(initialProgress, 0, 1);
    let currentProgress = targetProgress;
    let targetPointerX = 0;
    let targetPointerY = 0;
    let pointerX = 0;
    let pointerY = 0;
    let touchStartY = 0;
    let hasTriggeredComplete = false;
    let rafId = 0;

    const advance = (deltaY) => {
      const next = clamp(targetProgress + deltaY * 0.0008, 0, 1);
      // End tak pahunch kar user aur scroll kare to Stage 2 trigger karo
      if (targetProgress >= 0.995 && deltaY > 0 && !hasTriggeredComplete) {
        hasTriggeredComplete = true;
        onComplete?.();
        return;
      }
      targetProgress = next;
    };

    const onWheel = (e) => {
      e.preventDefault();
      advance(e.deltaY);
    };

    const onTouchStart = (e) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
    };

    const onTouchMove = (e) => {
      const y = e.touches[0]?.clientY ?? touchStartY;
      const deltaY = (touchStartY - y) * 1.4;
      touchStartY = y;
      e.preventDefault();
      advance(deltaY);
    };

    const onPointerMove = (e) => {
      targetPointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetPointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const total = TUNNEL_CARDS.length;
    const staggerSpan = 0.55;
    const farZ = stage.isMobile ? -1200 : -1700;
    const nearZ = stage.isMobile ? 350 : 500;
    const panStrength = stage.isMobile ? 20 : 45;

    const frame = () => {
      currentProgress += (targetProgress - currentProgress) * 0.14;
      pointerX += (targetPointerX - pointerX) * 0.1;
      pointerY += (targetPointerY - pointerY) * 0.1;

      if (anchorRef.current) {
        const scale =
          currentProgress <= 0.5
            ? mapRange(currentProgress, 0, 0.5, 0.7, 1)
            : mapRange(currentProgress, 0.5, 1, 1, 1.35);
        const opacity =
          currentProgress <= 0.12
            ? mapRange(currentProgress, 0, 0.12, 0.25, 1)
            : currentProgress <= 0.85
              ? 1
              : mapRange(currentProgress, 0.85, 1, 1, 0);

        anchorRef.current.style.transform = `scale(${scale})`;
        anchorRef.current.style.opacity = String(opacity);
      }

      if (promptRef.current) {
        promptRef.current.style.opacity = String(mapRange(currentProgress, 0, 0.12, 1, 0));
      }

      for (let i = 0; i < total; i++) {
        const cardEl = cardRefs.current[i];
        if (!cardEl) continue;

        const card = TUNNEL_CARDS[i];
        const start = (card.index / total) * (1 - staggerSpan);
        const end = start + staggerSpan;
        const localProgress = clamp((currentProgress - start) / (end - start), 0, 1);

        const currZ = farZ + (nearZ - farZ) * localProgress;
        let opacity = 1;
        if (localProgress < 0.18) {
          opacity = mapRange(localProgress, 0, 0.18, 0, 1);
        } else if (localProgress > 0.82) {
          opacity = mapRange(localProgress, 0.82, 0.98, 1, 0);
        }

        const baseX = card.angleCos * (stage.width * card.radiusFactorX);
        const baseY = card.angleSin * (stage.height * card.radiusFactorY);
        const offsetX = baseX - pointerX * panStrength;
        const offsetY = baseY - pointerY * panStrength;

        cardEl.style.transform = `translate3d(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px), ${currZ}px) rotateZ(${card.rotationZ}deg)`;
        cardEl.style.opacity = String(opacity);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("pointermove", onPointerMove);
      cancelAnimationFrame(rafId);
    };
  }, [initialProgress, onComplete, stage.height, stage.isMobile, stage.width]);

  const cardWidth = stage.isMobile
    ? Math.max(130, Math.min(180, stage.width * 0.38))
    : Math.max(180, Math.min(270, stage.width * 0.18));

  return (
    <div
      ref={containerRef}
      className={styles.viewport}
      style={{ perspective: stage.isMobile ? "900px" : "1200px" }}
    >
      <div className={styles.gridBg} />
      <div className={styles.glowBg} />
      <div className={styles.ringInner} />
      <div className={styles.ringOuter} />

      <button type="button" className={styles.skipBtn} onClick={onSkip}>
        {HERO_COPY.tunnel.skipLabel}
      </button>

      <div ref={anchorRef} className={styles.anchor}>
        <p className={styles.eyebrow}>{HERO_COPY.tunnel.eyebrow}</p>
        <h1 className={styles.title}>
          {HERO_COPY.tunnel.titleLine1}
          <br />
          {HERO_COPY.tunnel.titleLine2}
        </h1>
        <p className={styles.subtitle}>{HERO_COPY.tunnel.subtitle}</p>
      </div>

      <div ref={promptRef} className={styles.prompt}>
        <span>{HERO_COPY.tunnel.scrollHint}</span>
        <div className={styles.promptLine} />
      </div>

      <div className={styles.plane}>
        {TUNNEL_CARDS.map((card, i) => (
          <Link
            key={card.item.title}
            ref={(node) => {
              cardRefs.current[i] = node;
            }}
            to={`/products?q=${encodeURIComponent(card.item.query)}`}
            onClick={() => onSkip?.()}
            style={{ width: cardWidth, zIndex: card.index + 1 }}
            className={styles.cardWrap}
          >
            <div className={styles.card}>
              <img
                src={card.item.src}
                alt={card.item.title}
                draggable={false}
                className={styles.cardImg}
              />
              <div className={styles.cardOverlay}>
                <span className={styles.cardTitle}>{card.item.title}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
