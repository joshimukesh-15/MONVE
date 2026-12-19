import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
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
import { AddToBagLabel, RollingNumber } from './ActionMotion.jsx';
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
  const [direction, setDirection] = useState(1);
  const [addedConfirm, setAddedConfirm] = useState(false);
  const closeTimerRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setAddedConfirm(false);
    if (product) {
      setQuantity(1);
      setIsZoomed(false);
      setPanOffset({ x: 0, y: 0 });
      setSelectedSize(
        product.sizes ? product.sizes[1] ?? product.sizes[0] : ''
      );
    }
    return () => {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, [product]);

  const currentIdx = product
    ? CATALOG_PRODUCTS.findIndex((p) => p.id === product.id)
    : -1;

  const stepProduct = (delta) => {
    if (currentIdx < 0 || !onSwitchProduct) return;
    setDirection(delta >= 0 ? 1 : -1);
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 backdrop-blur-xs"
          style={{ backgroundColor: 'var(--monve-overlay)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              onClose();
            }
          }}
        >
          <motion.div
            key="monve-modal-shell"
            data-testid="expanded-image-modal"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 10 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-5xl bg-[var(--monve-surface-elevated)] text-[var(--monve-text)] squircle-card border border-[var(--monve-border-strong)] shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 max-h-[92vh] p-3"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close expanded image view"
              className="absolute top-5 right-5 z-20 w-10 h-10 squircle-sm bg-[var(--monve-bg)]/90 border border-[var(--monve-border)] flex items-center justify-center text-[var(--monve-text)] hover:bg-[var(--monve-btn-bg)] hover:text-[var(--monve-btn-text)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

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
              <AnimatePresence initial={false} custom={direction}>
                <motion.div
                  key={`${product.id}-view`}
                  custom={direction}
                  initial={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: direction * 22 }
                  }
                  animate={{
                    opacity: 1,
                    scale: isZoomed ? 1.48 : 1,
                    x: isZoomed ? panOffset.x : 0,
                    y: isZoomed ? panOffset.y : 0,
                  }}
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: direction * -18 }
                  }
                  transition={
                    isZoomed
                      ? { type: 'spring', stiffness: 240, damping: 28 }
                      : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
                  }
                  className="absolute inset-0 w-full h-full"
                >
                  <ResilientImage
                    src={product.image}
                    alt={product.imageAlt}
                    className="w-full h-full object-cover monve-cutout-blend"
                  />
                </motion.div>
              </AnimatePresence>

              {product.tag && (
                <div className="pointer-events-none absolute top-4 left-4 px-3.5 py-1 squircle-sm bg-[var(--monve-scrim)] text-[var(--monve-scrim-text)] text-xs">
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
                    className="w-9 h-9 squircle-sm bg-[var(--monve-scrim)] text-[var(--monve-scrim-text)] border border-[var(--monve-scrim-border)] flex items-center justify-center hover:border-[var(--monve-accent)] transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepProduct(1)}
                    aria-label="Next piece"
                    className="w-9 h-9 squircle-sm bg-[var(--monve-scrim)] text-[var(--monve-scrim-text)] border border-[var(--monve-scrim-border)] flex items-center justify-center hover:border-[var(--monve-accent)] transition-colors cursor-pointer"
                  >
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <span className="px-2.5 py-1 squircle-sm bg-[var(--monve-scrim)] text-[var(--monve-scrim-text)] text-xs tabular-nums">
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
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 squircle-sm bg-[var(--monve-scrim)] text-[var(--monve-scrim-text)] border border-[var(--monve-scrim-border)] text-xs hover:border-[var(--monve-accent)] transition-colors cursor-pointer"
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
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${product.id}-details`}
                  initial={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: direction * 8 }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: direction * -6 }
                  }
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-5"
                >
                <div className="space-y-1.5 pr-10">
                  <p className="text-xs text-[var(--monve-accent)]">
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
                      <span className="tabular-nums text-xl font-semibold text-[var(--monve-text)]">
                        {formatCurrency(product.price)}
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-sm text-[var(--monve-text-muted)] leading-relaxed">
                  {product.description}
                </p>

                {/* Size Selector (Shop Mode Only) */}
                {!showcaseOnly && product.sizes && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[var(--monve-text-subtle)]">
                        Select Size
                      </span>
                      <span className="tabular-nums font-semibold text-[var(--monve-accent)]">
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
                            className={`min-w-[48px] px-3.5 py-2 squircle-sm text-xs tabular-nums font-medium border transition-colors cursor-pointer ${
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
                  {product.specs.map((spec) => (
                    <div key={spec.label}>
                      <dt className="text-xs text-[var(--monve-text-subtle)]">
                        {spec.label}
                      </dt>
                      <dd className="text-xs font-medium text-[var(--monve-text)]">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
                </motion.div>
              </AnimatePresence>

              {showcaseOnly ? (
                <div className="pt-4 border-t border-[var(--monve-border)] flex items-center justify-between gap-3">
                  <span className="text-xs tabular-nums text-[var(--monve-text-muted)]">
                    Atelier Archive Preview
                  </span>
                  <button
                    type="button"
                    onClick={() => onEnterShop?.(product.category)}
                    className="inline-flex items-center py-3 px-5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
                  >
                    View in shop
                  </button>
                </div>
              ) : (
                <div className="pt-4 border-t border-[var(--monve-border)] flex items-center gap-3">
                  <div className="inline-flex items-center border border-[var(--monve-border)] squircle-btn h-12 bg-[var(--monve-surface)] overflow-hidden">
                    <motion.button
                      type="button"
                      disabled={quantity <= 1 || addedConfirm}
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.84 }}
                      transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="px-3.5 h-full text-[var(--monve-text)] hover:opacity-70 disabled:opacity-35 transition-opacity cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </motion.button>
                    <RollingNumber
                      value={quantity}
                      className="min-w-[2.25rem] text-center text-sm font-medium leading-none"
                    />
                    <motion.button
                      type="button"
                      disabled={addedConfirm}
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.84 }}
                      transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                      onClick={() => setQuantity((q) => q + 1)}
                      aria-label="Increase quantity"
                      className="px-3.5 h-full text-[var(--monve-text)] hover:opacity-70 disabled:opacity-35 transition-opacity cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </motion.button>
                  </div>

                  <motion.button
                    type="button"
                    data-testid="modal-add-to-bag"
                    disabled={addedConfirm}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 26 }}
                    onClick={() => {
                      if (addedConfirm) return;
                      onAddToCart(product, quantity, selectedSize);
                      setAddedConfirm(true);
                      closeTimerRef.current = window.setTimeout(() => {
                        onClose();
                      }, shouldReduceMotion ? 0 : 340);
                    }}
                    className={`flex-1 py-3.5 px-6 squircle-btn text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)] ${
                      addedConfirm
                        ? 'bg-[var(--monve-text)] text-[var(--monve-bg)]'
                        : 'bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] hover:bg-[var(--monve-btn-hover)]'
                    }`}
                  >
                    <AddToBagLabel
                      added={addedConfirm}
                      outOfStock={false}
                      defaultContent={
                        <span className="inline-flex items-center gap-1.5">
                          <span>Add to Bag —</span>
                          <RollingNumber
                            value={product.price * quantity}
                            display={formatCurrency(product.price * quantity)}
                          />
                        </span>
                      }
                    />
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
