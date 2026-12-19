import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import { formatCurrency } from '../utils/cart.js';
import { getAvailableStock, getStockLabel } from '../utils/commerce.js';
import { ResilientImage } from './ResilientImage.jsx';

const CATEGORY_LABELS = {
  shoes: 'Footwear',
  clothes: 'Apparel',
  audio: 'Audio',
  gaming: 'Gaming',
};

export function CompareBar({ products, onOpenCompare, onRemove, onClear }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {products.length > 0 && (
        <motion.div
          key="compare-tray"
          data-testid="compare-bar"
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-24px)] max-w-2xl squircle-btn bg-[var(--monve-surface-elevated)] border border-[var(--monve-border-strong)] shadow-2xl px-4 py-3 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-xs font-medium text-[var(--monve-text)] whitespace-nowrap tabular-nums">
              Compare ({products.length}/3)
            </span>
            <div className="hidden sm:flex items-center gap-2">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="relative w-9 h-9 squircle-sm bg-[var(--monve-media-bg)] overflow-hidden shrink-0 group"
                >
                  <ResilientImage
                    src={product.image}
                    alt={product.imageAlt}
                    className="w-full h-full object-cover monve-cutout-blend"
                  />
                  <button
                    type="button"
                    onClick={() => onRemove(product.id)}
                    aria-label={`Remove ${product.name} from compare`}
                    className="absolute inset-0 bg-[var(--monve-scrim)] text-[var(--monve-scrim-text)] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 flex items-center justify-center transition-opacity cursor-pointer"
                  >
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onClear}
              className="text-xs text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] transition-colors cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              data-testid="compare-open-btn"
              onClick={onOpenCompare}
              disabled={products.length < 2}
              className="px-4 py-2 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
            >
              Compare now
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function CompareModal({ isOpen, products, onClose, onRemove, onSelectProduct }) {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const specLabels = Array.from(
    new Set(
      products.flatMap((p) => (p.specs || []).map((s) => s.label))
    )
  ).slice(0, 5);

  return (
    <AnimatePresence>
      {isOpen && products.length > 0 && (
        <motion.div
          key="compare-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="compare-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 backdrop-blur-xs"
          style={{ backgroundColor: 'var(--monve-overlay)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            data-testid="compare-modal"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-4xl max-h-[88vh] overflow-y-auto squircle-card bg-[var(--monve-surface-elevated)] text-[var(--monve-text)] border border-[var(--monve-border-strong)] p-6 sm:p-8 space-y-6"
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--monve-border)]">
              <h2
                id="compare-modal-title"
                className="font-serif-display text-2xl sm:text-3xl font-semibold"
              >
                Compare pieces
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close comparison"
                className="w-9 h-9 squircle-sm border border-[var(--monve-border)] flex items-center justify-center text-[var(--monve-text)] hover:border-[var(--monve-border-strong)] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--monve-border)]">
                    <th className="w-32 pb-5 pr-4 align-bottom text-xs font-medium text-[var(--monve-text-subtle)]">
                      Detail
                    </th>
                    {products.map((product) => (
                      <th key={product.id} className="pb-5 px-3 align-top">
                        <div className="space-y-3">
                          <div className="relative aspect-square w-full max-w-[180px] squircle-media bg-[var(--monve-media-bg)] overflow-hidden">
                            <ResilientImage
                              src={product.image}
                              alt={product.imageAlt}
                              className="w-full h-full object-cover monve-cutout-blend"
                            />
                            <button
                              type="button"
                              onClick={() => onRemove(product.id)}
                              aria-label={`Remove ${product.name}`}
                              className="absolute top-2 right-2 w-7 h-7 squircle-sm bg-[var(--monve-bg)]/85 text-[var(--monve-text)] flex items-center justify-center hover:bg-[var(--monve-btn-bg)] hover:text-[var(--monve-btn-text)] transition-colors cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          <div>
                            <p className="font-serif-display text-lg font-medium text-[var(--monve-text)]">
                              {product.name}
                            </p>
                            <p className="text-sm font-normal tabular-nums text-[var(--monve-text-muted)]">
                              {formatCurrency(product.price)}
                            </p>
                          </div>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--monve-border)] text-sm">
                  <tr>
                    <td className="py-3.5 pr-4 text-xs text-[var(--monve-text-subtle)]">
                      Category
                    </td>
                    {products.map((p) => (
                      <td key={p.id} className="py-3.5 px-3 text-[var(--monve-text)]">
                        {CATEGORY_LABELS[p.category] || p.category}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 text-xs text-[var(--monve-text-subtle)]">
                      Availability
                    </td>
                    {products.map((p) => {
                      const info = getStockLabel(getAvailableStock(p));
                      return (
                        <td key={p.id} className="py-3.5 px-3 text-[var(--monve-text)]">
                          {info.label}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 text-xs text-[var(--monve-text-subtle)]">
                      Sizes
                    </td>
                    {products.map((p) => (
                      <td key={p.id} className="py-3.5 px-3 text-[var(--monve-text-muted)] tabular-nums">
                        {p.sizes && p.sizes.length > 0 ? p.sizes.join(', ') : 'One size'}
                      </td>
                    ))}
                  </tr>
                  {specLabels.map((label) => (
                    <tr key={label}>
                      <td className="py-3.5 pr-4 text-xs text-[var(--monve-text-subtle)]">
                        {label}
                      </td>
                      {products.map((p) => {
                        const match = (p.specs || []).find((s) => s.label === label);
                        return (
                          <td key={p.id} className="py-3.5 px-3 text-[var(--monve-text-muted)]">
                            {match ? match.value : '—'}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  <tr>
                    <td className="pt-5 pr-4" />
                    {products.map((p) => (
                      <td key={p.id} className="pt-5 px-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onSelectProduct?.(p);
                            }}
                            className="px-4 py-2 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer"
                          >
                            View piece
                          </button>
                          <Link
                            to={`/product/${p.id}`}
                            onClick={onClose}
                            className="text-xs text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] underline underline-offset-4"
                          >
                            Full page
                          </Link>
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
