export function Footer({ onNavigate }) {
  return (
    <footer className="bg-[var(--monve-bg)] text-[var(--monve-text)] border-t border-[var(--monve-border)] transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2.5 font-display text-base font-bold tracking-[0.24em] text-[var(--monve-text)]">
            <span
              aria-hidden="true"
              className="w-5 h-5 squircle-sm border border-[var(--monve-accent)] flex items-center justify-center"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--monve-accent)]" />
            </span>
            <span>MONVE</span>
          </div>
          <p className="text-xs text-[var(--monve-text-subtle)]">
            Footwear · Tailored Apparel · Studio Acoustics · Tokyo · Copenhagen · San Francisco
          </p>
        </div>

        <nav
          aria-label="Footer Navigation"
          className="flex flex-wrap gap-7 text-xs text-[var(--monve-text-subtle)]"
        >
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="hover:text-[var(--monve-text)] transition-colors cursor-pointer"
          >
            Landing
          </button>
          <button
            type="button"
            onClick={() => onNavigate('shop', 'shoes')}
            className="hover:text-[var(--monve-text)] transition-colors cursor-pointer"
          >
            Shoes
          </button>
          <button
            type="button"
            onClick={() => onNavigate('shop', 'clothes')}
            className="hover:text-[var(--monve-text)] transition-colors cursor-pointer"
          >
            Clothes
          </button>
          <button
            type="button"
            onClick={() => onNavigate('shop', 'audio')}
            className="hover:text-[var(--monve-text)] transition-colors cursor-pointer"
          >
            Audio
          </button>
        </nav>

        <p className="text-xs font-mono-tabular text-[var(--monve-text-subtle)]">
          © 2026 MONVE House
        </p>
      </div>
    </footer>
  );
}
