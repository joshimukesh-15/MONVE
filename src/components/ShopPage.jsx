import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Maximize2, Plus, Search, X } from 'lucide-react';
import { CATALOG_PRODUCTS } from '../data/catalog.js';
import { filterProducts, formatCurrency } from '../utils/cart.js';
import { ResilientImage } from './ResilientImage.jsx';

const CATEGORY_TABS = [
  { id: 'all', label: 'All Products' },
  { id: 'shoes', label: 'Shoes' },
  { id: 'clothes', label: 'Clothes' },
  { id: 'audio', label: 'Audio' },
];

export function ShopPage({
  activeCategory,
  onSelectCategory,
  onSelectProduct,
  onQuickAdd,
}) {
  const [query, setQuery] = useState('');
  const [justAddedId, setJustAddedId] = useState(null);

  const visibleProducts = filterProducts(CATALOG_PRODUCTS, activeCategory, query);

  const handleQuickAdd = (product) => {
    const defaultSize = product.sizes ? product.sizes[1] ?? product.sizes[0] : '';
    onQuickAdd(product, 1, defaultSize);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((current) => (current === product.id ? null : current));
    }, 1400);
  };

  return (
    <div>
      {/* Compact Storefront Header */}
      <section className="bg-[var(--monve-surface)] text-[var(--monve-text)] py-12 lg:py-16 border-b border-[var(--monve-border)] transition-colors duration-200">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-[11px] font-mono-tabular uppercase tracking-[0.2em] text-[var(--monve-accent)]">
              MONVE MAIN SHOP &nbsp;·&nbsp; SHOES &nbsp;·&nbsp; CLOTHES &nbsp;·&nbsp; AUDIO
            </p>
            <h1
              className="font-serif-display font-semibold tracking-tight text-[var(--monve-text)] leading-[1.02]"
              style={{
                fontSize: 'clamp(2.4rem, 4.2vw, 3.75rem)',
                textWrap: 'balance',
              }}
            >
              Shop the complete MONVE catalog.
            </h1>
          </div>

          <p className="text-sm text-[var(--monve-text-muted)] max-w-[40ch]">
            Complimentary insured express courier on all orders over $300.
            Select any item to choose sizing or add directly to your bag.
          </p>
        </div>
      </section>

      {/* Shopping Floor */}
      <section
        id="shop-grid"
        className="bg-[var(--monve-bg)] text-[var(--monve-text)] py-16 lg:py-20 border-b border-[var(--monve-border)] transition-colors duration-200"
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          {/* Category Filters & Search */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-10 border-b border-[var(--monve-border)]">
            <div
              role="group"
              aria-label="Filter shop by category"
              className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[var(--monve-surface)] border border-[var(--monve-border)] squircle-btn"
            >
              {CATEGORY_TABS.map((tab) => {
                const isActive = activeCategory === tab.id;
                const count =
                  tab.id === 'all'
                    ? CATALOG_PRODUCTS.length
                    : CATALOG_PRODUCTS.filter((p) => p.category === tab.id).length;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onSelectCategory(tab.id)}
                    aria-pressed={isActive}
                    className={`px-4 py-2 text-xs font-medium squircle-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)] ${
                      isActive
                        ? 'bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)]'
                        : 'text-[var(--monve-text-muted)] hover:text-[var(--monve-text)]'
                    }`}
                  >
                    {tab.label} ({count})
                  </button>
                );
              })}
            </div>

            <div className="relative min-w-[250px]">
              <label htmlFor="shop-search" className="sr-only">
                Search MONVE products
              </label>
              <Search
                className="w-4 h-4 text-[var(--monve-text-subtle)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="shop-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search shoes, clothes, audio..."
                className="w-full pl-10 pr-8 py-2.5 text-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] squircle-btn text-[var(--monve-text)] placeholder:text-[var(--monve-text-subtle)] focus:outline-none focus:border-[var(--monve-accent)]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--monve-text-subtle)] hover:text-[var(--monve-text)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Product Grid */}
          {visibleProducts.length === 0 ? (
            <div className="py-20 text-center space-y-4">
              <p className="text-base font-medium text-[var(--monve-text)]">
                No products matched &ldquo;{query}&rdquo;.
              </p>
              <p className="text-sm text-[var(--monve-text-muted)]">
                Reset filters to view all shoes, clothes, and audio items.
              </p>
              <button
                type="button"
                onClick={() => {
                  onSelectCategory('all');
                  setQuery('');
                }}
                className="inline-flex items-center px-5 py-2.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <motion.div
              layout
              data-testid="product-grid"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pt-10"
            >
              <AnimatePresence mode="popLayout">
                {visibleProducts.map((product, index) => {
                  const isAdded = justAddedId === product.id;

                  return (
                    <motion.article
                      layout
                      key={product.id}
                      data-testid={`product-card-${product.id}`}
                      initial={{ opacity: 0, y: 18, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      whileHover={{
                        y: -4,
                        transition: {
                          type: 'spring',
                          stiffness: 300,
                          damping: 25,
                        },
                      }}
                      transition={{
                        duration: 0.45,
                        delay: Math.min(index * 0.04, 0.24),
                        ease: [0, 0.71, 0.2, 1.01],
                      }}
                      className="group bg-[var(--monve-surface)] squircle-card border border-[var(--monve-border)] p-3 flex flex-col hover:border-[var(--monve-border-strong)] transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        aria-label={`Inspect ${product.name}`}
                        className="relative aspect-[4/3] w-full bg-[var(--monve-media-bg)] squircle-media overflow-hidden cursor-pointer block text-left"
                      >
                        <motion.div
                          whileHover={{ scale: 1.055 }}
                          transition={{
                            duration: 0.28,
                            ease: [0, 0.71, 0.2, 1.01],
                          }}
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

                    <div className="px-3 pt-5 pb-3 flex-1 flex flex-col justify-between gap-5">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 text-xs text-[var(--monve-text-subtle)]">
                          <span className="truncate">{product.subtitle}</span>
                          {product.tag && (
                            <span className="font-mono-tabular font-medium text-[var(--monve-accent)] shrink-0">
                              {product.tag}
                            </span>
                          )}
                        </div>

                        <div className="flex items-baseline justify-between gap-4">
                          <h2 className="font-display text-lg font-semibold text-[var(--monve-text)]">
                            <button
                              type="button"
                              onClick={() => onSelectProduct(product)}
                              className="hover:underline underline-offset-4 cursor-pointer text-left"
                            >
                              {product.name}
                            </button>
                          </h2>
                          <span className="font-mono-tabular text-base font-semibold text-[var(--monve-text)] shrink-0">
                            {formatCurrency(product.price)}
                          </span>
                        </div>

                        <p className="text-[13px] text-[var(--monve-text-muted)] leading-relaxed line-clamp-2">
                          {product.description}
                        </p>

                        {product.sizes && (
                          <p className="text-[11px] font-mono-tabular text-[var(--monve-text-subtle)]">
                            Sizes: {product.sizes.join(' · ')}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-3 pt-4 border-t border-[var(--monve-border)]">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="flex-1 px-4 py-2.5 squircle-btn bg-[var(--monve-btn-sec-bg)] border border-[var(--monve-border)] text-xs font-semibold text-[var(--monve-btn-sec-text)] hover:border-[var(--monve-border-strong)] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
                        >
                          {product.sizes ? 'Select Size' : 'Quick View'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleQuickAdd(product)}
                          aria-label={`Add ${product.name} to bag`}
                          className={`flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 squircle-btn text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)] ${
                            isAdded
                              ? 'bg-[var(--monve-text)] text-[var(--monve-bg)]'
                              : 'bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] hover:bg-[var(--monve-btn-hover)]'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Added</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Add to Bag</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </motion.article>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </section>
    </div>
  );
}
