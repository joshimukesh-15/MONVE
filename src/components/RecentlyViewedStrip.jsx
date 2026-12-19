import { Link } from 'react-router-dom';
import { formatCurrency } from '../utils/cart.js';
import { ResilientImage } from './ResilientImage.jsx';

export function RecentlyViewedStrip({ products, showPrice = true }) {
  if (!products || products.length === 0) return null;

  return (
    <section className="py-12 border-t border-[var(--monve-border)]">
      <div className="space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[10px] font-mono-tabular uppercase tracking-[0.2em] text-[var(--monve-accent)]">
              BROWSING HISTORY
            </p>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[var(--monve-text)]">
              Recently Viewed
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-xs font-mono-tabular text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] underline underline-offset-4"
          >
            View All
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {products.map((product) => (
            <Link
              key={product.id}
              to={`/product/${product.id}`}
              className="group squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] p-2.5 flex flex-col gap-2.5 hover:border-[var(--monve-border-strong)] transition-colors"
            >
              <div className="aspect-[4/3] w-full squircle-media bg-[var(--monve-media-bg)] overflow-hidden">
                <ResilientImage
                  src={product.image}
                  alt={product.imageAlt}
                  loading="lazy"
                  className="w-full h-full object-cover monve-cutout-blend transition-transform duration-300 group-hover:scale-[1.04]"
                />
              </div>
              <div className="px-1 space-y-0.5">
                <p className="text-xs font-display font-semibold text-[var(--monve-text)] truncate">
                  {product.name}
                </p>
                {showPrice && (
                  <p className="text-[11px] font-mono-tabular text-[var(--monve-text-muted)]">
                    {formatCurrency(product.price)}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
