import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="bg-[var(--monve-bg)] text-[var(--monve-text)] border-t border-[var(--monve-border)] transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div className="space-y-1.5">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 font-display text-base font-bold tracking-[0.24em] text-[var(--monve-text)]"
          >
            <span
              aria-hidden="true"
              className="w-5 h-5 squircle-sm border border-[var(--monve-accent)] flex items-center justify-center"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--monve-accent)]" />
            </span>
            <span>MONVE</span>
          </Link>
          <p className="text-xs text-[var(--monve-text-subtle)]">
            Footwear · Tailored Apparel · Studio Acoustics · Tokyo · Copenhagen · San Francisco
          </p>
        </div>

        <nav
          aria-label="Footer Navigation"
          className="flex flex-wrap gap-5 text-xs text-[var(--monve-text-subtle)] whitespace-nowrap"
        >
          <Link to="/" className="hover:text-[var(--monve-text)] transition-colors">
            Landing
          </Link>
          <Link to="/shop" className="hover:text-[var(--monve-text)] transition-colors">
            Main Shop
          </Link>
          <Link to="/shop/shoes" className="hover:text-[var(--monve-text)] transition-colors">
            Shoes
          </Link>
          <Link to="/shop/clothes" className="hover:text-[var(--monve-text)] transition-colors">
            Clothes
          </Link>
          <Link to="/shop/audio" className="hover:text-[var(--monve-text)] transition-colors">
            Audio
          </Link>
          <Link to="/wishlist" className="hover:text-[var(--monve-text)] transition-colors">
            Wishlist
          </Link>
          <Link to="/orders" className="hover:text-[var(--monve-text)] transition-colors">
            Orders
          </Link>
          <Link to="/account" className="hover:text-[var(--monve-text)] transition-colors">
            Account
          </Link>
          <Link to="/admin" className="hover:text-[var(--monve-text)] transition-colors">
            Admin Ops
          </Link>
        </nav>

        <p className="text-xs font-mono-tabular text-[var(--monve-text-subtle)]">
          © 2026 MONVE House
        </p>
      </div>
    </footer>
  );
}
