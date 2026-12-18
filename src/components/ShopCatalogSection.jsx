import { useState } from 'react';
import { Check, Plus, Search, X } from 'lucide-react';
import { CATALOG_PRODUCTS } from '../data/catalog.js';
import { filterProducts, formatCurrency } from '../utils/cart.js';
import { ResilientImage } from './ResilientImage.jsx';

const CATEGORY_TABS = [
  { id: 'all', label: 'All Hardware' },
  { id: 'headphones', label: 'Headphones' },
  { id: 'amplification', label: 'Amplification' },
  { id: 'objects', label: 'Studio Objects' },
];

export function ShopCatalogSection({ onSelectProduct, onQuickAdd }) {
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [justAddedId, setJustAddedId] = useState(null);

  const visibleProducts = filterProducts(CATALOG_PRODUCTS, category, query);

  const handleQuickAdd = (product) => {
    onQuickAdd(product);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((current) => (current === product.id ? null : current));
    }, 1400);
  };

  return (
    <section
      id="shop"
      className="bg-[#FFFFFF] text-[#0A0A0A] py-20 lg:py-24 border-b border-black/10 scroll-mt-[72px]"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        {/* Header + Filter & Search Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-black/10">
          <div className="space-y-2.5 max-w-xl">
            <p className="text-[11px] font-mono-tabular uppercase tracking-[0.18em] text-[#000000]">
              MONVE HARDWARE CATALOG
            </p>
            <h2
              className="font-serif-display font-semibold tracking-tight text-[#0A0A0A] leading-[1.06]"
              style={{
                fontSize: 'clamp(2.2rem, 3.4vw, 3.1rem)',
                textWrap: 'balance',
              }}
            >
              Precision audio instruments, ready to order.
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div
              role="group"
              aria-label="Filter hardware by category"
              className="flex flex-wrap items-center gap-1 p-1 bg-[#F5F5F5] border border-black/8 rounded-[10px]"
            >
              {CATEGORY_TABS.map((tab) => {
                const isActive = category === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCategory(tab.id)}
                    aria-pressed={isActive}
                    className={`px-3.5 py-2 text-xs font-medium rounded-[8px] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A0A0A] ${
                      isActive
                        ? 'bg-[#0A0A0A] text-[#FFFFFF]'
                        : 'text-[#4A4A4A] hover:text-[#0A0A0A]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="relative min-w-[230px]">
              <label htmlFor="shop-search" className="sr-only">
                Search hardware
              </label>
              <Search
                className="w-4 h-4 text-[#6E6E6E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="shop-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search hardware..."
                className="w-full pl-10 pr-8 py-2.5 text-sm bg-[#F5F5F5] border border-black/10 rounded-[10px] text-[#0A0A0A] placeholder:text-[#6E6E6E] focus:outline-none focus:border-[#0A0A0A] focus:bg-[#FFFFFF]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6E6E6E] hover:text-[#0A0A0A] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Product Grid or Empty State */}
        {visibleProducts.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <p className="text-base font-medium text-[#0A0A0A]">
              No hardware matched &ldquo;{query}&rdquo;.
            </p>
            <p className="text-sm text-[#6E6E6E]">
              Reset filters to view all available MONVE instruments.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setQuery('');
              }}
              className="inline-flex items-center px-5 py-2.5 rounded-[10px] bg-[#0A0A0A] text-[#FFFFFF] text-xs font-semibold hover:bg-[#262626] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div
            data-testid="product-grid"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pt-10"
          >
            {visibleProducts.map((product) => {
              const isAdded = justAddedId === product.id;

              return (
                <article
                  key={product.id}
                  data-testid={`product-card-${product.id}`}
                  className="group bg-[#F5F5F5] rounded-[18px] border border-black/10 overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    aria-label={`Inspect ${product.name} details`}
                    className="relative aspect-[4/3] w-full bg-[#EAEAEA] overflow-hidden cursor-pointer block text-left"
                  >
                    <ResilientImage
                      src={product.image}
                      alt={product.imageAlt}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </button>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#6E6E6E]">
                        <span className="truncate">{product.subtitle}</span>
                        {product.tag && (
                          <span className="font-mono-tabular font-medium text-[#000000] shrink-0">
                            {product.tag}
                          </span>
                        )}
                      </div>

                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="font-display text-lg font-semibold text-[#0A0A0A]">
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product)}
                            className="hover:underline underline-offset-4 cursor-pointer text-left"
                          >
                            {product.name}
                          </button>
                        </h3>
                        <span className="font-mono-tabular text-base font-semibold text-[#0A0A0A] shrink-0">
                          {formatCurrency(product.price)}
                        </span>
                      </div>

                      <p className="text-[13px] text-[#4A4A4A] leading-relaxed line-clamp-2">
                        {product.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 pt-4 border-t border-black/8">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="flex-1 px-4 py-2.5 rounded-[10px] bg-[#FFFFFF] border border-black/15 text-xs font-semibold text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A0A0A]"
                      >
                        Quick View
                      </button>

                      <button
                        type="button"
                        onClick={() => handleQuickAdd(product)}
                        aria-label={`Add ${product.name} to bag`}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-[10px] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A0A0A] ${
                          isAdded
                            ? 'bg-[#262626] text-[#FFFFFF]'
                            : 'bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#262626]'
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
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
