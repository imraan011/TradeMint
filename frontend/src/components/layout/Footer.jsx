import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { gsap } from "@/lib/gsap";
import "./Footer.scss";

const ITEMS = [
  "Live Market Data",
  "Instant Orders",
  "Portfolio Tracking",
  "Microservices Powered",
  "Secure by Design",
];
const LINKS = ["Privacy Policy", "Terms of Service", "Support"];

export function Footer() {
  const root = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cleanups = [];

    const ctx = gsap.context(() => {
      // Giant text scroll ke saath upar reveal hota hai
      gsap.fromTo(
        ".tm-giant",
        { xPercent: -50, y: "10vh", scale: 0.8, opacity: 0 },
        {
          xPercent: -50,
          y: 0,
          scale: 1,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top 80%",
            end: "bottom bottom",
            scrub: 1,
          },
        },
      );

      // Heading aur buttons staggered reveal
      gsap.fromTo(
        ".tm-reveal",
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.15,
          ease: "power3.out",
          scrollTrigger: {
            trigger: root.current,
            start: "top 40%",
            end: "bottom bottom",
            scrub: 1,
          },
        },
      );

      // Magnetic pill buttons cursor ke paas aane par attract hote hain
      gsap.utils.toArray(".tm-pill").forEach((el) => {
        const move = (e) => {
          const r = el.getBoundingClientRect();
          gsap.to(el, {
            x: (e.clientX - r.left - r.width / 2) * 0.3,
            y: (e.clientY - r.top - r.height / 2) * 0.3,
            duration: 0.4,
          });
        };
        const leave = () =>
          gsap.to(el, {
            x: 0,
            y: 0,
            duration: 1,
            ease: "elastic.out(1, 0.3)",
          });
        el.addEventListener("mousemove", move);
        el.addEventListener("mouseleave", leave);
        cleanups.push(() => {
          el.removeEventListener("mousemove", move);
          el.removeEventListener("mouseleave", leave);
        });
      });
    }, root);

    return () => {
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, []);

  return (
    <div ref={root} className="tm-wrapper">
      <footer className="tm-footer">
        <div className="tm-aurora" />
        <div className="tm-grid" />
        <div className="tm-giant" aria-hidden="true">
          TRADEMINT
        </div>

        <div className="tm-marquee">
          <div className="tm-track">
            {[0, 1].map((copy) => (
              <div className="tm-group" key={copy} aria-hidden={copy === 1}>
                {ITEMS.map((t) => (
                  <span key={t}>
                    {t} <b>✦</b>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="tm-center">
          <h2 className="tm-reveal">Ready to trade?</h2>
          <div className="tm-row tm-reveal">
            <Link to="/register" className="tm-pill tm-big">
              Get Started
            </Link>
            <Link to="/products" className="tm-pill tm-big">
              View Markets
            </Link>
          </div>
          <div className="tm-row tm-reveal">
            {LINKS.map((l) => (
              <a href="#" className="tm-pill" key={l}>
                {l}
              </a>
            ))}
          </div>
        </div>

        <div className="tm-bottom">
          <small>© 2026 TradeMint</small>
          <small>
            Crafted with <i className="tm-heart">❤</i> by Ishtikhar
          </small>
          <button
            type="button"
            className="tm-pill"
            aria-label="Back to top"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            ↑
          </button>
        </div>
      </footer>
    </div>
  );
}
