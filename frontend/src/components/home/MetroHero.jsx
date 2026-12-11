import { useEffect, useRef, useState } from "react";
import { HERO_COPY } from "@/data/heroShowcase";
import styles from "./MetroHero.module.scss";

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

/**
 * Stage 2 scroll-scrubbed video reveal.
 * Locks body scroll while active, scrubs video forward/backward, and triggers
 * `onComplete` at the end or `onBack` when scrolling up from the start.
 */
export function MetroHero({
  videoSrc = HERO_COPY.metro.videoSrc,
  title = HERO_COPY.metro.title,
  scrollHint = HERO_COPY.metro.scrollHint,
  tagline = HERO_COPY.metro.tagline,
  scrubDistance = 2600,
  onComplete,
  onBack,
  onSkip,
}) {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const titleRef = useRef(null);
  const hintRef = useRef(null);
  const taglineRef = useRef(null);
  const progressBarRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section) return;

    let duration = 0;
    let rafId = 0;
    let targetProgress = 0;
    let currentProgress = 0;
    let hasStartedScrolling = false;
    let isSeeking = false;
    let pendingTime = null;
    let locked = false;
    let lockedScrollY = 0;
    let touchStartY = 0;
    let completed = false;

    const onLoadedData = () => {
      duration = video.duration || 0;
      setReady(true);
    };
    video.addEventListener("loadeddata", onLoadedData);

    // iOS Safari data-saving workaround: silent play-then-pause on mount
    const p = video.play();
    if (p && typeof p.then === "function") {
      p.then(() => video.pause()).catch(() => {});
    } else {
      video.pause();
    }

    const onSeeked = () => {
      isSeeking = false;
      if (pendingTime !== null) {
        const t = pendingTime;
        pendingTime = null;
        isSeeking = true;
        video.currentTime = t;
      }
    };
    video.addEventListener("seeked", onSeeked);

    function seekTo(t) {
      if (isSeeking) {
        pendingTime = t;
        return;
      }
      isSeeking = true;
      video.currentTime = t;
    }

    function engageLock() {
      if (locked || typeof document === "undefined") return;
      locked = true;
      lockedScrollY = window.scrollY;
      const b = document.body.style;
      b.position = "fixed";
      b.top = `-${lockedScrollY}px`;
      b.left = "0";
      b.right = "0";
      b.width = "100%";
      b.height = "100%";
      b.overscrollBehavior = "none";
    }

    function releaseLock() {
      if (!locked || typeof document === "undefined") return;
      locked = false;
      const y = lockedScrollY;
      const b = document.body.style;
      b.position = "";
      b.top = "";
      b.left = "";
      b.right = "";
      b.width = "";
      b.height = "";
      b.overscrollBehavior = "";
      window.scrollTo(0, y);
    }

    engageLock();

    function addDelta(deltaY) {
      if (completed) return;
      // Start par piche scroll kare to Stage 1 par wapas jao
      if (targetProgress <= 0.005 && deltaY < 0 && hasStartedScrolling) {
        onBack?.();
        return;
      }
      // End par aage scroll kare to marketplace unlock karo
      if (targetProgress >= 0.995 && deltaY > 0) {
        completed = true;
        onComplete?.();
        return;
      }
      targetProgress = clamp(targetProgress + deltaY / scrubDistance, 0, 1);
      if (targetProgress > 0.001) hasStartedScrolling = true;
    }

    const onWheel = (e) => {
      addDelta(e.deltaY);
      e.preventDefault();
    };

    const onTouchStart = (e) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
    };

    const onTouchMove = (e) => {
      const y = e.touches[0]?.clientY ?? touchStartY;
      const deltaY = touchStartY - y;
      touchStartY = y;
      addDelta(deltaY);
      e.preventDefault();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    section.addEventListener("touchstart", onTouchStart, { passive: true, capture: true });
    section.addEventListener("touchmove", onTouchMove, { passive: false, capture: true });

    function frame() {
      currentProgress += (targetProgress - currentProgress) * 0.18;

      if (duration > 0) {
        seekTo(currentProgress * duration);
      }

      if (videoRef.current) {
        videoRef.current.style.transform = `scale(${1 + currentProgress * 0.06})`;
      }
      if (titleRef.current) {
        const t = 1 - clamp(currentProgress / 0.35, 0, 1);
        titleRef.current.style.opacity = String(t);
        titleRef.current.style.transform = `translateY(${(1 - t) * -24}px) scale(${0.96 + t * 0.04})`;
        titleRef.current.style.filter = `blur(${(1 - t) * 10}px)`;
      }
      if (hintRef.current) {
        hintRef.current.style.opacity = hasStartedScrolling ? "0" : "1";
      }
      if (taglineRef.current) {
        const t = clamp((currentProgress - 0.82) / 0.18, 0, 1);
        taglineRef.current.style.opacity = String(t);
        taglineRef.current.style.transform = `translateY(${(1 - t) * 20}px) scale(${0.97 + t * 0.03})`;
        taglineRef.current.style.filter = `blur(${(1 - t) * 8}px)`;
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${currentProgress})`;
      }

      rafId = requestAnimationFrame(frame);
    }

    rafId = requestAnimationFrame(frame);

    return () => {
      video.removeEventListener("loadeddata", onLoadedData);
      video.removeEventListener("seeked", onSeeked);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      section.removeEventListener("touchstart", onTouchStart, true);
      section.removeEventListener("touchmove", onTouchMove, true);
      cancelAnimationFrame(rafId);
      releaseLock();
    };
  }, [onBack, onComplete, scrubDistance]);

  return (
    <div ref={sectionRef} className={styles.section}>
      <video
        ref={videoRef}
        src={videoSrc}
        muted
        playsInline
        preload="auto"
        className={styles.video}
        style={{ opacity: ready ? 1 : 0 }}
      />
      <div className={styles.vignette} />

      <button type="button" className={styles.skipBtn} onClick={onSkip}>
        {HERO_COPY.tunnel.skipLabel}
      </button>

      <div ref={titleRef} className={styles.centerLayer}>
        <span className={styles.titleText}>{title}</span>
      </div>

      {tagline && (
        <div ref={taglineRef} className={styles.taglineLayer}>
          <span className={styles.taglineText}>{tagline}</span>
        </div>
      )}

      <div ref={hintRef} className={styles.hint}>
        <span>{scrollHint}</span>
        <svg width="14" height="18" viewBox="0 0 14 18" className={styles.arrow}>
          <path
            d="M7 1 L7 17 M2 12 L7 17 L12 12"
            stroke="currentColor"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div className={styles.progressTrack}>
        <div ref={progressBarRef} className={styles.progressBar} />
      </div>
    </div>
  );
}
