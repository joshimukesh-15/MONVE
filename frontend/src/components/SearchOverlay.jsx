import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Clock, Search, X } from 'lucide-react';
import { formatCurrency } from '../utils/cart.js';
import {
  POPULAR_SEARCH_TERMS,
  SEARCH_CATEGORIES,
  loadRecentSearches,
  pushRecentSearch,
  saveRecentSearches,
  searchProducts,
} from '../utils/search.js';
import { ResilientImage } from './ResilientImage.jsx';

export function SearchOverlay({ isOpen, onClose, products = [], triggerRef, headerRef }) {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const wasOpenRef = useRef(false);

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState(() => loadRecentSearches());
  const [activeIndex, setActiveIndex] = useState(-1);
  const [topOffset, setTopOffset] = useState(60);

  // Measure the live bottom edge of <header> so the overlay sits flush whether
  // the announcement bar is visible, dismissed, or scrolled past.
  useEffect(() => {
    if (!isOpen) return undefined;
    const syncOffset = () => {
      const bottom = headerRef?.current?.getBoundingClientRect?.().bottom;
      setTopOffset(typeof bottom === 'number' && bottom > 0 ? Math.round(bottom) : 60);
    };
    syncOffset();
    window.addEventListener('resize', syncOffset, { passive: true });
    window.addEventListener('scroll', syncOffset, { passive: true });
    return () => {
      window.removeEventListener('resize', syncOffset);
      window.removeEventListener('scroll', syncOffset);
    };
  }, [isOpen, headerRef]);

  // Sync recent searches from localStorage whenever opened
  useEffect(() => {
    if (isOpen) {
      setRecentSearches(loadRecentSearches());
      setActiveIndex(-1);
      const focusTimer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 30);
      wasOpenRef.current = true;
      return () => window.clearTimeout(focusTimer);
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      setQuery('');
      setDebouncedQuery('');
      setActiveIndex(-1);
      triggerRef?.current?.focus?.();
    }
    return undefined;
  }, [isOpen, triggerRef]);

  // Debounce live filtering slightly for smooth typing on large catalogs
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [query]);

  // Close on Escape and lock background body scroll while open
  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const { matches, total, usedFuzzy } = useMemo(
    () => searchProducts(products, debouncedQuery, 6),
    [products, debouncedQuery]
  );

  const persistTerm = (term) => {
    const next = pushRecentSearch(recentSearches, term, 5);
    setRecentSearches(next);
    saveRecentSearches(next);
  };

  const goToSearchResults = (term) => {
    const clean = String(term || '').trim();
    if (!clean) {
      navigate('/shop');
      onClose();
      return;
    }
    persistTerm(clean);
    navigate(`/shop?q=${encodeURIComponent(clean)}`);
    onClose();
  };

  const goToProduct = (product) => {
    persistTerm(product.name);
    navigate(`/product/${product.id}`);
    onClose();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (activeIndex >= 0 && matches[activeIndex]) {
      goToProduct(matches[activeIndex]);
      return;
    }
    goToSearchResults(query);
  };

  const handleInputKeyDown = (event) => {
    if (!debouncedQuery.trim() || matches.length === 0) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % matches.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? matches.length - 1 : prev - 1));
    }
  };

  const clearRecent = () => {
    setRecentSearches([]);
    saveRecentSearches([]);
  };

  const hasQuery = Boolean(debouncedQuery.trim());

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-x-0 bottom-0 z-[60] flex flex-col"
          style={{ top: `${topOffset}px` }}
          role="dialog"
          aria-modal="true"
          aria-label="Search MONVE catalog"
          data-testid="global-search-overlay"
        >
          {/* Backdrop Scrim */}
          <motion.button
            type="button"
            aria-label="Close search"
            tabIndex={-1}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={onClose}
            className="absolute inset-0 w-full h-full cursor-default"
            style={{ backgroundColor: 'var(--monve-overlay)' }}
          />

          {/* Quiet Open Search Sheet */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full bg-[var(--monve-surface)] border-b border-[var(--monve-border)] text-[var(--monve-text)] overflow-y-auto"
            style={{ maxHeight: `calc(100svh - ${topOffset}px)` }}
          >
            <div className="max-w-[1040px] mx-auto px-4 sm:px-6 md:px-10 py-6 sm:py-8 space-y-6">
              {/* Search Form */}
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-3 border-b border-[var(--monve-border-strong)] focus-within:border-[var(--monve-text)] pb-3 transition-colors"
              >
                <Search
                  className="w-[18px] h-[18px] stroke-[1.6] text-[var(--monve-text-muted)] shrink-0"
                  aria-hidden="true"
                />
                <label htmlFor="monve-global-search" className="sr-only">
                  Search products
                </label>
                <input
                  ref={inputRef}
                  id="monve-global-search"
                  data-testid="global-search-input"
                  type="text"
                  role="searchbox"
                  enterKeyHint="search"
                  value={query}
                  autoComplete="off"
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIndex(-1);
                  }}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Search footwear, apparel, audio, gaming"
                  className="w-full bg-transparent text-base sm:text-lg text-[var(--monve-text)] placeholder:text-[var(--monve-text-subtle)] focus:outline-none focus-visible:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    data-testid="global-search-clear"
                    onClick={() => {
                      setQuery('');
                      setDebouncedQuery('');
                      setActiveIndex(-1);
                      inputRef.current?.focus();
                    }}
                    aria-label="Clear search query"
                    className="p-1.5 text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
                  >
                    <X className="w-4 h-4 stroke-[1.6]" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] px-1.5 py-1 transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
                >
                  Close
                </button>
              </form>

              {/* Empty State: Recent + Suggested + Departments */}
              {!hasQuery && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    {recentSearches.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="text-xs font-medium text-[var(--monve-text-subtle)]">
                            Recent searches
                          </h2>
                          <button
                            type="button"
                            onClick={clearRecent}
                            className="text-xs text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] hover:underline underline-offset-4 cursor-pointer"
                          >
                            Clear
                          </button>
                        </div>
                        <ul className="space-y-1.5">
                          {recentSearches.map((term) => (
                            <li key={term}>
                              <button
                                type="button"
                                onClick={() => setQuery(term)}
                                className="inline-flex items-center gap-2 py-1 text-sm text-[var(--monve-text)] hover:text-[var(--monve-text-muted)] transition-colors cursor-pointer text-left"
                              >
                                <Clock
                                  className="w-3.5 h-3.5 text-[var(--monve-text-subtle)] stroke-[1.6]"
                                  aria-hidden="true"
                                />
                                <span>{term}</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="space-y-3">
                      <h2 className="text-xs font-medium text-[var(--monve-text-subtle)]">
                        Popular searches
                      </h2>
                      <div className="flex flex-wrap gap-x-5 gap-y-2">
                        {POPULAR_SEARCH_TERMS.map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => setQuery(term)}
                            className="text-sm text-[var(--monve-text)] hover:underline underline-offset-4 transition-colors cursor-pointer"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-5 border-t border-[var(--monve-border)] flex flex-wrap items-center gap-x-6 gap-y-2">
                    <span className="text-xs text-[var(--monve-text-subtle)]">
                      Browse departments
                    </span>
                    {SEARCH_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          navigate(cat.path);
                          onClose();
                        }}
                        className="text-sm text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] transition-colors cursor-pointer"
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Live Search Results */}
              {hasQuery && matches.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4 text-xs text-[var(--monve-text-subtle)]">
                    <p>
                      {usedFuzzy
                        ? `Closest matches for "${debouncedQuery.trim()}"`
                        : `${total} ${total === 1 ? 'result' : 'results'}`}
                    </p>
                    <span className="hidden sm:inline">
                      Press Enter to view all in shop
                    </span>
                  </div>

                  <ul
                    role="listbox"
                    aria-label="Matching products"
                    data-testid="global-search-results"
                    className="divide-y divide-[var(--monve-border)]"
                  >
                    {matches.map((product, idx) => {
                      const isHighlighted = idx === activeIndex;
                      return (
                        <li key={product.id} role="option" aria-selected={isHighlighted}>
                          <button
                            type="button"
                            onMouseEnter={() => setActiveIndex(idx)}
                            onClick={() => goToProduct(product)}
                            className={`w-full py-3 px-2 -mx-2 squircle-sm flex items-center gap-4 text-left transition-colors cursor-pointer ${
                              isHighlighted
                                ? 'bg-[var(--monve-bg)]'
                                : 'hover:bg-[var(--monve-bg)]/70'
                            }`}
                          >
                            <div className="w-12 h-14 squircle-sm bg-[var(--monve-media-bg)] overflow-hidden shrink-0">
                              <ResilientImage
                                src={product.image}
                                alt={product.imageAlt || product.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <p className="font-serif-display text-lg font-medium text-[var(--monve-text)] truncate leading-snug">
                                {product.name}
                              </p>
                              <p className="text-xs text-[var(--monve-text-muted)] truncate">
                                {product.subtitle}
                              </p>
                            </div>
                            <span className="text-sm tabular-nums text-[var(--monve-text)] shrink-0">
                              {formatCurrency(product.price)}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="pt-2 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      data-testid="global-search-view-all"
                      onClick={() => goToSearchResults(debouncedQuery)}
                      className="text-sm font-medium text-[var(--monve-text)] underline underline-offset-4 hover:text-[var(--monve-text-muted)] transition-colors cursor-pointer"
                    >
                      View all {total} {total === 1 ? 'result' : 'results'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        setDebouncedQuery('');
                        inputRef.current?.focus();
                      }}
                      className="text-xs text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] transition-colors cursor-pointer"
                    >
                      Clear search
                    </button>
                  </div>
                </div>
              )}

              {/* Zero Results */}
              {hasQuery && matches.length === 0 && (
                <div
                  data-testid="global-search-empty"
                  className="py-6 space-y-4 text-center sm:text-left"
                >
                  <p className="font-serif-display text-2xl text-[var(--monve-text)]">
                    No pieces match "{debouncedQuery.trim()}"
                  </p>
                  <p className="text-sm text-[var(--monve-text-muted)]">
                    Try another term or browse by department.
                  </p>
                  <div className="flex flex-wrap justify-center sm:justify-start gap-x-6 gap-y-2 pt-1">
                    {SEARCH_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          navigate(cat.path);
                          onClose();
                        }}
                        className="text-sm text-[var(--monve-text)] underline underline-offset-4 hover:text-[var(--monve-text-muted)] transition-colors cursor-pointer"
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
