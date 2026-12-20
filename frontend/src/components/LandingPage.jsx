import { Maximize2 } from 'lucide-react';
import { CATALOG_PRODUCTS } from '../data/catalog.js';
import { DepthRunwayStage } from './DepthRunwayStage.jsx';
import { EditorialWipeShowcase } from './EditorialWipeShowcase.jsx';
import { HeadlineMarquee } from './HeadlineMarquee.jsx';
import { LandingFaqSection } from './LandingFaqSection.jsx';
import { ParallaxTextMaskHero } from './ParallaxTextMaskHero.jsx';
import { ResilientImage } from './ResilientImage.jsx';

export function LandingPage({ onEnterShop, onInspectProduct }) {
  const shoeProducts = CATALOG_PRODUCTS.filter((p) => p.category === 'shoes');
  const clothProducts = CATALOG_PRODUCTS.filter((p) => p.category === 'clothes');
  const audioProducts = CATALOG_PRODUCTS.filter((p) => p.category === 'audio');
  const gamingProducts = CATALOG_PRODUCTS.filter((p) => p.category === 'gaming');

  const renderShowcaseRow = (title, categoryKey, products) => (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--monve-border)]">
        <h3 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--monve-text)]">
          {title}
        </h3>
        <button
          type="button"
          onClick={() => onEnterShop(categoryKey)}
          className="inline-flex items-center px-4 py-2 squircle-btn bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs font-medium text-[var(--monve-text)] hover:border-[var(--monve-accent)] transition-colors cursor-pointer self-start sm:self-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
        >
          View in shop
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
              className="relative aspect-[4/3] w-full bg-[var(--monve-media-bg)] squircle-media overflow-hidden block cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--monve-accent)]"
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
      {/* Pinned GSAP ScrollTrigger + Native SVG Text-Mask Hero */}
      <ParallaxTextMaskHero />

      {/* About / House Intro + 3D Depth Runway */}
      <section
        id="about"
        className="bg-[var(--monve-bg)] text-[var(--monve-text)] pt-20 pb-20 lg:pt-28 lg:pb-28 transition-colors duration-200"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 flex flex-col items-center gap-14 lg:gap-16">
          {/* Centered to align on one vertical axis with the full-width runway stage below */}
          <div className="flex flex-col items-center text-center gap-6 max-w-3xl">
            <h1
              className="font-serif-display font-semibold tracking-[-0.025em] leading-[1.01] text-[var(--monve-text)] max-w-[18ch]"
              style={{
                fontSize: 'clamp(2.9rem, 5.8vw, 5.15rem)',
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

      {/* bbf.com/services-inspired Sticky Curtain Wipe Disciplines */}
      <EditorialWipeShowcase onEnterShop={onEnterShop} />

      {/* Product Showcase (Footwear, Apparel, Audio — Display Only) */}
      <section className="bg-[var(--monve-bg)] text-[var(--monve-text)] py-24 lg:py-28">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 space-y-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <h2
              className="font-serif-display font-semibold tracking-tight text-[var(--monve-text)] leading-[1.06] max-w-2xl"
              style={{
                fontSize: 'clamp(2.25rem, 3.6vw, 3.25rem)',
                textWrap: 'balance',
              }}
            >
              Made across footwear, clothing, sound, and gaming.
            </h2>

            <p className="text-[15px] text-[var(--monve-text-muted)] leading-relaxed max-w-[42ch]">
              Preview current releases below. Open the shop to pick a size,
              read specifications, and place an order.
            </p>
          </div>

          {renderShowcaseRow('Footwear', 'shoes', shoeProducts)}
          {renderShowcaseRow('Apparel', 'clothes', clothProducts)}
          {renderShowcaseRow('Audio', 'audio', audioProducts)}
          {renderShowcaseRow('Gaming', 'gaming', gamingProducts)}
        </div>
      </section>

      {/* Bottom Transition CTA into Shop — serene bbf-inspired breathing room */}
      <section className="bg-[var(--monve-surface)] text-[var(--monve-text)] py-28 lg:py-40 border-t border-[var(--monve-border)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 flex flex-col items-center text-center gap-6">
          <h2 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[var(--monve-text)]">
            Visit the full MONVE shop.
          </h2>
          <p className="text-sm sm:text-base text-[var(--monve-text-muted)] max-w-[44ch]">
            Browse all footwear, apparel, audio, and gaming hardware with stock
            availability.
          </p>
          <button
            type="button"
            onClick={() => onEnterShop('all')}
            className="inline-flex items-center px-7 py-3.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-sm font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
          >
            Shop the collection
          </button>
        </div>
      </section>

      <LandingFaqSection />
    </div>
  );
}
