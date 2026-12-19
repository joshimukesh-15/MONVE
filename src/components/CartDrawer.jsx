import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { formatCurrency } from '../utils/cart.js';
import { applyCoupon, calculateDiscountedTotals } from '../utils/commerce.js';
import { ResilientImage } from './ResilientImage.jsx';

export function CartDrawer({
  isOpen,
  items,
  appliedCouponCode,
  onApplyCoupon,
  onClearCoupon,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onSaveForLater,
}) {
  const navigate = useNavigate();
  const [couponInput, setCouponInput] = useState(appliedCouponCode || '');
  const [couponMessage, setCouponMessage] = useState('');
  const [couponError, setCouponError] = useState(false);

  useEffect(() => {
    setCouponInput(appliedCouponCode || '');
  }, [appliedCouponCode]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const totals = calculateDiscountedTotals(items, appliedCouponCode);
  const progressPct = Math.min(
    100,
    ((totals.subtotal - totals.discount) / totals.freeShippingThreshold) * 100
  );

  const handleApplyPromo = (event) => {
    event.preventDefault();
    const res = applyCoupon(couponInput, totals.subtotal);
    if (!res.valid) {
      setCouponError(true);
      setCouponMessage(res.error);
      return;
    }
    setCouponError(false);
    setCouponMessage(`${res.coupon.code} applied — ${res.coupon.description}`);
    onApplyCoupon(res.coupon.code);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="monve-bag-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: [0, 0.71, 0.2, 1.01] }}
          className="fixed inset-0 z-50 flex justify-end backdrop-blur-xs"
          style={{ backgroundColor: 'var(--monve-overlay)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="w-full max-w-md bg-[var(--monve-surface-elevated)] text-[var(--monve-text)] h-full flex flex-col border-l border-[var(--monve-border)] shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[var(--monve-border)] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-[var(--monve-accent)]" aria-hidden="true" />
                <h2 className="font-display text-lg font-semibold">
                  MONVE Bag{' '}
                  <span className="font-mono-tabular text-sm font-normal text-[var(--monve-text-subtle)]">
                    ({totals.itemCount})
                  </span>
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close bag"
                className="w-9 h-9 squircle-sm border border-[var(--monve-border)] flex items-center justify-center hover:border-[var(--monve-accent)] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center gap-4 py-12">
                  <div className="w-14 h-14 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] flex items-center justify-center">
                    <ShoppingBag className="w-6 h-6 text-[var(--monve-text-subtle)]" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold">Your bag is empty</p>
                    <p className="text-xs text-[var(--monve-text-muted)] max-w-[26ch]">
                      Explore shoes, tailored outerwear, and titanium acoustics.
                    </p>
                  </div>
                  <Link
                    to="/shop"
                    onClick={onClose}
                    className="inline-flex items-center px-5 py-2.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold"
                  >
                    Browse Main Shop
                  </Link>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Free Shipping Bar */}
                  <div className="p-4 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-[var(--monve-text-muted)]">
                        {totals.shippingFee === 0
                          ? 'Complimentary express shipping unlocked'
                          : `Add ${formatCurrency(totals.remainingForFreeShipping)} more for free express shipping`}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-[var(--monve-media-bg)] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[var(--monve-accent)] transition-all duration-300"
                        style={{ width: `${Math.max(4, progressPct)}%` }}
                      />
                    </div>
                  </div>

                  {/* Line Items */}
                  <ul className="divide-y divide-[var(--monve-border)]">
                    {items.map((item) => (
                      <li key={item.key} className="py-4 flex gap-4">
                        <Link
                          to={`/product/${item.productId}`}
                          onClick={onClose}
                          className="w-20 h-20 squircle-media bg-[var(--monve-media-bg)] overflow-hidden shrink-0 block"
                        >
                          <ResilientImage
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover monve-cutout-blend"
                          />
                        </Link>

                        <div className="min-w-0 flex-1 flex flex-col justify-between gap-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <Link
                                to={`/product/${item.productId}`}
                                onClick={onClose}
                                className="text-sm font-semibold text-[var(--monve-text)] hover:underline truncate block"
                              >
                                {item.name}
                              </Link>
                              <p className="text-[11px] font-mono-tabular text-[var(--monve-text-subtle)]">
                                {item.size ? `Size ${item.size}` : 'Standard Edition'}
                              </p>
                            </div>
                            <span className="font-mono-tabular text-sm font-semibold shrink-0">
                              {formatCurrency(item.price * item.quantity)}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <div className="inline-flex items-center border border-[var(--monve-border)] squircle-sm bg-[var(--monve-surface)]">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.key, -1)}
                                aria-label={`Decrease quantity for ${item.name}`}
                                className="px-2 py-1 text-[var(--monve-text)] hover:opacity-70 cursor-pointer"
                              >
                                <Minus className="w-3 h-3" aria-hidden="true" />
                              </button>
                              <span className="px-2.5 text-xs font-mono-tabular">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.key, 1)}
                                aria-label={`Increase quantity for ${item.name}`}
                                className="px-2 py-1 text-[var(--monve-text)] hover:opacity-70 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" aria-hidden="true" />
                              </button>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onSaveForLater(item)}
                                title="Save to Wishlist"
                                className="inline-flex items-center gap-1 text-[11px] text-[var(--monve-text-muted)] hover:text-[var(--monve-accent)] cursor-pointer"
                              >
                                <Heart className="w-3 h-3" aria-hidden="true" />
                                <span>Save</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onRemoveItem(item.key)}
                                aria-label={`Remove ${item.name}`}
                                className="p-1 text-[var(--monve-text-subtle)] hover:text-red-500 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Footer Totals + Coupon + Checkout CTA */}
            {items.length > 0 && (
              <div className="px-6 py-5 border-t border-[var(--monve-border)] bg-[var(--monve-surface)] space-y-4">
                <form onSubmit={handleApplyPromo} className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono-tabular uppercase tracking-[0.12em] text-[var(--monve-text-subtle)]">
                    <Tag className="w-3 h-3 text-[var(--monve-accent)]" aria-hidden="true" />
                    <span>Promo Code</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      data-testid="bag-coupon-input"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="MONVE10 / WELCOME50"
                      className="flex-1 px-3 py-2 squircle-sm bg-[var(--monve-bg)] border border-[var(--monve-border)] text-xs font-mono-tabular uppercase text-[var(--monve-text)]"
                    />
                    {appliedCouponCode ? (
                      <button
                        type="button"
                        onClick={() => {
                          onClearCoupon();
                          setCouponInput('');
                          setCouponMessage('Promo code removed.');
                          setCouponError(false);
                        }}
                        className="px-3.5 py-2 squircle-sm border border-[var(--monve-border-strong)] text-xs font-semibold cursor-pointer"
                      >
                        Remove
                      </button>
                    ) : (
                      <button
                        type="submit"
                        data-testid="bag-coupon-apply-btn"
                        className="px-4 py-2 squircle-sm bg-[var(--monve-btn-sec-bg)] border border-[var(--monve-border-strong)] text-xs font-semibold cursor-pointer hover:border-[var(--monve-accent)]"
                      >
                        Apply
                      </button>
                    )}
                  </div>
                  {couponMessage && (
                    <p
                      data-testid="bag-coupon-feedback"
                      className={`text-[11px] ${
                        couponError ? 'text-red-500' : 'text-[var(--monve-accent)]'
                      }`}
                    >
                      {couponMessage}
                    </p>
                  )}
                </form>

                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[var(--monve-text-muted)]">
                    <span>Subtotal</span>
                    <span className="font-mono-tabular">{formatCurrency(totals.subtotal)}</span>
                  </div>
                  {totals.discount > 0 && (
                    <div className="flex justify-between text-[var(--monve-accent)]">
                      <span>Discount ({totals.appliedCoupon?.code})</span>
                      <span className="font-mono-tabular">−{formatCurrency(totals.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[var(--monve-text-muted)]">
                    <span>Shipping</span>
                    <span className="font-mono-tabular">
                      {totals.shippingFee === 0 ? 'Free' : formatCurrency(totals.shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-semibold pt-2 border-t border-[var(--monve-border)]">
                    <span>Total</span>
                    <span
                      data-testid="cart-total-amount"
                      className="font-mono-tabular"
                    >
                      {formatCurrency(totals.total)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="proceed-checkout-btn"
                  onClick={() => {
                    onClose();
                    navigate('/checkout');
                  }}
                  className="w-full py-3.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-sm font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
