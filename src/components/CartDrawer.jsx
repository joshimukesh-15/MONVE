import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  calculateCartTotals,
  formatCurrency,
  validateCheckoutForm,
} from '../utils/cart.js';
import { ResilientImage } from './ResilientImage.jsx';

const EMPTY_FORM = {
  fullName: '',
  email: '',
  address: '',
  postalCode: '',
};

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onBrowseShop,
}) {
  const [step, setStep] = useState('bag');
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (items.length > 0 && step === 'confirmed') {
      setStep('bag');
    }
  }, [items.length, step]);

  const totals = calculateCartTotals(items);

  const handleCheckoutSubmit = (event) => {
    event.preventDefault();
    const validation = validateCheckoutForm(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    setErrors({});
    const orderNumber = `MON-${Math.floor(1000 + Math.random() * 9000)}`;
    setConfirmedOrder({
      orderNumber,
      total: totals.total,
      email: form.email.trim(),
    });
    onClearCart();
    setForm(EMPTY_FORM);
    setStep('confirmed');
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
            if (e.target === e.currentTarget) {
              if (step === 'confirmed') {
                setStep('bag');
              }
              onClose();
            }
          }}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="w-full max-w-md bg-[var(--monve-surface-elevated)] text-[var(--monve-text)] h-full flex flex-col border-l border-[var(--monve-border)] shadow-2xl"
          >
        <div className="px-6 py-5 border-b border-[var(--monve-border)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-[var(--monve-accent)]" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold">
              {step === 'confirmed'
                ? 'Order Confirmed'
                : step === 'checkout'
                  ? 'Express Checkout'
                  : `MONVE Bag (${totals.itemCount})`}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              if (step === 'confirmed') {
                setStep('bag');
              }
              onClose();
            }}
            aria-label="Close shopping bag"
            className="w-9 h-9 squircle-sm border border-[var(--monve-border)] flex items-center justify-center text-[var(--monve-text)] hover:border-[var(--monve-border-strong)] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="py-10 space-y-5 text-center">
              <CheckCircle2
                className="w-12 h-12 text-[var(--monve-accent)] mx-auto"
                aria-hidden="true"
              />
              <div className="space-y-2">
                <p className="font-mono-tabular text-xs text-[var(--monve-text-subtle)]">
                  Order {confirmedOrder.orderNumber} Confirmed — Preparing Shipment
                </p>
                <h3 className="font-serif-display text-3xl font-semibold text-[var(--monve-text)]">
                  Thank you for your order.
                </h3>
                <p className="text-sm text-[var(--monve-text-muted)]">
                  A dispatch receipt for{' '}
                  <span className="font-mono-tabular font-semibold text-[var(--monve-text)]">
                    {formatCurrency(confirmedOrder.total)}
                  </span>{' '}
                  has been logged for {confirmedOrder.email}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStep('bag');
                  onClose();
                }}
                className="mt-4 inline-flex items-center justify-center px-6 py-3 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-sm font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <p className="font-serif-display text-2xl font-medium text-[var(--monve-text)]">
                Your bag is empty.
              </p>
              <p className="text-sm text-[var(--monve-text-subtle)] max-w-[28ch] mx-auto">
                Add MONVE shoes, clothes, or acoustic instruments from the Main
                Shop.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBrowseShop();
                }}
                className="inline-flex items-center px-5 py-2.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer"
              >
                Browse Main Shop
              </button>
            </div>
          ) : step === 'checkout' ? (
            <form
              id="checkout-form"
              onSubmit={handleCheckoutSubmit}
              noValidate
              className="space-y-4"
            >
              <p className="text-xs text-[var(--monve-text-subtle)]">
                Complimentary insured courier shipping on orders over{' '}
                {formatCurrency(totals.freeShippingThreshold)}.
              </p>

              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-medium text-[var(--monve-text)]"
                >
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Kenji Takahashi"
                  className="w-full px-3.5 py-2.5 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-sm text-[var(--monve-text)] focus:outline-none focus:border-[var(--monve-accent)]"
                />
                {errors.fullName && (
                  <p className="text-xs text-red-500">{errors.fullName}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-email"
                  className="block text-xs font-medium text-[var(--monve-text)]"
                >
                  Email Address
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="kenji@studio.jp"
                  className="w-full px-3.5 py-2.5 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-sm text-[var(--monve-text)] focus:outline-none focus:border-[var(--monve-accent)]"
                />
                {errors.email && (
                  <p className="text-xs text-red-500">{errors.email}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-medium text-[var(--monve-text)]"
                >
                  Shipping Address
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="442 Minami-Aoyama, Minato-ku"
                  className="w-full px-3.5 py-2.5 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-sm text-[var(--monve-text)] focus:outline-none focus:border-[var(--monve-accent)]"
                />
                {errors.address && (
                  <p className="text-xs text-red-500">{errors.address}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-postal"
                  className="block text-xs font-medium text-[var(--monve-text)]"
                >
                  Postal Code
                </label>
                <input
                  id="checkout-postal"
                  type="text"
                  value={form.postalCode}
                  onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                  placeholder="107-0062"
                  className="w-full px-3.5 py-2.5 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-sm text-[var(--monve-text)] focus:outline-none focus:border-[var(--monve-accent)]"
                />
                {errors.postalCode && (
                  <p className="text-xs text-red-500">{errors.postalCode}</p>
                )}
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="p-3.5 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] space-y-2">
                <p className="text-xs text-[var(--monve-text-muted)]">
                  {totals.remainingForFreeShipping === 0
                    ? 'Complimentary Express Insured Shipping unlocked.'
                    : `Add ${formatCurrency(totals.remainingForFreeShipping)} more for complimentary Express Shipping.`}
                </p>
                <div className="h-1.5 w-full bg-[var(--monve-border)] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[var(--monve-accent)] transition-all duration-200"
                    style={{
                      width: `${Math.min(
                        100,
                        (totals.subtotal / totals.freeShippingThreshold) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <ul className="divide-y divide-[var(--monve-border)]">
                {items.map((item) => (
                  <li key={item.key} className="py-4 flex gap-4">
                    <div className="w-20 h-16 squircle-sm overflow-hidden bg-[var(--monve-media-bg)] shrink-0 border border-[var(--monve-border)]">
                      <ResilientImage
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-[var(--monve-text)] truncate">
                            {item.name}
                          </h3>
                          <p className="text-xs text-[var(--monve-text-subtle)] truncate">
                            {item.size ? `Size ${item.size} · ${item.subtitle}` : item.subtitle}
                          </p>
                        </div>
                        <span className="font-mono-tabular text-sm font-medium text-[var(--monve-text)]">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="inline-flex items-center border border-[var(--monve-border)] squircle-sm">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, -1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="p-1.5 text-[var(--monve-text)] hover:opacity-70 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" aria-hidden="true" />
                          </button>
                          <span className="px-2.5 text-xs font-mono-tabular">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="p-1.5 text-[var(--monve-text)] hover:opacity-70 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" aria-hidden="true" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Remove ${item.name} from bag`}
                          className="inline-flex items-center gap-1 text-xs text-[var(--monve-text-subtle)] hover:text-red-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {items.length > 0 && step !== 'confirmed' && (
          <div className="p-6 border-t border-[var(--monve-border)] bg-[var(--monve-surface)] space-y-4">
            <div className="space-y-1.5 text-xs text-[var(--monve-text-muted)]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono-tabular text-[var(--monve-text)]">
                  {formatCurrency(totals.subtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Insured Courier</span>
                <span className="font-mono-tabular text-[var(--monve-text)]">
                  {totals.shippingFee === 0
                    ? 'Complimentary'
                    : formatCurrency(totals.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-[var(--monve-text)] pt-2 border-t border-[var(--monve-border)]">
                <span>Total</span>
                <span
                  data-testid="cart-total-amount"
                  className="font-mono-tabular"
                >
                  {formatCurrency(totals.total)}
                </span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-sm font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer"
              >
                Proceed to Checkout
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="px-4 py-3.5 squircle-btn bg-[var(--monve-btn-sec-bg)] border border-[var(--monve-border)] text-xs font-semibold text-[var(--monve-btn-sec-text)] hover:border-[var(--monve-border-strong)] cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  className="flex-1 py-3.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-sm font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer"
                >
                  Complete Order — {formatCurrency(totals.total)}
                </button>
              </div>
            )}
          </div>
        )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
