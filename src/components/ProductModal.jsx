import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CATALOG_PRODUCTS } from '../data/catalog.js';
import { formatCurrency } from '../utils/cart.js';
import { ResilientImage } from './ResilientImage.jsx';

export function ProductModal({
  product,
  showcaseOnly = false,
  onSwitchProduct,
  onEnterShop,
  onClose,
  onAddToCart,
}) {
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('');
  const [isZoomed, setIsZoomed] = useState(false);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (product) {
      setQuantity(1);
      setIsZoomed(false);
      setPanOffset({ x: 0, y: 0 });
      setSelectedSize(
        product.sizes ? product.sizes[1] ?? product.sizes[0] : ''
      );
    }
  }, [product]);

  const currentIdx = product
    ? CATALOG_PRODUCTS.findIndex((p) => p.id === product.id)
    : -1;

  const stepProduct = (delta) => {
    if (currentIdx < 0 || !onSwitchProduct) return;
    const len = CATALOG_PRODUCTS.length;
    const nextIdx = ((currentIdx + delta) % len + len) % len;
    onSwitchProduct(CATALOG_PRODUCTS[nextIdx]);
  };

  useEffect(() => {
    if (!product) {
      return undefined;
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight') {
        stepProduct(1);
      } else if (event.key === 'ArrowLeft') {
        stepProduct(-1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const handleImagePointerMove = (event) => {
    if (!isZoomed) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    setPanOffset({
      x: Math.max(-70, Math.min(70, -relX * 140)),
      y: Math.max(-70, Math.min(70, -relY * 140)),
    });
  };

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          key="monve-image-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-product-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0, 0.71, 0.2, 1.01] }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 backdrop-blur-md"
          style={{ backgroundColor: 'var(--monve-overlay)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              onClose();
            }
          }}
        >
          <motion.div
            key={product.id}
            data-testid="expanded-image-modal"
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            className="relative w-full max-w-5xl bg-[var(--monve-surface-elevated)] text-[var(--monve-text)] squircle-card border border-[var(--monve-border-strong)] shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 max-h-[92vh] p-3"
          >
            <motion.button
              type="button"
              onClick={onClose}
              aria-label="Close expanded image view"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              transition={{ duration: 0.2 }}
              className="absolute top-5 right-5 z-20 w-10 h-10 squircle-sm bg-[var(--monve-bg)]/90 border border-[var(--monve-border)] flex items-center justify-center text-[var(--monve-text)] hover:bg-[var(--monve-btn-bg)] hover:text-[var(--monve-btn-text)] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </motion.button>

            {/* Expandable & Zoomable Squircle Studio Image View */}
            <div
              onPointerMove={handleImagePointerMove}
              onPointerLeave={() => {
                if (isZoomed) setPanOffset({ x: 0, y: 0 });
              }}
              onClick={() => {
                setIsZoomed((z) => !z);
                if (isZoomed) setPanOffset({ x: 0, y: 0 });
              }}
              className={`md:col-span-7 bg-[var(--monve-media-bg)] min-h-[300px] md:min-h-[500px] relative squircle-media overflow-hidden select-none ${
                isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
              }`}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${product.id}-view`}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{
                    opacity: 1,
                    scale: isZoomed ? 1.48 : 1,
                    x: isZoomed ? panOffset.x : 0,
                    y: isZoomed ? panOffset.y : 0,
                  }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={
                    isZoomed
                      ? { type: 'spring', stiffness: 240, damping: 28 }
                      : { duration: 0.45, ease: [0, 0.71, 0.2, 1.01] }
                  }
                  className="w-full h-full"
                >
                  <ResilientImage
                    src={product.image}
                    alt={product.imageAlt}
                    className="w-full h-full object-cover monve-cutout-blend"
                  />
                </motion.div>
              </AnimatePresence>

              {product.tag && (
                <div className="pointer-events-none absolute top-4 left-4 px-3.5 py-1 squircle-sm bg-[#000000]/85 text-[#FFFFFF] text-[11px] font-mono-tabular">
                  {product.tag}
                </div>
              )}

              {/* Bottom Studio Controls inside Image View */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 pointer-events-auto"
              >
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => stepProduct(-1)}
                    aria-label="Previous piece"
                    className="w-9 h-9 squircle-sm bg-[#000000]/80 text-[#FFFFFF] border border-white/15 flex items-center justify-center hover:border-[var(--monve-accent)] transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepProduct(1)}
                    aria-label="Next piece"
                    className="w-9 h-9 squircle-sm bg-[#000000]/80 text-[#FFFFFF] border border-white/15 flex items-center justify-center hover:border-[var(--monve-accent)] transition-colors cursor-pointer"
                  >
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <span className="px-2.5 py-1 squircle-sm bg-[#000000]/75 text-[#FFFFFF]/90 text-[10px] font-mono-tabular tracking-[0.12em]">
                    {String(currentIdx + 1).padStart(2, '0')} /{' '}
                    {String(CATALOG_PRODUCTS.length).padStart(2, '0')}
                  </span>
                </div>

                <button
                  type="button"
                  data-testid="modal-zoom-toggle"
                  onClick={() => {
                    setIsZoomed((z) => !z);
                    if (isZoomed) setPanOffset({ x: 0, y: 0 });
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 squircle-sm bg-[#000000]/80 text-[#FFFFFF] border border-white/15 text-[11px] font-mono-tabular hover:border-[var(--monve-accent)] transition-colors cursor-pointer"
                >
                  {isZoomed ? (
                    <>
                      <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>1× Studio</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>1.5× Detail</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right Editorial & Storefront Details */}
            <div className="md:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6 overflow-y-auto">
              <div className="space-y-5">
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: [0, 0.71, 0.2, 1.01] }}
                  className="space-y-1.5 pr-10"
                >
                  <p className="text-xs font-mono-tabular text-[var(--monve-accent)]">
                    {product.subtitle}
                  </p>
                  <div className="flex items-baseline justify-between gap-4">
                    <h2
                      id="modal-product-title"
                      className="font-serif-display text-3xl font-semibold text-[var(--monve-text)]"
                    >
                      {product.name}
                    </h2>
                    {!showcaseOnly && (
                      <span className="font-mono-tabular text-xl font-semibold text-[var(--monve-text)]">
                        {formatCurrency(product.price)}
                      </span>
                    )}
                  </div>
                </motion.div>

                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.45,
                    delay: 0.06,
                    ease: [0, 0.71, 0.2, 1.01],
                  }}
                  className="text-sm text-[var(--monve-text-muted)] leading-relaxed"
                >
                  {product.description}
                </motion.p>

                {/* Size Selector (Shop Mode Only) */}
                {!showcaseOnly && product.sizes && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[var(--monve-text-subtle)]">
                        Select Size
                      </span>
                      <span className="font-mono-tabular font-semibold text-[var(--monve-accent)]">
                        {selectedSize}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {product.sizes.map((size) => {
                        const isSelected = selectedSize === size;
                        return (
                          <motion.button
                            key={size}
                            type="button"
                            whileTap={{ scale: 0.94 }}
                            onClick={() => setSelectedSize(size)}
                            aria-pressed={isSelected}
                            className={`min-w-[48px] px-3.5 py-2 squircle-sm text-xs font-mono-tabular font-medium border transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] border-[var(--monve-btn-bg)]'
                                : 'bg-[var(--monve-surface)] text-[var(--monve-text)] border-[var(--monve-border)] hover:border-[var(--monve-border-strong)]'
                            }`}
                          >
                            {size}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <dl className="grid grid-cols-2 gap-x-6 gap-y-3.5 pt-5 border-t border-[var(--monve-border)]">
                  {product.specs.map((spec, idx) => (
                    <motion.div
                      key={spec.label}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.4,
                        delay: 0.08 + idx * 0.04,
                        ease: [0, 0.71, 0.2, 1.01],
                      }}
                    >
                      <dt className="text-[11px] text-[var(--monve-text-subtle)]">
                        {spec.label}
                      </dt>
                      <dd className="text-xs font-mono-tabular font-medium text-[var(--monve-text)]">
                        {spec.value}
                      </dd>
                    </motion.div>
                  ))}
                </dl>
              </div>

              {showcaseOnly ? (
                <div className="pt-4 border-t border-[var(--monve-border)] flex items-center justify-between gap-3">
                  <span className="text-xs font-mono-tabular text-[var(--monve-text-muted)]">
                    Atelier Archive Preview
                  </span>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onEnterShop?.(product.category)}
                    className="inline-flex items-center gap-2 py-3 px-5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer"
                  >
                    <span>View in Main Shop</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </motion.button>
                </div>
              ) : (
                <div className="pt-4 border-t border-[var(--monve-border)] flex items-center gap-3">
                  <div className="inline-flex items-center border border-[var(--monve-border)] squircle-btn h-12 bg-[var(--monve-surface)]">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="px-3 h-full text-[var(--monve-text)] hover:opacity-70 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="px-3 text-sm font-mono-tabular font-medium">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      aria-label="Increase quantity"
                      className="px-3 h-full text-[var(--monve-text)] hover:opacity-70 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      onAddToCart(product, quantity, selectedSize);
                      onClose();
                    }}
                    className="flex-1 py-3.5 px-6 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-sm font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
                  >
                    Add to Bag — {formatCurrency(product.price * quantity)}
                  </motion.button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
