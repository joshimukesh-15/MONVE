import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Clock,
  Heart,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { CATALOG_PRODUCTS } from '../data/catalog.js';
import { formatCurrency } from '../utils/cart.js';
import {
  filterAndSortProducts,
  getAvailableStock,
  getStockLabel,
} from '../utils/commerce.js';
import { HeadlineMarquee } from './HeadlineMarquee.jsx';
import { RecentlyViewedStrip } from './RecentlyViewedStrip.jsx';
import { ResilientImage } from './ResilientImage.jsx';

const CATEGORY_TABS = [
  { id: 'all', label: 'All Products', path: '/shop' },
  { id: 'shoes', label: 'Shoes', path: '/shop/shoes' },
  { id: 'clothes', label: 'Clothes', path: '/shop/clothes' },
  { id: 'audio', label: 'Audio', path: '/shop/audio' },
];

const SORT_OPTIONS = [
  { id: 'featured', label: 'Featured' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
  { id: 'rating-desc', label: 'Top Rated' },
];

const SHOE_SIZES = ['40', '41', '42', '43', '44'];
const APPAREL_SIZES = ['S', 'M', 'L', 'XL'];
const PRICE_MAX_CAP = 800;
const RECENT_SEARCH_KEY = 'monve_recent_searches_v1';

function loadRecentSearches() {
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCH_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
  } catch {
    return [];
  }
}

