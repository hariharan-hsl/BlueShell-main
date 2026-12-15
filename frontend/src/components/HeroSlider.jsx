import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "./Icon";
import { useStore } from "../store";
import { HERO_SLIDES, HERO_BANNERS } from "../lib";

const SLIDE_INTERVAL_MS = 3000;

/* Promotional ticker messages shown along the bottom of the hero */
const TICKER_ITEMS = [
  "⚡ BlueShell Days — Up to 60% Off Sitewide",
  "🎁 Free Gift on Orders Over ₹2,499",
  "🛒 Buy 1 Get 1 — 40% Off Selected Toys",
  "🚚 Free Delivery on Orders Over ₹999",
  "✨ New Arrivals Every Week — Shop Fresh Styles",
  "💳 No-Cost EMI on Orders Above ₹4,999",
  "🔄 Easy 7-Day Returns — No Questions Asked",
  "🏷️ Extra 10% Off with Code BLUESHELL10",
];

/* Full-bleed hero carousel: CMS banners first, local banner images (incl. GIFs) next, curated slides as fallback. */
export default function HeroSlider() {
  const { banners } = useStore();
  const localBanners = HERO_BANNERS.map(b => ({ ...b, bare: true, title: b.label || "" }));
  const base = banners.length
    ? banners.map(b => ({ ...b, title: String(b.title || "").replace(/\n/g, " ") }))
    : (localBanners.length ? localBanners : HERO_SLIDES);
  const slides = base;

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touch = useRef(null);
  const count = slides.length;
  const slide = slides[index];

  const go = useCallback(dir => setIndex(i => (i + dir + count) % count), [count]);

  useEffect(() => {
    if (count < 2 || paused) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => go(1), SLIDE_INTERVAL_MS);
    return () => clearTimeout(t);
  }, [index, paused, count, go]);

  const onStart = e => { touch.current = e.touches?.[0]?.clientX ?? null; };
  const onEnd = e => {
    if (touch.current == null) return;
    const dx = (e.changedTouches?.[0]?.clientX ?? touch.current) - touch.current;
    if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
    touch.current = null;
  };

  if (!slide) return null;

  return (
    <section
      className="hero"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onStart}
      onTouchEnd={onEnd}
      aria-roledescription="carousel"
      aria-label="Featured offers"
    >
      <div className="hero-slides" key={`${index}-${slide.image}`}>
        <div
          className="hero-bg"
          style={{ backgroundImage: `url("${slide.image}")` }}
          aria-hidden="true"
        />
        {slide.bare ? (
          <>
            <div className="hero-scrim hero-scrim--bare" aria-hidden="true" />
            <Link className="hero-hit" to={slide.to || "/shop"} aria-label={slide.label || "View offer"} />
          </>
        ) : (
          <>
            <div className="hero-scrim" aria-hidden="true" />
            <div className="hero-content">
              <span className="hero-kicker"><i className="kicker-line" />{slide.subtitle || slide.kicker || "THE EVERYDAY EDIT"}</span>
              <h1>
                {String(slide.title || "Good finds. Great everyday.")
                  .split("\n")
                  .map((line, i) => <span className="hero-line" key={i} style={{ "--line-delay": `${i * 110}ms` }}>{line}</span>)}
              </h1>
              <p>{slide.description || "The little upgrades that make everyday living feel a little more special."}</p>
              <div className="hero-cta">
                <Link className="button button-amber" to={slide.buttonUrl || "/shop"}>
                  {slide.buttonText || "Explore the collection"} <Icon name="arrow" size={17} />
                </Link>
                <Link className="button button-ghost" to="/new-arrivals">
                  New arrivals
                </Link>
              </div>
              <div className="hero-badges">
                <span><Icon name="truck" size={15} /> Free delivery over ₹999</span>
                <span><Icon name="return" size={15} /> Easy 7-day returns</span>
                <span><Icon name="shield" size={15} /> Secure checkout</span>
              </div>
            </div>
          </>
        )}
      </div>

      {count > 1 && (
        <>
          <button className="hero-arrow hero-arrow--left" onClick={() => go(-1)} aria-label="Previous slide">
            <Icon name="chevron-left" size={18} />
          </button>
          <button className="hero-arrow hero-arrow--right" onClick={() => go(1)} aria-label="Next slide">
            <Icon name="chevron" size={18} />
          </button>
          <div className="hero-dots" role="tablist" aria-label="Choose slide">
            {slides.map((s, i) => (
              <button
                key={i}
                role="tab"
                aria-selected={i === index}
                aria-label={`Slide ${i + 1} · ${s.label || s.title || "Offer"}`}
                className={i === index ? "is-active" : ""}
                onClick={() => setIndex(i)}
              >
                <span className="hero-progress" />
              </button>
            ))}
          </div>
          <div className="hero-counter">
            {String(index + 1).padStart(2, "0")} <i>/</i> {String(count).padStart(2, "0")}
          </div>
        </>
      )}

      {/* ── Promotional ticker strip ── */}
      <div className="hero-ticker" aria-label="Promotions">
        <div className="hero-ticker-track" aria-hidden="true">
          {[0, 1].map(copy => (
            <div className="hero-ticker-group" key={copy}>
              {TICKER_ITEMS.map((item, i) => (
                <span className="hero-ticker-item" key={`${copy}-${i}`}>
                  {item}
                  <span className="hero-ticker-dot" aria-hidden="true" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
