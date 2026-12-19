import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="bg-[var(--monve-bg)] text-[var(--monve-text)] min-h-[70vh] flex items-center justify-center px-6 py-20">
      <div className="max-w-lg text-center space-y-5">
        <p className="text-xs font-mono-tabular uppercase tracking-[0.22em] text-[var(--monve-accent)]">
          ERROR 404 · PAGE NOT FOUND
        </p>
        <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold">
          This route does not exist in the archive.
        </h1>
        <p className="text-sm text-[var(--monve-text-muted)]">
          The page you requested may have moved or the URL may be incomplete.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors"
          >
            <span>Browse Main Shop</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center px-6 py-3 squircle-btn bg-[var(--monve-btn-sec-bg)] border border-[var(--monve-border)] text-xs font-semibold hover:border-[var(--monve-accent)] transition-colors"
          >
            Return to Landing
          </Link>
        </div>
      </div>
    </div>
  );
}
