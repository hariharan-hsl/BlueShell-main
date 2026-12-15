import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useSearchParams } from "react-router-dom";
import Icon from "../components/Icon";
import ProductGrid from "../components/ProductGrid";
import PromoTile from "../components/PromoTile";
import StoreHero from "../components/StoreHero";
import { useStore } from "../store";
import { money, CATEGORY_ART, storeCopy, storeBanner, OFFER_CARDS, brandLogoSrc } from "../lib";

const TITLES = {
  shop: ["Shop all", "Good things for your everyday.", "FIND YOUR NEXT FAVOURITE"],
  deals: ["Offers worth a look", "A little treat for your cart.", "UP TO 60% OFF ENDS TONIGHT"],
  new: ["Just landed", "Fresh finds, first look.", "THE LATEST DROPS"],
  best: ["Customer favourites", "The things everyone loves.", "MOST LOVED THIS MONTH"],
};

/* One chip in the store-page brand rail (logo → letter-badge fallback). */
function BrandFilter({ brand, count, active, onClick }) {
  const src = brandLogoSrc(brand);
  return (
    <button
      className={`brand-filter ${active ? "active" : ""} ${src ? "" : "no-logo"}`}
      onClick={onClick}
      aria-pressed={active}
      title={brand}
      type="button"
    >
      {src && (
        <img
          src={src}
          alt=""
          loading="lazy"
          onError={e => {
            e.currentTarget.style.display = "none";
            e.currentTarget.parentElement?.classList.add("no-logo");
          }}
        />
      )}
      <i className="brand-filter-letter">{brand.charAt(0)}</i>
      <span>{brand}</span>
      <small>{count}</small>
    </button>
  );
}

/* The filter controls themselves. Shared by the desktop sidebar and the
   mobile bottom sheet so the two can never drift apart functionally. */
