import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="bg-[var(--monve-bg)] text-[var(--monve-text)] min-h-[70vh] flex items-center justify-center px-6 py-24">
      <div className="max-w-lg text-center space-y-5">
        <p className="text-xs text-[var(--monve-accent)]">
          Page not found (404)
        </p>
        <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold">
          This page does not exist.
        </h1>
        <p className="text-sm text-[var(--monve-text-muted)] max-w-[42ch] mx-auto">
          The page you requested may have moved or the link may be incomplete.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/shop"
            className="inline-flex items-center px-6 py-3 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
          >
            Browse collection
          </Link>
          <Link
            to="/"
            className="inline-flex items-center px-6 py-3 squircle-btn bg-[var(--monve-btn-sec-bg)] border border-[var(--monve-border)] text-xs font-semibold hover:border-[var(--monve-accent)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
          >
            Return home
          </Link>
        </div>
      </div>
    </div>
  );
}
