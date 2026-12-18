import { motion } from 'motion/react';
import { ArrowRight, Maximize2 } from 'lucide-react';
import { CATALOG_PRODUCTS, HOUSE_DIVISIONS } from '../data/catalog.js';
import { DepthRunwayStage } from './DepthRunwayStage.jsx';
import { ResilientImage } from './ResilientImage.jsx';

export function LandingPage({ onEnterShop, onInspectProduct }) {
  const shoeProducts = CATALOG_PRODUCTS.filter((p) => p.category === 'shoes');
  const clothProducts = CATALOG_PRODUCTS.filter((p) => p.category === 'clothes');
  const audioProducts = CATALOG_PRODUCTS.filter((p) => p.category === 'audio');

  const renderShowcaseRow = (eyebrow, title, categoryKey, products) => (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--monve-border)]">
        <div className="space-y-2">
          <p className="text-[11px] font-mono-tabular uppercase tracking-[0.18em] text-[var(--monve-accent)]">
            {eyebrow}
          </p>
          <h3 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--monve-text)]">
            {title}
          </h3>
        </div>
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onEnterShop(categoryKey)}
          className="inline-flex items-center gap-2 px-4 py-2 squircle-btn bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs font-semibold text-[var(--monve-text)] hover:border-[var(--monve-accent)] transition-colors cursor-pointer self-start sm:self-auto"
        >
          <span>View in Main Shop</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </motion.button>
      </div>

      {/* Display-only Squircle Showcase Cards — Zero prices or buy buttons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {products.map((product, index) => (
          <motion.article
            key={product.id}
            data-testid={`landing-showcase-${product.id}`}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            whileHover={{
              y: -5,
              transition: { type: 'spring', stiffness: 300, damping: 24 },
            }}
            transition={{
              duration: 0.5,
              delay: Math.min(index * 0.06, 0.24),
              ease: [0, 0.71, 0.2, 1.01],
            }}
            className="group bg-[var(--monve-surface)] squircle-card border border-[var(--monve-border)] p-3 flex flex-col hover:border-[var(--monve-border-strong)] transition-colors"
          >
            <button
              type="button"
              onClick={() => onInspectProduct?.(product)}
              aria-label={`Expand studio image view for ${product.name}`}
              className="relative aspect-[4/3] w-full bg-[var(--monve-media-bg)] squircle-media overflow-hidden block cursor-pointer text-left"
            >
              <motion.div
                whileHover={{ scale: 1.055 }}
                transition={{ duration: 0.3, ease: [0, 0.71, 0.2, 1.01] }}
                className="w-full h-full"
              >
                <ResilientImage
                  src={product.image}
                  alt={product.imageAlt}
                  loading="lazy"
                  className="w-full h-full object-cover monve-cutout-blend"
                />
              </motion.div>
              <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 squircle-sm bg-[#000000]/80 text-[#FFFFFF] text-[10px] font-mono-tabular uppercase tracking-[0.12em]">
                <Maximize2 className="w-3 h-3" aria-hidden="true" />
                <span>Image View</span>
              </span>
            </button>
            <div className="px-3 pt-5 pb-3 space-y-2">
              <p className="text-[11px] font-mono-tabular uppercase tracking-[0.14em] text-[var(--monve-accent)]">
                {product.tag}
              </p>
              <h4 className="font-display text-lg font-semibold text-[var(--monve-text)]">
                {product.name}
              </h4>
              <p className="text-[13px] text-[var(--monve-text-muted)] leading-relaxed">
                {product.subtitle}
              </p>
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  );

  return (
    <div>
      {/* Hero Editorial */}
      <section className="bg-[var(--monve-bg)] text-[var(--monve-text)] pt-14 pb-16 lg:pt-20 lg:pb-20 transition-colors duration-200">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col items-center gap-12">
          <div className="flex flex-col items-center text-center gap-6 max-w-4xl">
            <p className="text-[11px] font-mono-tabular uppercase tracking-[0.2em] text-[var(--monve-accent)]">
              MONVE ATELIER &nbsp;·&nbsp; SHOES &nbsp;·&nbsp; CLOTHES &nbsp;·&nbsp; ACOUSTICS
            </p>

            <h1
              className="font-serif-display font-semibold tracking-[-0.025em] leading-[0.96]"
              style={{
                fontSize: 'clamp(2.85rem, 5.6vw, 5rem)',
                textWrap: 'balance',
              }}
            >
              <span className="text-[var(--monve-text-muted)]">
                Form, sculpted in
              </span>
              <br />
              <span className="italic font-medium text-[var(--monve-text)]">
                silence &amp; silhouette.
              </span>
            </h1>

            <p className="text-base md:text-[17px] text-[var(--monve-text-muted)] leading-[1.65] max-w-[54ch]">
              An architectural house creating Italian calfskin footwear, tailored
              wool and technical apparel, and Grade-5 titanium planar acoustics.
            </p>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => onEnterShop('all')}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-[13px] font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
              >
                <span>Enter Main Shop</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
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

      {/* House Divisions Strip */}
      <section
        aria-label="MONVE Divisions"
        className="bg-[var(--monve-surface)] border-y border-[var(--monve-border)] transition-colors duration-200"
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--monve-border)]">
          {HOUSE_DIVISIONS.map((item) => (
            <div key={item.metric} className="py-6 sm:px-7 first:sm:pl-0 last:sm:pr-0">
              <div className="font-mono-tabular text-[22px] md:text-[24px] font-medium tracking-tight text-[var(--monve-text)]">
                {item.metric}
              </div>
              <div className="text-[13px] text-[var(--monve-text-muted)] mt-1">
                {item.caption}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Product Showcase (Shoes, Clothes, Audio — Display Only) */}
      <section className="bg-[var(--monve-bg)] text-[var(--monve-text)] py-20 lg:py-24 border-b border-[var(--monve-border)] transition-colors duration-200">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 space-y-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-[11px] font-mono-tabular uppercase tracking-[0.18em] text-[var(--monve-accent)]">
                THE ARCHIVE &amp; OBJECTS
              </p>
              <h2
                className="font-serif-display font-semibold tracking-tight text-[var(--monve-text)] leading-[1.04]"
                style={{
                  fontSize: 'clamp(2.25rem, 3.6vw, 3.25rem)',
                  textWrap: 'balance',
                }}
              >
                Designed across footwear, apparel, and sound.
              </h2>
            </div>

            <p className="text-[15px] text-[var(--monve-text-muted)] leading-relaxed max-w-[42ch]">
              Preview the current MONVE releases below. Visit the Main Shop to
              select sizes, compare specifications, and place an order.
            </p>
          </div>

          {renderShowcaseRow('01 / FOOTWEAR', 'Shoes', 'shoes', shoeProducts)}
          {renderShowcaseRow('02 / APPAREL', 'Clothes', 'clothes', clothProducts)}
          {renderShowcaseRow('03 / ACOUSTICS', 'Audio Instruments', 'audio', audioProducts)}
        </div>
      </section>

      {/* Bottom Transition CTA into Main Shop */}
      <section className="bg-[var(--monve-surface)] text-[var(--monve-text)] py-20 transition-colors duration-200">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col items-center text-center gap-6">
          <p className="text-[11px] font-mono-tabular uppercase tracking-[0.2em] text-[var(--monve-accent)]">
            READY TO ACQUIRE
          </p>
          <h2 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[var(--monve-text)]">
            Explore the full MONVE Shop.
          </h2>
          <button
            type="button"
            onClick={() => onEnterShop('all')}
            className="inline-flex items-center gap-2.5 px-7 py-3.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-[13px] font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer"
          >
            <span>Go to Main Shop</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
