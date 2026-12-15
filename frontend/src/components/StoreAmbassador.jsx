import React, { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "./Icon";
import { brandLogoSrc } from "../lib";

/* ── BlueShell Store Ambassador ──────────────────────────────
   Redesigned presenter section: a talking guide GIF, real brand
   logos, and shopper avatars to build trust and energy.
   ────────────────────────────────────────────────────────── */

const SPOTLIGHTS = [
  { emoji: "📱", label: "Top Mobiles", sub: "5G phones from Apple, Samsung & more", to: "/shop?cat=Mobiles", color: "#1447a8" },
  { emoji: "🧸", label: "Mega Toy Sale", sub: "Up to 50% off plush & playsets", to: "/shop?cat=Toys", color: "#c0392b" },
  { emoji: "🏠", label: "Home Appliances", sub: "Kitchen & laundry deals", to: "/shop?cat=Home Appliances", color: "#16855b" },
  { emoji: "👗", label: "Fashion Finds", sub: "Fresh styles for every season", to: "/shop?cat=Women", color: "#7353c6" },
];

const BRANDS = ["Apple", "Samsung", "Nike", "Sony", "Puma", "OnePlus", "Xiaomi", "JBL"];

const SHOPPERS = [
  { src: "/images/team/hariharan.png", alt: "Happy shopper" },
  { src: "/images/team/kaviarasu.png", alt: "Happy shopper" },
  { src: "/images/team/dhanush.png", alt: "Happy shopper" },
  { src: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=96&h=96&fit=crop&crop=face&q=70", alt: "Happy shopper" },
  { src: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=96&h=96&fit=crop&crop=face&q=70", alt: "Happy shopper" },
];

const TRUST_POINTS = [
  { icon: "shield", text: "100% Genuine Products" },
  { icon: "truck", text: "Free Delivery ₹999+" },
  { icon: "return", text: "7-Day Easy Returns" },
  { icon: "headset", text: "Real Support, Every Day" },
];

export default function StoreAmbassador() {
  const [activeIdx, setActiveIdx] = useState(0);
  const active = SPOTLIGHTS[activeIdx];

  return (
    <section className="ambassador-section ambassador-section--redesign" aria-label="BlueShell Store Ambassador">
      <div className="ambassador-presenter">
        <div className="ambassador-stage ambassador-stage--gif">
          <div className="ambassador-backdrop" aria-hidden="true">
            <span className="amb-backdrop-glow" />
            <span className="amb-backdrop-ring amb-backdrop-ring--a" />
            <span className="amb-backdrop-ring amb-backdrop-ring--b" />
          </div>

          <div className="amb-live-pill">
            <span className="amb-live-dot" aria-hidden="true" />
            Live shopping guide
          </div>

          <div className="amb-gif-frame">
            <img
              src="/banners/ambassador-guide.gif"
              alt="BlueShell shopping guide presenting offers"
              className="amb-gif"
              loading="lazy"
              decoding="async"
            />
          </div>

          <div className="amb-floating-brands" aria-label="Popular brands">
            {BRANDS.slice(0, 4).map((brand, i) => {
              const src = brandLogoSrc(brand);
              return (
                <span className={`amb-float-logo amb-float-logo--${i + 1}`} key={brand} title={brand}>
                  {src ? <img src={src} alt={brand} loading="lazy" /> : <span>{brand}</span>}
                </span>
              );
            })}
          </div>

          <div className="amb-logo-badge">
            <img src="/favicon.svg" alt="BlueShell" width={28} height={28} />
            <span>BlueShell</span>
          </div>
        </div>

        <div className="amb-shopper-row">
          <div className="amb-avatars" aria-label="Happy shoppers">
            {SHOPPERS.map((person, i) => (
              <img className="amb-avatar-img" src={person.src} alt={person.alt} key={`${person.src}-${i}`} loading="lazy" />
            ))}
          </div>
          <div className="amb-shopper-copy">
            <b>10k+ happy shoppers</b>
            <span>Trusted for everyday essentials</span>
          </div>
        </div>

        <ul className="amb-trust-list">
          {TRUST_POINTS.map((pt) => (
            <li key={pt.text}>
              <Icon name={pt.icon} size={14} />
              {pt.text}
            </li>
          ))}
        </ul>
      </div>

      <div className="ambassador-content">
        <div className="amb-intro">
          <span className="eyebrow">YOUR BLUESHELL GUIDE</span>
          <h2 className="amb-heading">
            Shop Smart,
            <br />
            <span className="amb-heading-accent">Live Better.</span>
          </h2>
          <p className="amb-subline">
            Your personal shopping guide is here to help you discover genuine products, top brands, and the best deals across fashion, tech, toys and home.
          </p>
        </div>

        <div className="amb-brand-strip" aria-label="Top brands">
          {BRANDS.map((brand) => {
            const src = brandLogoSrc(brand);
            return (
              <span className="amb-brand-pill" key={brand} title={brand}>
                {src ? <img src={src} alt={brand} loading="lazy" /> : brand}
              </span>
            );
          })}
        </div>

        <div className="amb-spotlight-tabs" role="tablist" aria-label="Category spotlights">
          {SPOTLIGHTS.map((sp, i) => (
            <button
              key={sp.label}
              role="tab"
              aria-selected={i === activeIdx}
              className={`amb-tab ${i === activeIdx ? "is-active" : ""}`}
              onClick={() => setActiveIdx(i)}
              style={{ "--tab-color": sp.color }}
            >
              <span className="amb-tab-emoji">{sp.emoji}</span>
              <span>{sp.label}</span>
            </button>
          ))}
        </div>

        <Link className="amb-spotlight-card" to={active.to} key={active.label} style={{ "--card-color": active.color }}>
          <span className="amb-card-emoji">{active.emoji}</span>
          <span className="amb-card-copy">
            <b>{active.label}</b>
            <em>{active.sub}</em>
          </span>
          <span className="amb-card-arrow">
            <Icon name="arrow" size={16} />
          </span>
        </Link>

        <div className="amb-cta-row">
          <Link className="button button-blue" to="/shop">
            Browse All Products <Icon name="arrow" size={16} />
          </Link>
          <Link className="button button-pale" to="/deals">
            Today's Deals
          </Link>
        </div>
      </div>
    </section>
  );
}