function FilterPanel({ category, cats, brand, brandList, catProducts, priceMax, products,
                      showBrands, setCategory, setBrand, setPriceMax, clearAll }) {
  return (
    <>
      <div className="filter-title">
        <b><Icon name="filter" size={14} /> Refine your picks</b>
        <button type="button" onClick={clearAll}>Clear all</button>
      </div>
      <div className="filter-block">
        <b><Icon name="grid" size={14} /> Category</b>
        <button
          type="button"
          className={category === "All" ? "selected" : ""}
          aria-pressed={category === "All"}
          onClick={() => setCategory("All")}
        >
          All products <span>{products.length}</span>
        </button>
        {cats.map(c => (
          <button
            key={c}
            type="button"
            className={category === c ? "selected" : ""}
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>
      {showBrands && (
        <div className="filter-block">
          <b><Icon name="tag" size={14} /> Brand</b>
          <button
            type="button"
            className={brand ? "" : "selected"}
            aria-pressed={!brand}
            onClick={() => setBrand("")}
          >
            All brands <span>{catProducts.length}</span>
          </button>
          {brandList.map(b => (
            <button
              key={b.name}
              type="button"
              className={brand === b.name ? "selected" : ""}
              aria-pressed={brand === b.name}
              onClick={() => setBrand(brand === b.name ? "" : b.name)}
            >
              {b.name} <span>{b.count}</span>
            </button>
          ))}
        </div>
      )}
      <div className="filter-block price-filter">
        <b><Icon name="percent" size={14} /> Price range</b>
        <input
          type="range"
          aria-label="Maximum price"
          min="500"
          max="200000"
          step="500"
          value={priceMax}
          onChange={e => setPriceMax(Number(e.target.value))}
        />
        <small>Up to {money(priceMax)}</small>
      </div>
      <Link to="/account#wishlist" className="filter-wish">
        <Icon name="heartOutline" size={16} /> Your wishlist <Icon name="chevron" size={14} />
      </Link>
    </>
  );
}

export default function Shop({ mode = "shop" }) {
  const { products, cats, loading } = useStore();
  const [params, setParams] = useSearchParams();
  const [sort, setSort] = useState("featured");
  const [priceMax, setPriceMax] = useState(200000);
  const [brand, setBrand] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const query = params.get("q") || "";
  const category = params.get("cat") || "All";
  const [title, sub, eyebrow] = TITLES[mode] || TITLES.shop;

  /* A selected category on /shop opens the full "store" treatment:
     banner hero, offer row and brand rail (Flipkart-style). */
  const isStore = mode === "shop" && category !== "All";
  const copy = storeCopy(category);

  const setCategory = nextCat => {
    setBrand("");
    const next = new URLSearchParams(params);
    if (nextCat === "All") next.delete("cat");
    else next.set("cat", nextCat);
    setParams(next, { replace: true });
  };
  const clearQuery = () => {
    const next = new URLSearchParams(params);
    next.delete("q");
    setParams(next, { replace: true });
  };
  const clearAll = () => { setCategory("All"); setBrand(""); setPriceMax(200000); };

  /* Escape closes the mobile filter sheet; restore on unmount. */
  useEffect(() => {
    if (!filtersOpen) return undefined;
    const onKey = e => { if (e.key === "Escape") setFiltersOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [filtersOpen]);

  /* Category-only slice — hero stats and brand counts ignore the
     brand selection so the rail never lies about what's in stock. */
  const catProducts = useMemo(
    () => (category === "All" ? products : products.filter(p => p.category === category)),
    [products, category]
  );

  const brandList = useMemo(() => {
    const map = new Map();
    for (const p of catProducts) {
      const b = p.brand || "BlueShell";
      map.set(b, (map.get(b) || 0) + 1);
    }
    return [...map].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  }, [catProducts]);

  const maxDiscount = useMemo(
    () => catProducts.reduce((m, p) => Math.max(m, Number(p.discount) || 0), 0),
    [catProducts]
  );

  const list = useMemo(() => {
    let result = [...products];
    if (mode === "deals") result = result.filter(p => Number(p.discount) >= 18).sort((a, b) => b.discount - a.discount);
    if (mode === "new") result.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    if (mode === "best") result.sort((a, b) => Number(b.reviews || 0) - Number(a.reviews || 0));
    if (category !== "All") result = result.filter(p => p.category === category);
    if (brand) result = result.filter(p => (p.brand || "BlueShell") === brand);
    if (query.trim())
      result = result.filter(p => `${p.name} ${p.category} ${p.brand || ""}`.toLowerCase().includes(query.toLowerCase()));
    result = result.filter(p => Number(p.price) <= priceMax);
    if (sort === "price-low") result.sort((a, b) => a.price - b.price);
    if (sort === "price-high") result.sort((a, b) => b.price - a.price);
    if (sort === "rating") result.sort((a, b) => b.rating - a.rating);
    if (sort === "newest") result.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    return result;
  }, [products, mode, category, brand, query, sort, priceMax]);

  const activeFilterCount = (category !== "All" ? 1 : 0) + (brand ? 1 : 0) + (priceMax < 200000 ? 1 : 0);
  const panelProps = {
    category, cats, brand, brandList, catProducts, priceMax, products,
    showBrands: isStore && brandList.length > 1,
    setCategory, setBrand, setPriceMax, clearAll,
  };

  /* ── Store hero pieces ── */
  const heroImage = (CATEGORY_ART[category] || CATEGORY_ART.Fashion).replace("w=800", "w=1600");
  const heroChips = loading
    ? []
    : [
        { b: String(catProducts.length), t: " products" },
        ...(brandList.length > 1 ? [{ b: String(brandList.length), t: " brands" }] : []),
        ...(maxDiscount > 0 ? [{ b: `up to ${maxDiscount}%`, t: " off" }] : []),
        ...copy.perks.map(p => ({ t: p })),
      ];
  const offerCards = copy.offers.map(k => OFFER_CARDS[k]).filter(Boolean);

  return (
    <main className="page-wrap listing-page">
      <div className="breadcrumbs">
        <Link to="/">Home</Link><span>/</span>
        {isStore ? (
          <><Link to="/categories">Categories</Link><span>/</span><b>{category}</b></>
        ) : (
          <b>{title}</b>
        )}
      </div>

      {isStore ? (
        <StoreHero
          image={heroImage}
          eyebrow={copy.eyebrow}
          title={category}
          tagline={copy.tagline}
          chips={heroChips}
          primary={{ label: "Shop now", to: "#store-grid" }}
          secondary={{ label: "All categories", to: "/categories" }}
          badge={maxDiscount > 0 ? { icon: "percent", title: `Up to ${maxDiscount}% off`, text: `Across ${category} today` } : null}
        />
      ) : (
        <div className="listing-heading">
          <div>
            <span className="eyebrow">{eyebrow}</span>
            <h1>{title}</h1>
            <p>{sub}</p>
          </div>
          <Link className="button button-pale" to="/categories">
            Browse categories <Icon name="arrow" size={16} />
          </Link>
        </div>
      )}

      {isStore && (
        <>
          {/* ── Banner-image offer row ── */}
          <section className="store-offers" aria-label="Offers">
            <PromoTile tile={storeBanner(category)} />
            {offerCards.map(o => (
              <div className="store-offer-card" key={o.title}>
                <span className="store-offer-ico"><Icon name={o.icon} size={19} /></span>
                <b>{o.title}</b>
                <p>{o.text}</p>
              </div>
            ))}
          </section>

          {/* ── Brand rail (click to filter) ── */}
          {brandList.length > 1 && (
            <div className="store-brands" aria-label="Shop by brand">
              <button
                type="button"
                className={`brand-filter brand-filter--all ${brand ? "" : "active"}`}
                aria-pressed={!brand}
                onClick={() => setBrand("")}
              >
                <Icon name="grid" size={15} />
                <span>All brands</span>
                <small>{catProducts.length}</small>
              </button>
              {brandList.map(b => (
                <BrandFilter
                  key={b.name}
                  brand={b.name}
                  count={b.count}
                  active={brand === b.name}
                  onClick={() => setBrand(brand === b.name ? "" : b.name)}
                />
              ))}
            </div>
          )}
        </>
      )}

      <div className="list-tools" id="store-grid">
        <div className="list-tools-left">
          <b>{loading ? "…" : list.length}</b> lovely things
          {category !== "All" && (
            <button className="active-filter" onClick={() => setCategory("All")}>
              {category} <Icon name="close" size={12} />
            </button>
          )}
          {brand && (
            <button className="active-filter" onClick={() => setBrand("")}>
              {brand} <Icon name="close" size={12} />
            </button>
          )}
          {query && (
            <button className="active-filter active-filter--query" onClick={clearQuery}>
              “{query}” <Icon name="close" size={12} />
            </button>
          )}
        </div>
        <label>
          Sort by
          <select value={sort} onChange={e => setSort(e.target.value)}>
            <option value="featured">Featured</option>
            <option value="newest">Newest</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
            <option value="rating">Top rated</option>
          </select>
        </label>
      </div>

      {/* Mobile: a single touch-friendly button opens the filter sheet. */}
      <div className="mobile-filter-bar">
        <button
          type="button"
          className="mobile-filter-btn"
          onClick={() => setFiltersOpen(true)}
          aria-expanded={filtersOpen}
          aria-controls="filter-sheet"
        >
          <Icon name="filter" size={18} />
          <span>Filters</span>
          {activeFilterCount > 0 && <i className="filter-count">{activeFilterCount}</i>}
        </button>
        <span className="mobile-filter-summary">{loading ? "…" : `${list.length} items`}</span>
      </div>

      <div className="listing-layout">
        <aside className="filters">
          <FilterPanel {...panelProps} />
        </aside>

        <ProductGrid products={list} loading={loading} />
      </div>

      {/* Portal to <body>: .route-stage has a CSS transform, which would
          otherwise become the containing block for position:fixed and push
          the sheet off-screen. */}
      {filtersOpen && createPortal(
        <div
          className="filter-sheet"
          id="filter-sheet"
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
          onClick={e => { if (e.target === e.currentTarget) setFiltersOpen(false); }}
        >
          <div className="filter-sheet-panel">
            <div className="filter-sheet-head">
              <b><Icon name="filter" size={17} /> Filters
                {activeFilterCount > 0 && <i className="filter-count">{activeFilterCount}</i>}
              </b>
              <button
                type="button"
                className="filter-sheet-close"
                aria-label="Close filters"
                onClick={() => setFiltersOpen(false)}
              >
                <Icon name="close" size={20} />
              </button>
            </div>
            <div className="filter-sheet-body">
              <FilterPanel {...panelProps} />
            </div>
            <div className="filter-sheet-foot">
              <button type="button" className="filter-sheet-done" onClick={() => setFiltersOpen(false)}>
                Show {loading ? "results" : `${list.length} results`}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </main>
  );
}
