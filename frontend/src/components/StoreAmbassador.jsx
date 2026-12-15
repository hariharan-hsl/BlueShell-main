import React, { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "./Icon";

/* ── BlueShell Store Ambassador ──────────────────────────────
   A virtual AI sales rep / store presenter section that mirrors
   the brand ambassadors shown in the product GIFs. Features:
   • Animated presenter card with store-backdrop decoration
   • Rotating category spotlight cards
   • Key selling-point chips
   • No new dependencies — pure CSS + existing design tokens
   ────────────────────────────────────────────────────────── */

const SPOTLIGHTS = [
  {
    emoji: "📱",
    label: "Top Mobiles",
    sub: "5G phones from Apple, Samsung & more",
    to: "/shop?cat=Mobiles",
    color: "#1447a8",
  },
  {
    emoji: "🧸",
    label: "Mega Toy Sale",
    sub: "Up to 50% off plush & playsets",
    to: "/shop?cat=Toys",
    color: "#c0392b",
  },
  {
    emoji: "🏠",
    label: "Home Appliances",
    sub: "Kitchen & laundry deals",
    to: "/shop?cat=Home Appliances",
    color: "#16855b",
  },
  {
    emoji: "👗",
    label: "Fashion Finds",
    sub: "Fresh styles for every season",
    to: "/shop?cat=Women",
    color: "#7353c6",
  },
];

const TRUST_POINTS = [
  { icon: "shield", text: "100% Genuine Products" },
  { icon: "truck",  text: "Free Delivery ₹999+" },
  { icon: "return", text: "7-Day Easy Returns" },
  { icon: "headset",text: "Real Support, Every Day" },
];

export default function StoreAmbassador() {
  const [activeIdx, setActiveIdx] = useState(0);
  const active = SPOTLIGHTS[activeIdx];

  return (
    <section className="ambassador-section" aria-label="BlueShell Store Ambassador">
      {/* left column — presenter */}
      <div className="ambassador-presenter">
        <div className="ambassador-stage">
          {/* store-backdrop decoration */}
          <div className="ambassador-backdrop" aria-hidden="true">
            <span className="amb-backdrop-glow" />
            <span className="amb-backdrop-shelf amb-shelf-1" />
            <span className="amb-backdrop-shelf amb-shelf-2" />
            {/* floating brand chips */}
            <span className="amb-brand-chip amb-chip-1">POCO</span>
            <span className="amb-brand-chip amb-chip-2">Apple</span>
            <span className="amb-brand-chip amb-chip-3">Samsung</span>
            <span className="amb-brand-chip amb-chip-4">Nothing</span>
          </div>

          {/* presenter avatar */}
          <div className="ambassador-avatar" aria-hidden="true">
            <div className="amb-avatar-body">
              <div className="amb-avatar-head">
                <div className="amb-avatar-face" />
                <div className="amb-avatar-hair" />
              </div>
              <div className="amb-avatar-suit">
                <div className="amb-suit-collar" />
                <div className="amb-suit-badge">BS</div>
              </div>
            </div>
            {/* sparkle dots */}
            <span className="amb-sparkle amb-sparkle-1" aria-hidden="true">✦</span>
            <span className="amb-sparkle amb-sparkle-2" aria-hidden="true">✦</span>
            <span className="amb-sparkle amb-sparkle-3" aria-hidden="true">✦</span>
          </div>

          {/* logo above presenter */}
          <div className="amb-logo-badge">
            <img src="/favicon.svg" alt="BlueShell" width={28} height={28} />
            <span>BlueShell</span>
          </div>
        </div>

        {/* trust points below presenter */}
        <ul className="amb-trust-list">
          {TRUST_POINTS.map(pt => (
            <li key={pt.text}>
              <Icon name={pt.icon} size={14} />
              {pt.text}
            </li>
          ))}
        </ul>
      </div>

      {/* right column — copy + spotlight cards */}
      <div className="ambassador-content">
        <div className="amb-intro">
          <span className="eyebrow">YOUR BLUESHELL GUIDE</span>
          <h2 className="amb-heading">
            Shop Smart,<br />
            <span className="amb-heading-accent">Live Better.</span>
          </h2>
          <p className="amb-subline">
            Explore thousands of genuine products across fashion, tech, toys and home —
            with the best deals, fast delivery and easy returns.
          </p>
        </div>

        {/* spotlight tabs */}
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

        {/* active spotlight card */}
        <Link
          className="amb-spotlight-card"
          to={active.to}
          key={active.label}
          style={{ "--card-color": active.color }}
        >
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
