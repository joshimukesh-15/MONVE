import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { CATALOG_PRODUCTS } from '../data/catalog.js';
import { formatCurrency } from '../utils/cart.js';
import { getAvailableStock } from '../utils/commerce.js';
import { ResilientImage } from '../components/ResilientImage.jsx';

export default function WishlistPage({
  products = CATALOG_PRODUCTS,
  wishlistIds,
  onToggleWishlist,
  onMoveToBag,
}) {
  const savedProducts = wishlistIds
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);

  return (
    <div className="bg-[var(--monve-bg)] text-[var(--monve-text)] min-h-[70vh]">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-12 lg:py-16 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--monve-border)]">
          <div className="space-y-2">
            <p className="text-[11px] font-mono-tabular uppercase tracking-[0.2em] text-[var(--monve-accent)]">
              SAVED ARCHIVE
            </p>
            <h1 className="font-serif-display text-4xl font-semibold">
              Wishlist ({savedProducts.length})
            </h1>
          </div>
          <Link
            to="/shop"
            className="text-xs font-mono-tabular text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] underline underline-offset-4"
          >
            Continue Shopping
          </Link>
        </div>

        {savedProducts.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <Heart
              className="w-10 h-10 text-[var(--monve-text-subtle)] mx-auto"
              aria-hidden="true"
            />
            <p className="text-lg font-medium">Your wishlist is empty.</p>
            <p className="text-sm text-[var(--monve-text-muted)] max-w-[38ch] mx-auto">
              Save footwear, tailored outerwear, or acoustics to revisit or move directly into your bag.
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center px-6 py-3 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold"
            >
              Explore Main Shop
            </Link>
          </div>
        ) : (
          <div
            data-testid="wishlist-grid"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {savedProducts.map((product) => {
              const firstAvailable = product.sizes
                ? product.sizes.find((sz) => getAvailableStock(product, sz) > 0) ||
                  product.sizes[0]
                : '';

              return (
                <article
                  key={product.id}
                  data-testid={`wishlist-card-${product.id}`}
                  className="squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] p-3 flex flex-col gap-4"
                >
                  <Link
                    to={`/product/${product.id}`}
                    className="aspect-[4/3] w-full squircle-media bg-[var(--monve-media-bg)] overflow-hidden block"
                  >
                    <ResilientImage
                      src={product.image}
                      alt={product.imageAlt}
                      className="w-full h-full object-cover monve-cutout-blend"
                    />
                  </Link>

                  <div className="px-3 pb-3 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-[10px] font-mono-tabular uppercase tracking-[0.14em] text-[var(--monve-accent)]">
                        {product.tag}
                      </p>
                      <div className="flex items-baseline justify-between gap-3">
                        <Link
                          to={`/product/${product.id}`}
                          className="font-display text-lg font-semibold hover:underline"
                        >
                          {product.name}
                        </Link>
                        <span className="font-mono-tabular text-sm font-semibold">
                          {formatCurrency(product.price)}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--monve-text-muted)]">
                        {product.subtitle}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 pt-3 border-t border-[var(--monve-border)]">
                      <button
                        type="button"
                        onClick={() => onMoveToBag(product, firstAvailable)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          Move to Bag{firstAvailable ? ` (${firstAvailable})` : ''}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(product.id)}
                        aria-label={`Remove ${product.name} from wishlist`}
                        className="w-10 h-10 squircle-btn border border-[var(--monve-border)] flex items-center justify-center text-[var(--monve-text-subtle)] hover:text-red-500 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
