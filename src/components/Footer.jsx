import { ArrowUp } from 'lucide-react';

export function Footer({ onNavigate }) {
  const linkClass =
    'text-sm text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] transition-colors text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)]';

  const handleNav = (page, category) => {
    if (onNavigate) {
      onNavigate(page, category);
    }
  };

  return (
    <footer className="bg-[var(--monve-bg)] text-[var(--monve-text)] border-t border-[var(--monve-border)] transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-16 md:py-24 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Brand Summary */}
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-3">
              {/* TODO: replace placeholder mark with <LiquidGlassLogo size={34} /> when LiquidGlassLogo.jsx is added */}
              <span
                aria-hidden="true"
                className="w-[34px] h-[34px] squircle-sm border border-[var(--monve-border-strong)] bg-[var(--monve-surface)] flex items-center justify-center font-serif-display text-lg font-semibold text-[var(--monve-text)]"
              >
                M
              </span>
              <span className="font-display text-base font-semibold tracking-[0.22em] text-[var(--monve-text)]">
                MONVE
              </span>
            </div>

            <p className="text-sm text-[var(--monve-text-muted)] leading-relaxed max-w-[36ch]">
              Shoes, clothing and headphones.
            </p>
            <p className="text-xs text-[var(--monve-text-subtle)]">
              Tokyo, Copenhagen, San Francisco
            </p>
          </div>

          {/* Three Sentence-Case Link Columns */}
          <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 gap-10">
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-[var(--monve-text)]">
                Shop
              </h2>
              <ul className="space-y-2.5">
                <li>
                  <button
                    type="button"
                    onClick={() => handleNav('shop', 'all')}
                    className={linkClass}
                  >
                    Main shop
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNav('shop', 'shoes')}
                    className={linkClass}
                  >
                    Shoes
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNav('shop', 'clothes')}
                    className={linkClass}
                  >
                    Clothes
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNav('shop', 'audio')}
                    className={linkClass}
                  >
                    Audio
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-[var(--monve-text)]">
                House
              </h2>
              <ul className="space-y-2.5">
                <li>
                  <button
                    type="button"
                    onClick={() => handleNav('landing')}
                    className={linkClass}
                  >
                    Home
                  </button>
                </li>
                <li>
                  {/* TODO: link to Contact page or email address once confirmed */}
                  <a href="#contact" onClick={(e) => e.preventDefault()} className={linkClass}>
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-[var(--monve-text)]">
                Help
              </h2>
              <ul className="space-y-2.5">
                <li>
                  {/* TODO: confirm real shipping policy page */}
                  <a href="#shipping" onClick={(e) => e.preventDefault()} className={linkClass}>
                    Shipping
                  </a>
                </li>
                <li>
                  {/* TODO: confirm real returns policy page */}
                  <a href="#returns" onClick={(e) => e.preventDefault()} className={linkClass}>
                    Returns
                  </a>
                </li>
                <li>
                  {/* TODO: add real care guide page */}
                  <a href="#care-guide" onClick={(e) => e.preventDefault()} className={linkClass}>
                    Care guide
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Back to Top */}
          <div className="lg:col-span-2 lg:flex lg:justify-end">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 text-sm text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)]"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Bottom Hairline Bar */}
        <div className="pt-8 border-t border-[var(--monve-border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[var(--monve-text-subtle)]">
          <p>© 2026 MONVE House</p>
          <div className="flex items-center gap-6">
            {/* TODO: link to Privacy policy page */}
            <a
              href="#privacy"
              onClick={(e) => e.preventDefault()}
              className="hover:text-[var(--monve-text)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)]"
            >
              Privacy
            </a>
            {/* TODO: link to Terms of service page */}
            <a
              href="#terms"
              onClick={(e) => e.preventDefault()}
              className="hover:text-[var(--monve-text)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)]"
            >
              Terms
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
