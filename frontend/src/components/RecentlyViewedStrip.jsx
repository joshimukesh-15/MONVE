import { Link } from 'react-router-dom';
import { formatCurrency } from '../utils/cart.js';
import { ResilientImage } from './ResilientImage.jsx';

export function RecentlyViewedStrip({ products, showPrice = true }) {
  if (!products || products.length === 0) return null;

  return (
    <section className="py-16 border-t border-[var(--monve-border)]">
      <div className="space-y-8">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs text-[var(--monve-accent)]">
              Recently viewed
            </p>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[var(--monve-text)]">
              From your history
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-xs text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)]"
          >
            View all
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5">
          {products.map((product) => (
            <Link
              key={product.id}
              to={`/product/${product.id}`}
              className="group flex flex-col gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)]"
            >
              <div className="aspect-[4/3] w-full squircle-media bg-[var(--monve-media-bg)] overflow-hidden">
                <ResilientImage
                  src={product.image}
                  alt={product.imageAlt}
                  loading="lazy"
                  className="w-full h-full object-cover monve-cutout-blend"
                />
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-display font-semibold text-[var(--monve-text)] truncate">
                  {product.name}
                </p>
                {showPrice && (
                  <p className="text-xs tabular-nums text-[var(--monve-text-muted)]">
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
