import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Minus, Plus, X } from 'lucide-react';
import { formatCurrency, validateCheckoutForm } from '../utils/cart.js';
import {
  applyCoupon,
  calculateDiscountedTotals,
  createOrderRecord,
} from '../utils/commerce.js';
import { EmptyBagMotion, OrderSuccessBadge, RollingNumber } from './ActionMotion.jsx';
import { GpsAddressButton } from './GpsAddressButton.jsx';
import { ResilientImage } from './ResilientImage.jsx';

// TODO: confirm real free-shipping threshold; set to 0 to hide the progress line.
const FREE_SHIPPING_THRESHOLD_USD = 250;

const EMPTY_FORM = {
  fullName: '',
  email: '',
  address: '',
  postalCode: '',
};

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 squircle-sm bg-[var(--monve-bg)] border border-[var(--monve-border)] text-sm text-[var(--monve-text)] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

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
  onPlaceOrder,
}) {
  const prefersReducedMotion = useReducedMotion();
  const [step, setStep] = useState('bag'); // 'bag' | 'details' | 'success'
  const [form, setForm] = useState(EMPTY_FORM);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [errors, setErrors] = useState({});
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [couponInput, setCouponInput] = useState(appliedCouponCode || '');
  const [couponMessage, setCouponMessage] = useState('');
  const [couponError, setCouponError] = useState(false);

  const drawerRef = useRef(null);
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    setCouponInput(appliedCouponCode || '');
  }, [appliedCouponCode]);

  // Reset back to Bag view when closed and reopened with new items
  useEffect(() => {
    if (isOpen && items.length > 0 && step === 'success') {
      setStep('bag');
    }
  }, [isOpen, items.length, step]);

  // Manage Escape close, focus trap, and restoring focus to the bag trigger button
  useEffect(() => {
    if (!isOpen) return undefined;

    previousFocusRef.current = document.activeElement;
    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 20);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !drawerRef.current) return;
      const focusables = Array.from(
        drawerRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
      ).filter((el) => el.offsetParent !== null);

      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey) {
        if (document.activeElement === first || !drawerRef.current.contains(document.activeElement)) {
          event.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !drawerRef.current.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  const totals = calculateDiscountedTotals(items, appliedCouponCode);
  const netSubtotal = Math.max(0, totals.subtotal - totals.discount);
  const remainingFreeShipping =
    FREE_SHIPPING_THRESHOLD_USD > 0
      ? Math.max(0, FREE_SHIPPING_THRESHOLD_USD - netSubtotal)
      : 0;
  const freeShippingProgress =
    FREE_SHIPPING_THRESHOLD_USD > 0
      ? Math.min(100, (netSubtotal / FREE_SHIPPING_THRESHOLD_USD) * 100)
      : 0;

  const handleApplyPromo = (event) => {
    event.preventDefault();
    const res = applyCoupon(couponInput, totals.subtotal);
    if (!res.valid) {
      setCouponError(true);
      setCouponMessage(res.error);
      return;
    }
    setCouponError(false);
    setCouponMessage(`${res.coupon.code} applied.`);
    onApplyCoupon?.(res.coupon.code);
  };

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleDetailsSubmit = (event) => {
    event.preventDefault();
    const validation = validateCheckoutForm(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    setErrors({});
    const order = createOrderRecord({
      items,
      address: {
        id: `addr-drawer-${Date.now()}`,
        label: 'Checkout',
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        postalCode: form.postalCode.trim(),
      },
      paymentMethod,
      totals,
    });

    setConfirmedOrder(order);
    onPlaceOrder?.(order);
    setForm(EMPTY_FORM);
    setStep('success');
  };

  const handleClose = () => {
    if (step === 'success') {
      setStep('bag');
    }
    onClose();
  };

  const headingText =
    step === 'details'
      ? 'Your details'
      : step === 'success'
      ? 'Order confirmed'
      : `Bag (${totals.itemCount})`;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="monve-bag-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={headingText}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
          className="fixed inset-0 z-50 flex justify-end"
          style={{ backgroundColor: 'var(--monve-overlay)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
        >
          <motion.div
            ref={drawerRef}
            data-testid="cart-drawer"
            initial={prefersReducedMotion ? { x: 0 } : { x: '100%' }}
            animate={{ x: 0 }}
            exit={prefersReducedMotion ? { x: 0, opacity: 0 } : { x: '100%' }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.25,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="w-full max-w-md bg-[var(--monve-surface)] text-[var(--monve-text)] h-full flex flex-col border-l border-[var(--monve-border)]"
          >
            {/* Header — sentence case, no icon */}
            <div className="px-6 py-5 border-b border-[var(--monve-border)] flex items-center justify-between gap-4 shrink-0">
              <h2 className="font-serif-display text-2xl font-medium text-[var(--monve-text)]">
                {step === 'bag' ? (
                  <span className="inline-flex items-center gap-1">
                    <span>Bag</span>
                    <span className="inline-flex items-center">
                      (<RollingNumber value={totals.itemCount} />)
                    </span>
                  </span>
                ) : (
                  headingText
                )}
              </h2>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={handleClose}
                aria-label="Close bag"
                className="w-9 h-9 squircle-sm flex items-center justify-center text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Step switcher bar (Bag / Your details) — plain text only, no numbered circles */}
            {step !== 'success' && items.length > 0 && (
              <div className="px-6 py-3 border-b border-[var(--monve-border)] flex items-center justify-between text-xs shrink-0">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setStep('bag')}
                    className={`cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)] ${
                      step === 'bag'
                        ? 'text-[var(--monve-text)] font-medium'
                        : 'text-[var(--monve-text-muted)] hover:text-[var(--monve-text)]'
                    }`}
                  >
                    Bag
                  </button>
                  <span className="text-[var(--monve-border-strong)]" aria-hidden="true">/</span>
                  <button
                    type="button"
                    onClick={() => setStep('details')}
                    className={`cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)] ${
                      step === 'details'
                        ? 'text-[var(--monve-text)] font-medium'
                        : 'text-[var(--monve-text-muted)] hover:text-[var(--monve-text)]'
                    }`}
                  >
                    Your details
                  </button>
                </div>

                {step === 'details' && (
                  <button
                    type="button"
                    onClick={() => setStep('bag')}
                    className="text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] underline underline-offset-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)]"
                  >
                    Back to bag
                  </button>
                )}
              </div>
            )}

            {/* Main Scrollable Content */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden px-6 py-6">
              <AnimatePresence mode="wait" initial={false}>
              {step === 'success' && confirmedOrder ? (
                <motion.div
                  key="drawer-step-success"
                  data-testid="drawer-order-success"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full flex flex-col justify-center space-y-5 py-12"
                >
                  <OrderSuccessBadge />
                  <h3 className="font-serif-display text-3xl font-medium text-[var(--monve-text)] leading-tight">
                    Thank you, order placed.
                  </h3>
                  <p className="text-sm text-[var(--monve-text-muted)]">
                    Order number: <span className="text-[var(--monve-text)]">{confirmedOrder.id}</span>
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-6 py-3 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-sm font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
                    >
                      Continue shopping
                    </button>
                    <Link
                      to={`/orders/${confirmedOrder.id}`}
                      onClick={handleClose}
                      className="text-sm text-[var(--monve-text)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)]"
                    >
                      View order
                    </Link>
                  </div>
                </motion.div>
              ) : items.length === 0 ? (
                <motion.div
                  key="drawer-step-empty"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full flex flex-col justify-center space-y-5 py-12"
                >
                  <EmptyBagMotion />
                  <h3 className="font-serif-display text-3xl font-medium text-[var(--monve-text)]">
                    Your bag is empty
                  </h3>
                  <p className="text-sm text-[var(--monve-text-muted)] max-w-[30ch] leading-relaxed">
                    Add footwear, apparel, audio or gaming hardware from the shop.
                  </p>
                  <div className="pt-1">
                    <Link
                      to="/shop"
                      onClick={handleClose}
                      className="inline-flex items-center px-6 py-3 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-sm font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
                    >
                      Continue shopping
                    </Link>
                  </div>
                  <div className="pt-2 flex flex-wrap items-center gap-5 text-sm text-[var(--monve-text-muted)]">
                    <Link
                      to="/shop/shoes"
                      onClick={handleClose}
                      className="hover:text-[var(--monve-text)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)]"
                    >
                      Footwear
                    </Link>
                    <Link
                      to="/shop/clothes"
                      onClick={handleClose}
                      className="hover:text-[var(--monve-text)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)]"
                    >
                      Apparel
                    </Link>
                    <Link
                      to="/shop/audio"
                      onClick={handleClose}
                      className="hover:text-[var(--monve-text)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)]"
                    >
                      Audio
                    </Link>
                    <Link
                      to="/shop/gaming"
                      onClick={handleClose}
                      className="hover:text-[var(--monve-text)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)]"
                    >
                      Gaming
                    </Link>
                  </div>
                </motion.div>
              ) : step === 'bag' ? (
                <motion.ul
                  key="drawer-step-bag"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -10 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="divide-y divide-[var(--monve-border)]"
                >
                  <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <motion.li
                      key={item.key}
                      layout={!prefersReducedMotion}
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, x: -24, height: 0, paddingTop: 0, paddingBottom: 0, overflow: 'hidden' }
                      }
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="py-5 first:pt-0 flex gap-4"
                    >
                      <Link
                        to={`/product/${item.productId}`}
                        onClick={handleClose}
                        className="w-16 h-20 squircle-media bg-[var(--monve-media-bg)] overflow-hidden shrink-0 block focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--monve-accent)]"
                      >
                        <ResilientImage
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover monve-cutout-blend"
                        />
                      </Link>

                      <div className="min-w-0 flex-1 flex flex-col justify-between gap-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 space-y-0.5">
                            <Link
                              to={`/product/${item.productId}`}
                              onClick={handleClose}
                              className="font-serif-display text-lg font-medium text-[var(--monve-text)] hover:underline truncate block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
                            >
                              {item.name}
                            </Link>
                            <p className="text-xs text-[var(--monve-text-muted)]">
                              {item.size ? `Size ${item.size}` : 'Standard edition'}
                            </p>
                          </div>
                          <RollingNumber
                            value={item.price * item.quantity}
                            display={formatCurrency(item.price * item.quantity)}
                            className="font-sans text-sm font-normal text-[var(--monve-text)] shrink-0"
                          />
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <div className="inline-flex items-center border border-[var(--monve-border)] squircle-sm overflow-hidden">
                            <motion.button
                              type="button"
                              whileTap={prefersReducedMotion ? undefined : { scale: 0.84 }}
                              transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                              onClick={() => onUpdateQuantity(item.key, -1)}
                              aria-label={`Decrease quantity for ${item.name}`}
                              className="w-7 h-7 flex items-center justify-center text-[var(--monve-text)] hover:opacity-70 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--monve-accent)]"
                            >
                              <Minus className="w-3 h-3" aria-hidden="true" />
                            </motion.button>
                            <RollingNumber
                              value={item.quantity}
                              className="w-7 text-center text-xs leading-none"
                            />
                            <motion.button
                              type="button"
                              whileTap={prefersReducedMotion ? undefined : { scale: 0.84 }}
                              transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                              onClick={() => onUpdateQuantity(item.key, 1)}
                              aria-label={`Increase quantity for ${item.name}`}
                              className="w-7 h-7 flex items-center justify-center text-[var(--monve-text)] hover:opacity-70 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--monve-accent)]"
                            >
                              <Plus className="w-3 h-3" aria-hidden="true" />
                            </motion.button>
                          </div>

                          <div className="flex items-center gap-4 text-xs">
                            {onSaveForLater && (
                              <button
                                type="button"
                                onClick={() => onSaveForLater(item)}
                                className="text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
                              >
                                Save
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              className="text-[var(--monve-text-muted)] hover:text-[var(--monve-danger)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.li>
                  ))}
                  </AnimatePresence>
                </motion.ul>
              ) : (
                <motion.form
                  key="drawer-step-details"
                  id="drawer-details-form"
                  onSubmit={handleDetailsSubmit}
                  noValidate
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 12 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-4"
                >
                  <div className="space-y-1.5">
                    <label
                      htmlFor="drawer-full-name"
                      className="block text-xs font-medium text-[var(--monve-text)]"
                    >
                      Full name
                    </label>
                    <input
                      id="drawer-full-name"
                      type="text"
                      value={form.fullName}
                      onChange={(e) => handleFieldChange('fullName', e.target.value)}
                      className={INPUT_CLASS}
                    />
                    {errors.fullName && (
                      <p className="text-xs text-[var(--monve-danger)]">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="drawer-email"
                      className="block text-xs font-medium text-[var(--monve-text)]"
                    >
                      Email address
                    </label>
                    <input
                      id="drawer-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => handleFieldChange('email', e.target.value)}
                      className={INPUT_CLASS}
                    />
                    {errors.email && (
                      <p className="text-xs text-[var(--monve-danger)]">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="drawer-address"
                        className="block text-xs font-medium text-[var(--monve-text)]"
                      >
                        Street address
                      </label>
                    </div>
                    <GpsAddressButton
                      testId="drawer-gps-btn"
                      onDetected={(detected) => {
                        const streetLine = [detected.address, detected.city, detected.state]
                          .filter(Boolean)
                          .join(', ');
                        setForm((prev) => ({
                          ...prev,
                          address: streetLine || prev.address,
                          postalCode: detected.postalCode || prev.postalCode,
                        }));
                        setErrors((prev) => ({ ...prev, address: '', postalCode: '' }));
                      }}
                    />
                    <input
                      id="drawer-address"
                      type="text"
                      value={form.address}
                      onChange={(e) => handleFieldChange('address', e.target.value)}
                      className={INPUT_CLASS}
                    />
                    {errors.address && (
                      <p className="text-xs text-[var(--monve-danger)]">
                        {errors.address}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="drawer-postal"
                      className="block text-xs font-medium text-[var(--monve-text)]"
                    >
                      Postal code
                    </label>
                    <input
                      id="drawer-postal"
                      type="text"
                      value={form.postalCode}
                      onChange={(e) => handleFieldChange('postalCode', e.target.value)}
                      className={INPUT_CLASS}
                    />
                    {errors.postalCode && (
                      <p className="text-xs text-[var(--monve-danger)]">
                        {errors.postalCode}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2 pt-1">
                    <span className="block text-xs font-medium text-[var(--monve-text)]">
                      Payment method
                    </span>
                    <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Payment method">
                      {['UPI', 'Cash on Delivery'].map((method) => {
                        const active = paymentMethod === method;
                        return (
                          <button
                            key={method}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setPaymentMethod(method)}
                            className={`px-3 py-2.5 squircle-btn text-xs font-medium border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] border-transparent'
                                : 'bg-[var(--monve-bg)] text-[var(--monve-text)] border-[var(--monve-border)] hover:border-[var(--monve-border-strong)]'
                            }`}
                          >
                            {method}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </motion.form>
              )}
              </AnimatePresence>
            </div>

            {/* Sticky Bottom Area */}
            {step !== 'success' && items.length > 0 && (
              <div className="px-6 py-5 border-t border-[var(--monve-border)] bg-[var(--monve-surface)] space-y-4 shrink-0">
                {step === 'bag' && (
                  <>
                    {/* Optional free-shipping progress line (hidden when threshold is 0) */}
                    {FREE_SHIPPING_THRESHOLD_USD > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs text-[var(--monve-text-muted)]">
                          {remainingFreeShipping === 0
                            ? 'Free shipping applies to this order.'
                            : `You are ${formatCurrency(remainingFreeShipping)} away from free shipping`}
                        </p>
                        <div className="h-[2px] w-full bg-[var(--monve-border)] overflow-hidden">
                          <div
                            className="h-full bg-[var(--monve-accent)] transition-[width] duration-300"
                            style={{ width: `${freeShippingProgress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Promo code input with visible label */}
                    <form onSubmit={handleApplyPromo} className="space-y-1.5">
                      <label
                        htmlFor="bag-coupon-input"
                        className="block text-xs text-[var(--monve-text-muted)]"
                      >
                        Promo code
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="bag-coupon-input"
                          data-testid="bag-coupon-input"
                          type="text"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          className="flex-1 px-3 py-2 squircle-sm bg-[var(--monve-bg)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
                        />
                        {appliedCouponCode ? (
                          <button
                            type="button"
                            onClick={() => {
                              onClearCoupon?.();
                              setCouponInput('');
                              setCouponMessage('Promo code removed.');
                              setCouponError(false);
                            }}
                            className="px-3.5 py-2 squircle-btn border border-[var(--monve-border-strong)] text-xs font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
                          >
                            Remove
                          </button>
                        ) : (
                          <button
                            type="submit"
                            data-testid="bag-coupon-apply-btn"
                            className="px-3.5 py-2 squircle-btn border border-[var(--monve-border-strong)] text-xs font-medium cursor-pointer hover:border-[var(--monve-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
                          >
                            Apply
                          </button>
                        )}
                      </div>
                      {couponMessage && (
                        <p
                          data-testid="bag-coupon-feedback"
                          className={`text-xs ${
                            couponError
                              ? 'text-[var(--monve-danger)]'
                              : 'text-[var(--monve-accent)]'
                          }`}
                        >
                          {couponMessage}
                        </p>
                      )}
                    </form>
                  </>
                )}

                <div className="space-y-1.5 text-sm">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[var(--monve-text)]">Subtotal</span>
                    <span
                      data-testid="cart-total-amount"
                      className="font-sans font-normal tabular-nums text-[var(--monve-text)]"
                    >
                      <RollingNumber
                        value={netSubtotal}
                        display={formatCurrency(netSubtotal)}
                      />
                    </span>
                  </div>
                  {totals.discount > 0 && (
                    <div className="flex items-baseline justify-between text-xs text-[var(--monve-accent)]">
                      <span>Discount ({totals.appliedCoupon?.code})</span>
                      <span className="tabular-nums">
                        −{formatCurrency(totals.discount)}
                      </span>
                    </div>
                  )}
                  {/* TODO: confirm real shipping and tax calculation policy. */}
                  <p className="text-xs text-[var(--monve-text-muted)]">
                    Shipping and taxes are calculated at checkout
                  </p>
                </div>

                {step === 'bag' ? (
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      data-testid="proceed-checkout-btn"
                      onClick={() => setStep('details')}
                      className="w-full py-3.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-sm font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
                    >
                      Continue to checkout
                    </button>
                    <Link
                      to="/checkout"
                      onClick={handleClose}
                      className="block text-center text-xs text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
                    >
                      Open full checkout page
                    </Link>
                  </div>
                ) : (
                  <button
                    type="submit"
                    form="drawer-details-form"
                    data-testid="drawer-place-order-btn"
                    className="w-full py-3.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-sm font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
                  >
                    Place order
                  </button>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
