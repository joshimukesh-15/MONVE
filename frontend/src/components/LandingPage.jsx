import { Maximize2 } from 'lucide-react';
import { CATALOG_PRODUCTS, HOUSE_DIVISIONS } from '../data/catalog.js';
import { DepthRunwayStage } from './DepthRunwayStage.jsx';
import { HeadlineMarquee } from './HeadlineMarquee.jsx';
import { ResilientImage } from './ResilientImage.jsx';

export function LandingPage({ onEnterShop, onInspectProduct }) {
  const shoeProducts = CATALOG_PRODUCTS.filter((p) => p.category === 'shoes');
  const clothProducts = CATALOG_PRODUCTS.filter((p) => p.category === 'clothes');
  const audioProducts = CATALOG_PRODUCTS.filter((p) => p.category === 'audio');

  const renderShowcaseRow = (eyebrow, title, categoryKey, products) => (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--monve-border)]">
        <div className="space-y-2">
          <p className="text-xs text-[var(--monve-accent)]">
            {eyebrow}
          </p>
          <h3 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--monve-text)]">
            {title}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => onEnterShop(categoryKey)}
          className="inline-flex items-center px-4 py-2 squircle-btn bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs font-medium text-[var(--monve-text)] hover:border-[var(--monve-accent)] transition-colors cursor-pointer self-start sm:self-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
        >
          View in main shop
        </button>
      </div>

      {/* Display-only showcase cards — zero prices or buy buttons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {products.map((product) => (
          <article
            key={product.id}
            data-testid={`landing-showcase-${product.id}`}
            className="group flex flex-col gap-4"
          >
            <button
              type="button"
              onClick={() => onInspectProduct?.(product)}
              aria-label={`Expand studio image view for ${product.name}`}
              className="relative aspect-[4/3] w-full bg-[var(--monve-media-bg)] squircle-media overflow-hidden block cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
            >
              <ResilientImage
                src={product.image}
                alt={product.imageAlt}
                loading="lazy"
                className="w-full h-full object-cover monve-cutout-blend"
              />
              <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 squircle-sm bg-[var(--monve-scrim)] text-[var(--monve-scrim-text)] text-xs">
                <Maximize2 className="w-3 h-3" aria-hidden="true" />
                <span>Image view</span>
              </span>
            </button>
            <div className="space-y-1.5">
              <p className="text-xs text-[var(--monve-accent)]">
                {product.tag}
              </p>
              <h4 className="font-display text-lg font-semibold text-[var(--monve-text)]">
                {product.name}
              </h4>
              <p className="text-sm text-[var(--monve-text-muted)] leading-relaxed max-w-[42ch]">
                {product.subtitle}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );

  return (
    <div>
      {/* Hero */}
      <section className="bg-[var(--monve-bg)] text-[var(--monve-text)] pt-20 pb-24 lg:pt-28 lg:pb-28 transition-colors duration-200">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col items-center gap-14">
          {/* Centered to align on one vertical axis with the full-width runway stage below */}
          <div className="flex flex-col items-center text-center gap-6 max-w-3xl">
            <h1
              className="font-serif-display font-semibold tracking-[-0.02em] leading-[1.02] text-[var(--monve-text)]"
              style={{
                fontSize: 'clamp(2.85rem, 5.4vw, 4.75rem)',
                textWrap: 'balance',
              }}
            >
              Shoes, coats and headphones from one house.
            </h1>

            {/* TODO: confirm "made in small runs" is true. */}
            <p className="text-base md:text-[17px] text-[var(--monve-text-muted)] leading-[1.65] max-w-[54ch]">
              Italian calfskin, tailored wool and titanium headphones, made in
              small runs.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-6">
              <button
                type="button"
                onClick={() => onEnterShop('all')}
                className="inline-flex items-center px-7 py-3.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-sm font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
              >
                Shop the collection
              </button>
              <button
                type="button"
                onClick={() => onEnterShop('audio')}
                className="text-sm text-[var(--monve-text)] hover:underline underline-offset-4 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)]"
              >
                Browse headphones
              </button>
            </div>
          </div>

          <DepthRunwayStage
            mode="showcase"
            onEnterShop={onEnterShop}
            onSelectProduct={onInspectProduct}
          />
        </div>
      </section>

      <HeadlineMarquee />

      {/* House Divisions Strip */}
      <section
        aria-label="MONVE Divisions"
        className="bg-[var(--monve-surface)] border-b border-[var(--monve-border)] transition-colors duration-200"
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--monve-border)]">
          {HOUSE_DIVISIONS.map((item) => (
            <div key={item.metric} className="py-6 sm:px-7 first:sm:pl-0 last:sm:pr-0">
              <div className="font-serif-display text-2xl font-semibold text-[var(--monve-text)]">
                {item.metric}
              </div>
              <div className="text-sm text-[var(--monve-text-muted)] mt-1">
                {item.caption}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Product Showcase (Shoes, Clothes, Audio — Display Only) */}
      <section className="bg-[var(--monve-bg)] text-[var(--monve-text)] py-24 lg:py-28 border-b border-[var(--monve-border)] transition-colors duration-200">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 space-y-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs text-[var(--monve-accent)]">
                Current releases
              </p>
              <h2
                className="font-serif-display font-semibold tracking-tight text-[var(--monve-text)] leading-[1.06]"
                style={{
                  fontSize: 'clamp(2.25rem, 3.6vw, 3.25rem)',
                  textWrap: 'balance',
                }}
              >
                Made across footwear, clothing, and sound.
              </h2>
            </div>

            <p className="text-[15px] text-[var(--monve-text-muted)] leading-relaxed max-w-[42ch]">
              Preview current releases below. Open the main shop to pick a size,
              read specifications, and place an order.
            </p>
          </div>

          {renderShowcaseRow('Footwear', 'Shoes', 'shoes', shoeProducts)}
          {renderShowcaseRow('Clothing', 'Clothes', 'clothes', clothProducts)}
          {renderShowcaseRow('Sound', 'Audio instruments', 'audio', audioProducts)}
        </div>
      </section>

      {/* Bottom Transition CTA into Main Shop */}
      <section className="bg-[var(--monve-surface)] text-[var(--monve-text)] py-24 lg:py-28 transition-colors duration-200">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col items-center text-center gap-6">
          <h2 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[var(--monve-text)]">
            Visit the full MONVE shop.
          </h2>
          <p className="text-sm sm:text-base text-[var(--monve-text-muted)] max-w-[44ch]">
            Browse all shoes, clothing, and headphones with sizing and stock
            availability.
          </p>
          <button
            type="button"
            onClick={() => onEnterShop('all')}
            className="inline-flex items-center px-7 py-3.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-sm font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
          >
            Go to main shop
          </button>
        </div>
      </section>
    </div>
  );
}
