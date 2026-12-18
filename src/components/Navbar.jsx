import { useState } from 'react';
import { ArrowRight, Menu, Moon, ShoppingBag, Sun, X } from 'lucide-react';

export function Navbar({
  theme,
  onToggleTheme,
  activePage,
  activeCategory,
  cartCount,
  onNavigate,
  onOpenCart,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClass = (isActive) =>
    `transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)] ${
      isActive
        ? 'text-[var(--monve-text)] font-semibold'
        : 'text-[var(--monve-text-muted)] hover:text-[var(--monve-text)]'
    }`;

  return (
    <header
      className="sticky top-0 z-50 backdrop-blur-xl border-b border-[var(--monve-border)] transition-colors duration-200"
      style={{ backgroundColor: 'var(--monve-nav-bg)' }}
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 h-[72px] flex items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="inline-flex items-center gap-3 font-display text-[17px] font-bold tracking-[0.24em] text-[var(--monve-text)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)]"
        >
          <span
            aria-hidden="true"
            className="w-6 h-6 squircle-sm border border-[var(--monve-accent)] flex items-center justify-center"
          >
            <span className="w-2 h-2 rounded-full bg-[var(--monve-accent)]" />
          </span>
          <span>MONVE</span>
        </button>

        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-9 text-[13px] font-medium"
        >
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className={navLinkClass(activePage === 'landing')}
          >
            Landing
          </button>
          <button
            type="button"
            onClick={() => onNavigate('shop', 'all')}
            className={navLinkClass(activePage === 'shop' && activeCategory === 'all')}
          >
            Main Shop
          </button>
          <button
            type="button"
            onClick={() => onNavigate('shop', 'shoes')}
            className={navLinkClass(activePage === 'shop' && activeCategory === 'shoes')}
          >
            Shoes
          </button>
          <button
            type="button"
            onClick={() => onNavigate('shop', 'clothes')}
            className={navLinkClass(activePage === 'shop' && activeCategory === 'clothes')}
          >
            Clothes
          </button>
          <button
            type="button"
            onClick={() => onNavigate('shop', 'audio')}
            className={navLinkClass(activePage === 'shop' && activeCategory === 'audio')}
          >
            Audio
          </button>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {/* Dark / Light Mode Squircle Toggle */}
          <button
            type="button"
            data-testid="theme-toggle-btn"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'
            }
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex items-center gap-2 px-3 py-2 squircle-btn bg-[var(--monve-btn-sec-bg)] border border-[var(--monve-border)] text-[var(--monve-text)] text-xs font-medium hover:border-[var(--monve-border-strong)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5 text-[var(--monve-accent)]" aria-hidden="true" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-[var(--monve-accent)]" aria-hidden="true" />
            )}
            <span className="hidden lg:inline">
              {theme === 'dark' ? 'Light' : 'Dark'}
            </span>
          </button>

          {activePage === 'landing' ? (
            <>
              {cartCount > 0 && (
                <button
                  type="button"
                  onClick={onOpenCart}
                  aria-label={`Open shopping bag, ${cartCount} items`}
                  className="inline-flex items-center gap-2 px-3.5 py-2 squircle-btn bg-[var(--monve-btn-sec-bg)] border border-[var(--monve-border)] text-[var(--monve-text)] text-xs font-medium hover:border-[var(--monve-border-strong)] transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span data-testid="nav-bag-count" className="font-mono-tabular">
                    ({cartCount})
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('shop', 'all')}
                className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-[13px] font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
              >
                <span>Open Shop</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open shopping bag, ${cartCount} items`}
              className="inline-flex items-center gap-2.5 px-4 py-2 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-[13px] font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Bag</span>
              <span
                data-testid="nav-bag-count"
                className="font-mono-tabular text-xs font-medium"
              >
                ({cartCount})
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 squircle-sm border border-[var(--monve-border)] text-[var(--monve-text)] hover:border-[var(--monve-border-strong)] transition-colors cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-[var(--monve-border)] bg-[var(--monve-bg)] px-6 py-4 flex flex-col gap-1"
        >
          {[
            ['Landing Showcase', 'landing', 'all'],
            ['Main Shop (All)', 'shop', 'all'],
            ['Shoes', 'shop', 'shoes'],
            ['Clothes', 'shop', 'clothes'],
            ['Audio', 'shop', 'audio'],
          ].map(([label, page, cat]) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigate(page, cat);
              }}
              className="py-2.5 text-left text-sm font-medium text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] transition-colors border-b border-[var(--monve-border)] last:border-b-0 cursor-pointer"
            >
              {label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