export function ShopPage({
  products = CATALOG_PRODUCTS,
  activeCategory,
  wishlistIds,
  recentlyViewedProducts,
  onToggleWishlist,
  onSelectProduct,
  onQuickAdd,
}) {
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState(loadRecentSearches);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [maxPrice, setMaxPrice] = useState(PRICE_MAX_CAP);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [showFilters, setShowFilters] = useState(false);
  const [justAddedId, setJustAddedId] = useState(null);

  const searchContainerRef = useRef(null);

  // Debounce search query (200ms) for smooth instant filtering
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        RECENT_SEARCH_KEY,
        JSON.stringify(recentSearches)
      );
    } catch {
      // Ignore restricted storage
    }
  }, [recentSearches]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target)
      ) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const recordSearch = (term) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) =>
      [clean, ...prev.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(
        0,
        5
      )
    );
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    recordSearch(searchInput);
    setDebouncedQuery(searchInput);
    setSearchOpen(false);
  };

  const toggleSize = (size) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const clearAllFilters = () => {
    setSearchInput('');
    setDebouncedQuery('');
    setSelectedSizes([]);
    setMaxPrice(PRICE_MAX_CAP);
    setInStockOnly(false);
    setSortBy('featured');
    if (activeCategory !== 'all') {
      navigate('/shop');
    }
  };

  const visibleProducts = useMemo(
    () =>
      filterAndSortProducts(products, {
        category: activeCategory,
        query: debouncedQuery,
        sizes: selectedSizes,
        maxPrice,
        inStockOnly,
        sortBy,
      }),
    [products, activeCategory, debouncedQuery, selectedSizes, maxPrice, inStockOnly, sortBy]
  );

  const searchSuggestions = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    if (!q) return [];
    return products.filter((product) =>
      `${product.name} ${product.subtitle} ${product.category} ${product.tag || ''}`
        .toLowerCase()
        .includes(q)
    ).slice(0, 5);
  }, [products, searchInput]);

  const activeFilterChips = [];
  if (debouncedQuery.trim()) {
    activeFilterChips.push({
      id: 'query',
      label: `Search: "${debouncedQuery.trim()}"`,
      onRemove: () => {
        setSearchInput('');
        setDebouncedQuery('');
      },
    });
  }
  selectedSizes.forEach((sz) => {
    activeFilterChips.push({
      id: `size-${sz}`,
      label: `Size: ${sz}`,
      onRemove: () => toggleSize(sz),
    });
  });
  if (maxPrice < PRICE_MAX_CAP) {
    activeFilterChips.push({
      id: 'price',
      label: `Under ${formatCurrency(maxPrice)}`,
      onRemove: () => setMaxPrice(PRICE_MAX_CAP),
    });
  }
  if (inStockOnly) {
    activeFilterChips.push({
      id: 'stock',
      label: 'In Stock Only',
      onRemove: () => setInStockOnly(false),
    });
  }

  const handleQuickAdd = (product) => {
    const firstAvailableSize = product.sizes
      ? product.sizes.find((sz) => getAvailableStock(product, sz) > 0) ||
        product.sizes[0]
      : '';
    onQuickAdd(product, 1, firstAvailableSize);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((current) => (current === product.id ? null : current));
    }, 1400);
  };

  const facetSizeOptions =
    activeCategory === 'shoes'
      ? SHOE_SIZES
      : activeCategory === 'clothes'
      ? APPAREL_SIZES
      : [...SHOE_SIZES, ...APPAREL_SIZES];

  return (
    <div>
      {/* Compact Storefront Header */}
      <section className="bg-[var(--monve-surface)] text-[var(--monve-text)] py-14 lg:py-20 transition-colors duration-200">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <h1
              className="font-serif-display font-semibold tracking-tight text-[var(--monve-text)] leading-[1.04]"
              style={{
                fontSize: 'clamp(2.3rem, 4vw, 3.6rem)',
                textWrap: 'balance',
              }}
            >
              Shop the complete MONVE catalog.
            </h1>
          </div>

          <p className="text-sm text-[var(--monve-text-muted)] max-w-[44ch] leading-relaxed">
            Use promo code <span className="font-semibold text-[var(--monve-text)]">MONVE10</span> or{' '}
            <span className="font-semibold text-[var(--monve-text)]">WELCOME50</span> in your bag.
          </p>
        </div>
      </section>

      <HeadlineMarquee variant="compact" />

      {/* Shopping Floor */}
      <section
        id="shop-grid"
        className="bg-[var(--monve-bg)] text-[var(--monve-text)] py-12 lg:py-16 border-b border-[var(--monve-border)] transition-colors duration-200"
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          {/* Category Tabs + Search + Sort Controls */}
          <div className="flex flex-col gap-5 pb-8 border-b border-[var(--monve-border)]">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
              <div
                role="navigation"
                aria-label="Filter shop by category"
                className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[var(--monve-surface)] border border-[var(--monve-border)] squircle-btn self-start"
              >
                {CATEGORY_TABS.map((tab) => {
                  const isActive = activeCategory === tab.id;
                  const count =
                    tab.id === 'all'
                      ? products.length
                      : products.filter((p) => p.category === tab.id)
                          .length;

                  return (
                    <Link
                      key={tab.id}
                      to={tab.path}
                      className={`px-4 py-2 text-xs font-medium squircle-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)] ${
                        isActive
                          ? 'bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)]'
                          : 'text-[var(--monve-text-muted)] hover:text-[var(--monve-text)]'
                      }`}
                    >
                      {tab.label} ({count})
                    </Link>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {/* Debounced Search with Suggestions & Recent Queries */}
                <div ref={searchContainerRef} className="relative min-w-[260px] flex-1 sm:w-[300px]">
                  <form onSubmit={handleSearchSubmit}>
                    <label htmlFor="shop-search" className="sr-only">
                      Search MONVE products
                    </label>
                    <Search
                      className="w-4 h-4 text-[var(--monve-text-subtle)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="shop-search"
                      data-testid="shop-search-input"
                      type="search"
                      value={searchInput}
                      onFocus={() => setSearchOpen(true)}
                      onChange={(e) => {
                        setSearchInput(e.target.value);
                        setSearchOpen(true);
                      }}
                      placeholder="Search sneakers, cargos, audio..."
                      autoComplete="off"
                      className="w-full pl-10 pr-8 py-2.5 text-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] squircle-btn text-[var(--monve-text)] placeholder:text-[var(--monve-text-subtle)] focus:outline-none focus:border-[var(--monve-accent)]"
                    />
                    {searchInput && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchInput('');
                          setDebouncedQuery('');
                        }}
                        aria-label="Clear search"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--monve-text-subtle)] hover:text-[var(--monve-text)] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </form>

                  {/* Search Dropdown */}
                  {searchOpen &&
                    (searchSuggestions.length > 0 ||
                      recentSearches.length > 0) && (
                      <div
                        data-testid="search-suggestions-dropdown"
                        className="absolute left-0 right-0 top-[calc(100%+8px)] z-30 squircle-card bg-[var(--monve-surface-elevated)] border border-[var(--monve-border-strong)] shadow-2xl p-2 space-y-2"
                      >
                        {searchInput.trim() && searchSuggestions.length > 0 && (
                          <div className="space-y-1">
                            <p className="px-3 pt-1.5 text-xs text-[var(--monve-text-subtle)]">
                              Matching products
                            </p>
                            {searchSuggestions.map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                  recordSearch(item.name);
                                  setSearchOpen(false);
                                  navigate(`/product/${item.id}`);
                                }}
                                className="w-full px-3 py-2 squircle-sm hover:bg-[var(--monve-surface)] flex items-center gap-3 text-left cursor-pointer transition-colors"
                              >
                                <div className="w-10 h-10 squircle-sm bg-[var(--monve-media-bg)] overflow-hidden shrink-0">
                                  <ResilientImage
                                    src={item.image}
                                    alt={item.imageAlt}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs font-semibold text-[var(--monve-text)] truncate">
                                    {item.name}
                                  </p>
                                  <p className="text-[11px] text-[var(--monve-text-muted)] capitalize">
                                    {item.category}, {item.tag}
                                  </p>
                                </div>
                                <span className="text-xs font-mono-tabular font-medium text-[var(--monve-text)] shrink-0">
                                  {formatCurrency(item.price)}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}

                        {!searchInput.trim() && recentSearches.length > 0 && (
                          <div className="space-y-1">
                            <div className="px-3 pt-1.5 flex items-center justify-between">
                              <span className="text-xs text-[var(--monve-text-subtle)]">
                                Recent searches
                              </span>
                              <button
                                type="button"
                                onClick={() => setRecentSearches([])}
                                className="text-[10px] text-[var(--monve-accent)] hover:underline cursor-pointer"
                              >
                                Clear
                              </button>
                            </div>
                            {recentSearches.map((term) => (
                              <button
                                key={term}
                                type="button"
                                onClick={() => {
                                  setSearchInput(term);
                                  setDebouncedQuery(term);
                                  setSearchOpen(false);
                                }}
                                className="w-full px-3 py-2 squircle-sm hover:bg-[var(--monve-surface)] flex items-center gap-2.5 text-xs text-[var(--monve-text)] cursor-pointer text-left"
                              >
                                <Clock
                                  className="w-3.5 h-3.5 text-[var(--monve-text-subtle)]"
                                  aria-hidden="true"
                                />
                                <span>{term}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                </div>

                {/* Sort Select */}
                <div className="flex items-center gap-2">
                  <label htmlFor="shop-sort" className="sr-only">
                    Sort products
                  </label>
                  <select
                    id="shop-sort"
                    data-testid="shop-sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-3.5 py-2.5 text-xs font-medium bg-[var(--monve-surface)] border border-[var(--monve-border)] squircle-btn text-[var(--monve-text)] focus:outline-none focus:border-[var(--monve-accent)] cursor-pointer"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        Sort: {opt.label}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    data-testid="toggle-filters-btn"
                    onClick={() => setShowFilters((prev) => !prev)}
                    aria-expanded={showFilters}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 squircle-btn border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      showFilters || activeFilterChips.length > 0
                        ? 'bg-[var(--monve-surface)] border-[var(--monve-accent)] text-[var(--monve-text)]'
                        : 'bg-[var(--monve-surface)] border-[var(--monve-border)] text-[var(--monve-text)] hover:border-[var(--monve-border-strong)]'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--monve-accent)]" aria-hidden="true" />
                    <span>Filters</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Expandable Multi-Facet Filter Bar */}
            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.28, ease: [0, 0.71, 0.2, 1.01] }}
                  className="overflow-hidden"
                >
                  <div className="p-5 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                    {/* Size Facets */}
                    {activeCategory !== 'audio' && (
                      <div className="md:col-span-5 space-y-2.5">
                        <p className="text-xs text-[var(--monve-text-subtle)]">
                          Filter by size
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {facetSizeOptions.map((sz) => {
                            const selected = selectedSizes.includes(sz);
                            return (
                              <button
                                key={sz}
                                type="button"
                                onClick={() => toggleSize(sz)}
                                aria-pressed={selected}
                                className={`min-w-[44px] px-3 py-1.5 squircle-sm text-xs font-mono-tabular border transition-colors cursor-pointer ${
                                  selected
                                    ? 'bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] border-transparent'
                                    : 'bg-[var(--monve-bg)] text-[var(--monve-text)] border-[var(--monve-border)] hover:border-[var(--monve-border-strong)]'
                                }`}
                              >
                                {sz}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Price Ceiling Slider */}
                    <div className={`${activeCategory === 'audio' ? 'md:col-span-7' : 'md:col-span-4'} space-y-2.5`}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[var(--monve-text-subtle)]">
                          Max price
                        </span>
                        <span className="font-semibold tabular-nums text-[var(--monve-text)]">
                          Up to {formatCurrency(maxPrice)}
                        </span>
                      </div>
                      <input
                        type="range"
                        data-testid="price-range-slider"
                        min={250}
                        max={PRICE_MAX_CAP}
                        step={25}
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(Number(e.target.value))}
                        className="w-full accent-[var(--monve-accent)] cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] font-mono-tabular text-[var(--monve-text-subtle)]">
                        <span>$250</span>
                        <span>$500</span>
                        <span>${PRICE_MAX_CAP}</span>
                      </div>
                    </div>

                    {/* Availability Toggle */}
                    <div className="md:col-span-3 space-y-3">
                      <p className="text-xs text-[var(--monve-text-subtle)]">
                        Availability
                      </p>
                      <label className="inline-flex items-center gap-2.5 text-xs font-medium text-[var(--monve-text)] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={inStockOnly}
                          onChange={(e) => setInStockOnly(e.target.checked)}
                          className="w-4 h-4 accent-[var(--monve-accent)] cursor-pointer"
                        />
                        <span>In Stock Only</span>
                      </label>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Active Filter Chips */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {activeFilterChips.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={chip.onRemove}
                    className="inline-flex items-center gap-1.5 px-3 py-1 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border-strong)] text-xs text-[var(--monve-text)] hover:border-[var(--monve-accent)] cursor-pointer"
                  >
                    <span>{chip.label}</span>
                    <X className="w-3 h-3 text-[var(--monve-text-subtle)]" aria-hidden="true" />
                  </button>
                ))}
                {activeFilterChips.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="text-xs font-mono-tabular text-[var(--monve-accent)] hover:underline px-2 cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
              </div>

              <span className="text-xs font-mono-tabular text-[var(--monve-text-subtle)]">
                Showing {visibleProducts.length} of {products.length} products
              </span>
            </div>
          </div>

          {/* Product Grid */}
          {visibleProducts.length === 0 ? (
            <div className="py-20 text-center space-y-4">
              <p className="text-base font-medium text-[var(--monve-text)]">
                No products matched your current filters.
              </p>
              <p className="text-sm text-[var(--monve-text-muted)]">
                Reset filters to browse all shoes, clothes, and audio items.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center px-5 py-2.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div
              data-testid="product-grid"
              className="grid grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-14 pt-10"
            >
              {visibleProducts.map((product) => {
                const isAdded = justAddedId === product.id;
                const isSaved = wishlistIds.includes(product.id);
                const stockTotal = getAvailableStock(product);
                const stockInfo = getStockLabel(stockTotal);
                const hasSizes = Boolean(product.sizes && product.sizes.length > 0);
                const shortSubtitle = (product.subtitle || '')
                  .split('·')[0]
                  .trim()
                  .replace(/\s+/g, ' ');

                return (
                  <article
                    key={product.id}
                    data-testid={`product-card-${product.id}`}
                    className="group flex flex-col gap-3"
                  >
                    {/* Portrait 4:5 media — opens existing modal on click */}
                    <div className="relative aspect-[4/5] w-full bg-[var(--monve-media-bg)] squircle-media overflow-hidden">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        aria-label={`Open ${product.name} details`}
                        className="relative block w-full h-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--monve-accent)]"
                      >
                        <ResilientImage
                          src={product.image}
                          alt={product.imageAlt}
                          loading="lazy"
                          className={`w-full h-full object-cover monve-cutout-blend ${
                            product.hoverImage
                              ? 'transition-opacity duration-300 ease-out group-hover:opacity-0'
                              : 'transition-transform duration-300 ease-out group-hover:scale-[1.02]'
                          }`}
                        />
                        {product.hoverImage && (
                          <ResilientImage
                            src={product.hoverImage}
                            alt=""
                            loading="lazy"
                            className="absolute inset-0 w-full h-full object-cover monve-cutout-blend opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100"
                          />
                        )}
                      </button>

                      {/* Wishlist icon kept discreet inside top-right corner */}
                      <button
                        type="button"
                        data-testid={`wishlist-btn-${product.id}`}
                        onClick={() => onToggleWishlist(product.id)}
                        aria-label={
                          isSaved
                            ? `Remove ${product.name} from wishlist`
                            : `Save ${product.name} to wishlist`
                        }
                        aria-pressed={isSaved}
                        className={`absolute top-3 right-3 w-8 h-8 squircle-sm bg-[var(--monve-bg)]/80 backdrop-blur-sm flex items-center justify-center text-[var(--monve-text)] transition-opacity duration-200 cursor-pointer focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)] ${
                          isSaved
                            ? 'opacity-100'
                            : '[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100'
                        }`}
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            isSaved
                              ? 'fill-[var(--monve-accent)] text-[var(--monve-accent)]'
                              : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {stockInfo.tone === 'low' && (
                        <span className="pointer-events-none absolute top-3 left-3 text-xs text-[var(--monve-text)] bg-[var(--monve-bg)]/80 px-2 py-0.5 squircle-sm">
                          {stockInfo.label}
                        </span>
                      )}
                    </div>

                    {/* Text directly on page background — no border, bg, or padding */}
                    <div className="space-y-1">
                      <div className="flex items-baseline justify-between gap-3">
                        <h2 className="font-serif-display text-[20px] leading-snug font-medium text-[var(--monve-text)] min-w-0 truncate">
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product)}
                            className="text-left hover:underline underline-offset-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
                          >
                            {product.name}
                          </button>
                        </h2>
                        <span className="font-sans font-normal tabular-nums text-[15px] text-[var(--monve-text)] shrink-0">
                          {formatCurrency(product.price)}
                        </span>
                      </div>

                      <p className="text-sm text-[var(--monve-text-muted)] leading-snug truncate">
                        <span>{shortSubtitle}</span>
                        {product.tag && (
                          <span className="text-xs text-[var(--monve-text-subtle)] ml-2">
                            {product.tag}
                          </span>
                        )}
                      </p>

                      {/* Single text action: always visible on touch, fades in on hover/focus on desktop */}
                      <div className="pt-1">
                        {hasSizes ? (
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product)}
                            className="text-sm text-[var(--monve-text)] underline-offset-4 hover:underline transition-opacity duration-200 cursor-pointer [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
                          >
                            Choose size
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(product)}
                            aria-label={`Add ${product.name} to bag`}
                            className="text-sm text-[var(--monve-text)] underline-offset-4 hover:underline transition-opacity duration-200 cursor-pointer [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
                          >
                            {isAdded ? 'Added' : 'Add to bag'}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Recently Viewed Strip */}
          <RecentlyViewedStrip products={recentlyViewedProducts} />
        </div>
      </section>
    </div>
  );
}
