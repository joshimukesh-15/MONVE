import { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { ASSETS } from '../data/catalog.js';
import { ResilientImage } from './ResilientImage.jsx';

// Verified clean editorial photography (zero watermarks or legacy/invented engravings)
const CHAPTERS = [
  {
    id: 'footwear',
    category: 'shoes',
    title: 'Footwear',
    body: 'Whole-cut Chelsea boots, plain-toe derbies and low-profile runners shaped on clean lasts with stitched soles and matte Italian leather.',
    facts: [
      { value: '5', label: 'Styles in the current release' },
      { value: 'Italy', label: 'Calfskin and suede crafted in Marche' },
    ],
    cta: 'View footwear',
    image: ASSETS.shoeBoot,
    alt: 'Monve Chelsea Boot in obsidian black full-grain calfskin',
    blend: true,
  },
  {
    id: 'apparel',
    category: 'clothes',
    title: 'Apparel',
    body: 'Double-faced wool overcoats, weather-resistant Japanese gabardine jackets, articulated cargos and dense merino knitwear built for calm layering.',
    facts: [
      { value: '5', label: 'Outerwear, knitwear and trouser styles' },
      { value: '620 gsm', label: 'Double-faced virgin wool overcoat' },
    ],
    cta: 'View apparel',
    image: ASSETS.clothCoat,
    alt: 'Monve Trench Overcoat in deep charcoal virgin wool',
    blend: true,
  },
  {
    id: 'audio',
    category: 'audio',
    title: 'Audio',
    body: 'Open-back planar magnetic headphones engineered around dark machined titanium frames, woven copper mesh and stitched lambskin cushions.',
    facts: [
      { value: '3', label: 'Headphone and desktop audio pieces' },
      { value: 'Titanium', label: 'Machined frame and honeycomb grille' },
    ],
    cta: 'View audio',
    image: '/src/assets/images/layer_planar_driver_1797509290177.jpg',
    alt: 'Close-up of dark machined titanium grille over woven copper planar driver',
    blend: false,
  },
  {
    id: 'gaming',
    category: 'gaming',
    title: 'Gaming',
    body: 'PlayStation 5, Xbox Series X and S, pro controllers and PCIe Gen4 SSD expansion hardware finished in quiet monochrome.',
    facts: [
      { value: '7', label: 'Consoles, controllers and SSD parts' },
      { value: '4K 120 Hz', label: 'Flagship console output support' },
    ],
    cta: 'View gaming',
    image: ASSETS.gamingXboxX,
    alt: 'Xbox Series X matte black vertical tower console on light grey sweep',
    blend: true,
  },
  {
    id: 'house',
    category: 'all',
    title: 'One house',
    body: 'Footwear, clothing, sound and gaming hardware arranged together around quiet silhouettes, honest materials and clear specifications.',
    facts: [
      { value: '20', label: 'Pieces across all four lines' },
      { value: '3 studios', label: 'Tokyo, Copenhagen, San Francisco' },
    ],
    cta: 'Shop the collection',
    image: ASSETS.heroAtelier,
    alt: 'Black leather sneakers, folded charcoal wool coat and titanium headphones on dark slate',
    blend: false,
  },
];

function WipeImageLayer({ chapter, index, total, progress }) {
  // First image stays anchored as the base; each subsequent image wipes upward cleanly
  // right across the seam between row (index - 1) and row (index), locking full-bleed on center.
  const denom = Math.max(1, total - 1);
  const start = Math.max(0, (index - 0.85) / denom);
  const end = Math.min(1, (index - 0.08) / denom);

  const clipPath = useTransform(progress, (v) => {
    if (index === 0) return 'inset(0% 0% 0% 0%)';
    if (v <= start) return 'inset(100% 0% 0% 0%)';
    if (v >= end) return 'inset(0% 0% 0% 0%)';
    const ratio = 1 - (v - start) / (end - start);
    return `inset(${(ratio * 100).toFixed(2)}% 0% 0% 0%)`;
  });

  // Subtle bbf-style inner vertical glide inside the clipped square frame
  const innerY = useTransform(
    progress,
    [Math.max(0, (index - 1) / denom), Math.min(1, (index + 1) / denom)],
    ['4%', '-4%']
  );

  return (
    <motion.div
      data-testid={`wipe-layer-${chapter.id}`}
      style={{
        clipPath,
        zIndex: index + 1,
        willChange: 'clip-path',
      }}
      className="absolute inset-0 bg-[var(--monve-media-bg)] overflow-hidden"
    >
      <motion.div
        style={{ y: innerY, scale: 1.09, willChange: 'transform' }}
        className="w-full h-full"
      >
        <ResilientImage
          src={chapter.image}
          alt={chapter.alt}
          loading={index === 0 ? 'eager' : 'lazy'}
          className={`w-full h-full object-cover ${
            chapter.blend ? 'monve-cutout-blend' : ''
          }`}
        />
      </motion.div>
    </motion.div>
  );
}

function ChapterFacts({ facts }) {
  return (
    <dl className="divide-y divide-[var(--monve-border)] border-t border-b border-[var(--monve-border)] pt-0">
      {facts.map((fact) => (
        <div
          key={fact.label}
          className="py-4 grid grid-cols-12 gap-4 items-baseline"
        >
          <dt className="col-span-5 sm:col-span-4 font-serif-display text-2xl sm:text-3xl font-medium text-[var(--monve-text)] tabular-nums leading-none">
            {fact.value}
          </dt>
          <dd className="col-span-7 sm:col-span-8 text-sm text-[var(--monve-text-muted)] leading-snug">
            {fact.label}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function EditorialWipeShowcase({ onEnterShop }) {
  const containerRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  return (
    <section
      aria-label="MONVE disciplines"
      className="bg-[var(--monve-bg)] text-[var(--monve-text)] border-b border-[var(--monve-border)]"
    >
      {/* Desktop: Sticky Curtain Wipe split (inspired by bbf.com/services) */}
      {!shouldReduceMotion ? (
        <div
          ref={containerRef}
          data-testid="editorial-wipe-showcase"
          className="hidden lg:grid max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 grid-cols-12 gap-16 relative"
        >
          {/* Left: Calm vertically-centered chapter narrative rows */}
          <div className="col-span-6">
            {CHAPTERS.map((chapter) => (
              <article
                key={chapter.id}
                data-testid={`wipe-chapter-${chapter.id}`}
                className="min-h-[78vh] py-20 flex flex-col justify-center gap-7"
              >
                <h2
                  className="font-serif-display font-semibold tracking-[-0.02em] leading-[1.03] text-[var(--monve-text)]"
                  style={{ fontSize: 'clamp(2.5rem, 3.8vw, 3.5rem)' }}
                >
                  {chapter.title}
                </h2>

                <p className="text-base text-[var(--monve-text-muted)] leading-[1.68] max-w-[44ch]">
                  {chapter.body}
                </p>

                <ChapterFacts facts={chapter.facts} />

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => onEnterShop?.(chapter.category)}
                    className="group relative inline-flex items-center text-sm font-medium text-[var(--monve-text)] pb-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)]"
                  >
                    <span>{chapter.cta}</span>
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-px bg-[var(--monve-border-strong)]"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-px bg-[var(--monve-accent)] origin-left scale-x-0 transition-transform duration-300 ease-out group-hover:scale-x-100"
                    />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Right: Single pinned square viewport wiped upward seamlessly on scroll */}
          <div className="col-span-6 relative">
            <div className="sticky top-[96px] h-[calc(100vh-132px)] flex items-center">
              <div className="relative w-full aspect-square max-h-[calc(100vh-144px)] squircle-media overflow-hidden bg-[var(--monve-media-bg)]">
                {CHAPTERS.map((chapter, index) => (
                  <WipeImageLayer
                    key={chapter.id}
                    chapter={chapter}
                    index={index}
                    total={CHAPTERS.length}
                    progress={scrollYProgress}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Mobile (< lg) and Reduced Motion fallback: Clean stacked editorial rows */}
      <div
        className={`${
          shouldReduceMotion ? 'block' : 'lg:hidden'
        } max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 divide-y divide-[var(--monve-border)]`}
      >
        {CHAPTERS.map((chapter) => (
          <article
            key={`${chapter.id}-stack`}
            className={`py-16 md:py-24 grid grid-cols-1 ${
              shouldReduceMotion ? 'lg:grid-cols-12 lg:items-center lg:gap-16' : 'gap-8'
            }`}
          >
            <div
              className={`aspect-square w-full bg-[var(--monve-media-bg)] squircle-media overflow-hidden ${
                shouldReduceMotion ? 'lg:col-span-6 lg:order-2' : ''
              }`}
            >
              <ResilientImage
                src={chapter.image}
                alt={chapter.alt}
                loading="lazy"
                className={`w-full h-full object-cover ${
                  chapter.blend ? 'monve-cutout-blend' : ''
                }`}
              />
            </div>

            <div
              className={`space-y-6 ${
                shouldReduceMotion ? 'lg:col-span-6 lg:order-1' : ''
              }`}
            >
              <h2 className="font-serif-display text-4xl font-semibold tracking-[-0.02em] leading-[1.05] text-[var(--monve-text)]">
                {chapter.title}
              </h2>
              <p className="text-[15px] text-[var(--monve-text-muted)] leading-[1.68] max-w-[46ch]">
                {chapter.body}
              </p>
              <ChapterFacts facts={chapter.facts} />
              <button
                type="button"
                onClick={() => onEnterShop?.(chapter.category)}
                className="text-sm font-medium text-[var(--monve-text)] border-b border-[var(--monve-border-strong)] pb-1 hover:border-[var(--monve-accent)] hover:text-[var(--monve-accent)] transition-colors cursor-pointer"
              >
                {chapter.cta}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
