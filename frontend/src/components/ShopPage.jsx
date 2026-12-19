import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  Clock,
  Grid2x2,
  Heart,
  LayoutGrid,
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
import { CompareBar, CompareModal } from './CompareDrawer.jsx';
import { RecentlyViewedStrip } from './RecentlyViewedStrip.jsx';
import { ResilientImage } from './ResilientImage.jsx';

const CATEGORY_HEADINGS = {
  all: 'Shop',
  shoes: 'Footwear',
  clothes: 'Apparel',
  audio: 'Audio',
};

const CATEGORY_TABS = [
  { id: 'all', label: 'All', path: '/shop' },
  { id: 'shoes', label: 'Footwear', path: '/shop/shoes' },
  { id: 'clothes', label: 'Apparel', path: '/shop/clothes' },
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
const DENSITY_STORAGE_KEY = 'monve_shop_density_v1';

function loadInitialDensity() {
  try {
    const saved = window.localStorage.getItem(DENSITY_STORAGE_KEY);
    if (saved === 'compact' || saved === 'large') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'compact';
}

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
  const [searchParams, setSearchParams] = useSearchParams();

  // Initialize filter state cleanly from shareable URL query params
  const [searchInput, setSearchInput] = useState(() => searchParams.get('q') || '');
  const [debouncedQuery, setDebouncedQuery] = useState(() => searchParams.get('q') || '');
  const [searchOpen, setSearchOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState(loadRecentSearches);
  const [selectedSizes, setSelectedSizes] = useState(() => {
    const raw = searchParams.get('size');
    return raw ? raw.split(',').filter(Boolean) : [];
  });
  const [maxPrice, setMaxPrice] = useState(() => {
    const parsed = Number(searchParams.get('max'));
    return Number.isFinite(parsed) && parsed >= 250 && parsed <= PRICE_MAX_CAP
      ? parsed
      : PRICE_MAX_CAP;
  });
  const [inStockOnly, setInStockOnly] = useState(() => searchParams.get('stock') === '1');
  const [sortBy, setSortBy] = useState(() => {
    const raw = searchParams.get('sort');
    return SORT_OPTIONS.some((o) => o.id === raw) ? raw : 'featured';
  });
  const [sortOpen, setSortOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [density, setDensity] = useState(loadInitialDensity);
  const [compareIds, setCompareIds] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [justAddedId, setJustAddedId] = useState(null);

  const searchContainerRef = useRef(null);
  const sortContainerRef = useRef(null);

  // Sync active filters to URL (omitting defaults so /shop stays clean)
  useEffect(() => {
    const next = new URLSearchParams();
    if (debouncedQuery.trim()) next.set('q', debouncedQuery.trim());
    if (selectedSizes.length > 0) next.set('size', selectedSizes.join(','));
    if (maxPrice < PRICE_MAX_CAP) next.set('max', String(maxPrice));
    if (inStockOnly) next.set('stock', '1');
    if (sortBy !== 'featured') next.set('sort', sortBy);
    if (next.toString() !== searchParams.toString()) {
      setSearchParams(next, { replace: true });
    }
  }, [debouncedQuery, selectedSizes, maxPrice, inStockOnly, sortBy, searchParams, setSearchParams]);

  useEffect(() => {
    try {
      window.localStorage.setItem(DENSITY_STORAGE_KEY, density);
    } catch {
      // Ignore restricted storage
    }
  }, [density]);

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
      if (
        sortContainerRef.current &&
        !sortContainerRef.current.contains(event.target)
      ) {
        setSortOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setSearchOpen(false);
        setSortOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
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

  const toggleCompare = (productId) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), productId];
      }
      return [...prev, productId];
    });
  };

  const comparedProducts = useMemo(
    () =>
      compareIds
        .map((id) => products.find((p) => p.id === id))
        .filter(Boolean),
    [compareIds, products]
  );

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

  const activeFilterCount = activeFilterChips.length;
  const pageTitle = CATEGORY_HEADINGS[activeCategory] || 'Shop';

  return (
    <div className="bg-[var(--monve-bg)] text-[var(--monve-text)]">
      {/* Clean Editorial Storefront Header — marquee removed for focused shopping */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 pt-12 pb-8 lg:pt-16 lg:pb-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex items-baseline gap-4">
            <h1
              data-testid="shop-page-heading"
              className="font-serif-display font-semibold tracking-[-0.025em] text-[var(--monve-text)] leading-[1.02]"
              style={{
                fontSize: 'clamp(2.5rem, 4.4vw, 3.85rem)',
                textWrap: 'balance',
              }}
            >
              {pageTitle}
            </h1>
            <span className="text-sm tabular-nums text-[var(--monve-text-muted)]">
              {visibleProducts.length} {visibleProducts.length === 1 ? 'piece' : 'pieces'}
            </span>
          </div>

          <p className="text-sm text-[var(--monve-text-muted)] max-w-[44ch] leading-relaxed">
            Use code <span className="font-medium text-[var(--monve-text)]">MONVE10</span> or{' '}
            <span className="font-medium text-[var(--monve-text)]">WELCOME50</span> in your bag.
          </p>
        </div>
      </section>

      {/* Shopping Floor */}
      <section
        id="shop-grid"
        className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 pb-16 lg:pb-24"
      >
        <div>
          {/* Open Hairline Category Tabs + Search / Sort / Filter Toolbar */}
          <div className="flex flex-col gap-0">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[var(--monve-border)] pb-4 lg:pb-0">
              <nav
                aria-label="Filter shop by category"
                className="flex items-center gap-6 sm:gap-8 overflow-x-auto -mb-px"
              >
                {CATEGORY_TABS.map((tab) => {
                  const isActive = activeCategory === tab.id;
                  const count =
                    tab.id === 'all'
                      ? products.length
                      : products.filter((p) => p.category === tab.id).length;

                  return (
                    <Link
                      key={tab.id}
                      to={tab.path}
                      className={`relative pb-3 lg:pb-4 text-sm whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)] ${
                        isActive
                          ? 'text-[var(--monve-text)] font-medium'
                          : 'text-[var(--monve-text-muted)] hover:text-[var(--monve-text)]'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span className="ml-1.5 text-xs tabular-nums text-[var(--monve-text-subtle)]">
                        {count}
                      </span>
                      {isActive && (
                        <motion.span
                          layoutId="shop-tab-underline"
                          transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                          aria-hidden="true"
                          className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--monve-accent)]"
                        />
                      )}
                    </Link>
                  );
                })}
              </nav>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 lg:pb-3">
                {/* Debounced Search with Suggestions & Recent Queries */}
                <div ref={searchContainerRef} className="relative w-full sm:w-[260px] xl:w-[300px]">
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
                      placeholder="Search footwear, apparel, audio"
                      autoComplete="off"
                      className="w-full h-10 pl-10 pr-8 text-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] squircle-sm text-[var(--monve-text)] placeholder:text-[var(--monve-text-subtle)] focus:outline-none focus:border-[var(--monve-accent)]"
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
                                <span className="text-xs tabular-nums font-medium text-[var(--monve-text)] shrink-0">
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

                {/* Sort & Filter Controls — equal grid on mobile for crisp symmetry */}
                <div className="grid grid-cols-2 sm:flex items-center gap-2.5 shrink-0">
                  <div ref={sortContainerRef} className="relative">
                    <button
                      type="button"
                      id="shop-sort"
                      data-testid="shop-sort-select"
                      aria-haspopup="listbox"
                      aria-expanded={sortOpen}
                      aria-label="Sort products"
                      onClick={() => setSortOpen((prev) => !prev)}
                      className={`w-full h-10 inline-flex items-center justify-between gap-2.5 px-3.5 text-xs font-medium bg-[var(--monve-surface)] border squircle-sm text-[var(--monve-text)] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)] ${
                        sortOpen
                          ? 'border-[var(--monve-accent)]'
                          : 'border-[var(--monve-border)] hover:border-[var(--monve-border-strong)]'
                      }`}
                    >
                      <span>
                        {(SORT_OPTIONS.find((opt) => opt.id === sortBy) || SORT_OPTIONS[0]).label}
                      </span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-[var(--monve-text-muted)] transition-transform duration-200 ${
                          sortOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    <AnimatePresence>
                      {sortOpen && (
                        <motion.ul
                          role="listbox"
                          aria-label="Sort options"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                          className="absolute right-0 top-[calc(100%+6px)] z-30 min-w-[180px] p-1.5 squircle-sm bg-[var(--monve-surface-elevated)] border border-[var(--monve-border-strong)] shadow-xl space-y-0.5"
                        >
                          {SORT_OPTIONS.map((opt) => {
                            const selected = opt.id === sortBy;
                            return (
                              <li key={opt.id} role="option" aria-selected={selected}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSortBy(opt.id);
                                    setSortOpen(false);
                                  }}
                                  className={`w-full px-3 py-2 squircle-sm text-left text-xs transition-colors cursor-pointer ${
                                    selected
                                      ? 'bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] font-medium'
                                      : 'text-[var(--monve-text)] hover:bg-[var(--monve-surface)]'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              </li>
                            );
                          })}
                        </motion.ul>
                      )}
                    </AnimatePresence>
                  </div>

                  <button
                    type="button"
                    data-testid="toggle-filters-btn"
                    onClick={() => setShowFilters((prev) => !prev)}
                    aria-expanded={showFilters}
                    className={`h-10 inline-flex items-center justify-center gap-2 px-4 squircle-sm border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      showFilters || activeFilterCount > 0
                        ? 'bg-[var(--monve-surface)] border-[var(--monve-accent)] text-[var(--monve-text)]'
                        : 'bg-[var(--monve-surface)] border-[var(--monve-border)] text-[var(--monve-text)] hover:border-[var(--monve-border-strong)]'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--monve-accent)]" aria-hidden="true" />
                    <span>
                      Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                    </span>
                  </button>

                  {/* Grid Density Toggle (Desktop/Tablet only) */}
                  <div
                    role="group"
                    aria-label="Grid density"
                    className="hidden sm:inline-flex items-center h-10 p-1 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)]"
                  >
                    <button
                      type="button"
                      data-testid="density-compact-btn"
                      aria-label="Compact grid (up to 5 per row)"
                      aria-pressed={density === 'compact'}
                      title="Compact grid"
                      onClick={() => setDensity('compact')}
                      className={`w-8 h-8 squircle-sm flex items-center justify-center transition-colors cursor-pointer ${
                        density === 'compact'
                          ? 'bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)]'
                          : 'text-[var(--monve-text-muted)] hover:text-[var(--monve-text)]'
                      }`}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      data-testid="density-large-btn"
                      aria-label="Large editorial grid (3 per row)"
                      aria-pressed={density === 'large'}
                      title="Large grid"
                      onClick={() => setDensity('large')}
                      className={`w-8 h-8 squircle-sm flex items-center justify-center transition-colors cursor-pointer ${
                        density === 'large'
                          ? 'bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)]'
                          : 'text-[var(--monve-text-muted)] hover:text-[var(--monve-text)]'
                      }`}
                    >
                      <Grid2x2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Expandable Open Hairline Multi-Facet Filter Bar */}
            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden border-b border-[var(--monve-border)]"
                >
                  <div className="py-6 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                    {/* Size Facets */}
                    {activeCategory !== 'audio' && (
                      <div className="md:col-span-5 space-y-3">
                        <p className="text-xs font-medium text-[var(--monve-text-muted)]">
                          Size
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
                                className={`min-w-[44px] h-9 px-3 squircle-sm text-xs tabular-nums border transition-colors cursor-pointer ${
                                  selected
                                    ? 'bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] border-transparent'
                                    : 'bg-[var(--monve-surface)] text-[var(--monve-text)] border-[var(--monve-border)] hover:border-[var(--monve-border-strong)]'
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
                    <div className={`${activeCategory === 'audio' ? 'md:col-span-7' : 'md:col-span-4'} space-y-3`}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[var(--monve-text-muted)]">
                          Maximum price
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
                      <div className="flex justify-between text-xs tabular-nums text-[var(--monve-text-subtle)]">
                        <span>$250</span>
                        <span>$500</span>
                        <span>${PRICE_MAX_CAP}</span>
                      </div>
                    </div>

                    {/* Availability Toggle */}
                    <div className="md:col-span-3 space-y-3">
                      <p className="text-xs font-medium text-[var(--monve-text-muted)]">
                        Availability
                      </p>
                      <label className="inline-flex items-center gap-2.5 text-sm text-[var(--monve-text)] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={inStockOnly}
                          onChange={(e) => setInStockOnly(e.target.checked)}
                          className="w-4 h-4 accent-[var(--monve-accent)] cursor-pointer"
                        />
                        <span>In stock only</span>
                      </label>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Active Filter Chips (only rendered when filters are active) */}
            {activeFilterChips.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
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
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="text-xs text-[var(--monve-accent)] hover:underline px-2 cursor-pointer"
                  >
                    Clear all
                  </button>
                </div>

                <span className="text-xs tabular-nums text-[var(--monve-text-subtle)]">
                  Showing {visibleProducts.length} of {products.length}
                </span>
              </div>
            )}
          </div>

          {/* Product Grid */}
          {visibleProducts.length === 0 ? (
            <div className="py-20 text-center space-y-4">
              <p className="text-base font-medium text-[var(--monve-text)]">
                No products matched your current filters.
              </p>
              <p className="text-sm text-[var(--monve-text-muted)]">
                Reset filters to browse all footwear, apparel, and audio items.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center px-5 py-2.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div
              data-testid="product-grid"
              data-density={density}
              className={
                density === 'compact'
                  ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 sm:gap-x-5 gap-y-9 sm:gap-y-11 pt-8'
                  : 'grid grid-cols-2 lg:grid-cols-3 gap-x-5 sm:gap-x-7 gap-y-12 sm:gap-y-16 pt-10'
              }
            >
              {visibleProducts.map((product) => {
                const isAdded = justAddedId === product.id;
                const isSaved = wishlistIds.includes(product.id);
                const isCompared = compareIds.includes(product.id);
                const stockTotal = getAvailableStock(product);
                const stockInfo = getStockLabel(stockTotal);
                const hasSizes = Boolean(product.sizes && product.sizes.length > 0);
                const shortSubtitle = (product.subtitle || '')
                  .split(',')[0]
                  .trim()
                  .replace(/\s+/g, ' ');
                const isCompact = density === 'compact';

                return (
                  <article
                    key={product.id}
                    data-testid={`product-card-${product.id}`}
                    className="group flex flex-col gap-2.5"
                  >
                    {/* Compact square (Flipkart/Amazon scannable) or Large portrait 4:5 media */}
                    <div
                      className={`relative ${
                        isCompact ? 'aspect-square' : 'aspect-[4/5]'
                      } w-full bg-[var(--monve-media-bg)] squircle-media overflow-hidden`}
                    >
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
                              ? 'backface-hidden [transform:translateZ(0)] transition-opacity duration-300 ease-out group-hover:opacity-0'
                              : 'monve-hover-zoom'
                          }`}
                        />
                        {product.hoverImage && (
                          <ResilientImage
                            src={product.hoverImage}
                            alt=""
                            loading="lazy"
                            className="absolute inset-0 w-full h-full object-cover monve-cutout-blend backface-hidden [transform:translateZ(0)] opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100"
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
                        className={`absolute top-2.5 right-2.5 w-7 h-7 squircle-sm bg-[var(--monve-bg)]/80 backdrop-blur-sm flex items-center justify-center text-[var(--monve-text)] transition-opacity duration-200 cursor-pointer focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)] ${
                          isSaved
                            ? 'opacity-100'
                            : '[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100'
                        }`}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            isSaved
                              ? 'fill-[var(--monve-accent)] text-[var(--monve-accent)]'
                              : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {stockInfo.tone === 'low' && (
                        <span className="pointer-events-none absolute top-2.5 left-2.5 text-[11px] text-[var(--monve-text)] bg-[var(--monve-bg)]/85 px-2 py-0.5 squircle-sm">
                          {stockInfo.label}
                        </span>
                      )}
                    </div>

                    {/* Text directly on page background — clean, compact, scannable */}
                    <div className="space-y-0.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <h2
                          className={`font-serif-display ${
                            isCompact ? 'text-[17px]' : 'text-[20px]'
                          } leading-snug font-medium text-[var(--monve-text)] min-w-0 truncate`}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product)}
                            className="text-left hover:underline underline-offset-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
                          >
                            {product.name}
                          </button>
                        </h2>
                        <span
                          className={`font-sans font-normal tabular-nums ${
                            isCompact ? 'text-[13px]' : 'text-[15px]'
                          } text-[var(--monve-text)] shrink-0`}
                        >
                          {formatCurrency(product.price)}
                        </span>
                      </div>

                      <p
                        className={`${
                          isCompact ? 'text-xs' : 'text-sm'
                        } text-[var(--monve-text-muted)] leading-snug truncate`}
                      >
                        {shortSubtitle}
                      </p>

                      {/* Quiet actions: primary + discreet Compare toggle */}
                      <div className="pt-1 flex items-center justify-between gap-2">
                        {hasSizes ? (
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product)}
                            className={`${
                              isCompact ? 'text-xs' : 'text-sm'
                            } text-[var(--monve-text)] underline-offset-4 hover:underline transition-opacity duration-200 cursor-pointer [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]`}
                          >
                            Choose size
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(product)}
                            aria-label={`Add ${product.name} to bag`}
                            className={`${
                              isCompact ? 'text-xs' : 'text-sm'
                            } text-[var(--monve-text)] underline-offset-4 hover:underline transition-opacity duration-200 cursor-pointer [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]`}
                          >
                            {isAdded ? 'Added' : 'Add to bag'}
                          </button>
                        )}

                        <button
                          type="button"
                          data-testid={`compare-toggle-${product.id}`}
                          aria-pressed={isCompared}
                          onClick={() => toggleCompare(product.id)}
                          className={`text-xs transition-opacity duration-200 cursor-pointer focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)] ${
                            isCompared
                              ? 'text-[var(--monve-text)] underline underline-offset-4 opacity-100'
                              : 'text-[var(--monve-text-subtle)] hover:text-[var(--monve-text)] [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:opacity-100'
                          }`}
                        >
                          {isCompared ? 'Selected' : 'Compare'}
                        </button>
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

      <CompareBar
        products={comparedProducts}
        onOpenCompare={() => setCompareOpen(true)}
        onRemove={(id) => setCompareIds((prev) => prev.filter((item) => item !== id))}
        onClear={() => setCompareIds([])}
      />

      <CompareModal
        isOpen={compareOpen}
        products={comparedProducts}
        onClose={() => setCompareOpen(false)}
        onRemove={(id) => {
          setCompareIds((prev) => {
            const next = prev.filter((item) => item !== id);
            if (next.length === 0) setCompareOpen(false);
            return next;
          });
        }}
        onSelectProduct={onSelectProduct}
      />
    </div>
  );
}
