import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Check,
  Lock,
  MapPin,
  Plus,
  ShieldCheck,
  Smartphone,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react';
import { GpsAddressButton } from '../components/GpsAddressButton.jsx';
import { UpiDemoQr, UpiPaymentPanel } from '../components/UpiPaymentPanel.jsx';
import { formatCurrency } from '../utils/cart.js';
import {
  applyCoupon,
  calculateDiscountedTotals,
  createOrderRecord,
  estimateDeliveryByPincode,
} from '../utils/commerce.js';
import {
  describeUpiSelection,
  formatCountdown,
  isValidUpiId,
} from '../utils/upi.js';
import { ResilientImage } from '../components/ResilientImage.jsx';

const PAYMENT_METHODS = [
  {
    id: 'UPI',
    label: 'UPI',
    hint: 'Google Pay, PhonePe, Paytm, BHIM, UPI ID or QR scan (demo mode)',
    icon: Smartphone,
  },
  {
    id: 'Cash on Delivery',
    label: 'Cash on Delivery',
    hint: 'Pay with cash or UPI when your order arrives at your doorstep',
    icon: Truck,
  },
];

const EMPTY_ADDRESS = {
  label: 'Home',
  fullName: '',
  phone: '',
  email: '',
  address: '',
  city: '',
  state: '',
  postalCode: '',
};

export default function CheckoutPage({
  cartItems,
  addresses,
  appliedCouponCode,
  onApplyCoupon,
  onClearCoupon,
  onSaveAddress,
  onDeleteAddress,
  onPlaceOrder,
}) {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [selectedAddressId, setSelectedAddressId] = useState(
    addresses.find((a) => a.isDefault)?.id || addresses[0]?.id || ''
  );
  const [addingAddress, setAddingAddress] = useState(addresses.length === 0);
  const [newAddress, setNewAddress] = useState(EMPTY_ADDRESS);
  const [addressError, setAddressError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0].id);
  const [upiMode, setUpiMode] = useState('apps'); // 'apps' | 'id' | 'qr'
  const [selectedUpiAppId, setSelectedUpiAppId] = useState('gpay');
  const [upiId, setUpiId] = useState('');
  const [upiVerified, setUpiVerified] = useState(false);
  const [upiAwaitingApproval, setUpiAwaitingApproval] = useState(false);
  const [upiApprovalSeconds, setUpiApprovalSeconds] = useState(300);
  const [paymentError, setPaymentError] = useState('');
  const [couponInput, setCouponInput] = useState(appliedCouponCode || '');
  const [couponFeedback, setCouponFeedback] = useState('');
  const submittingRef = useRef(false);

  // Countdown while simulating UPI collect/approval request
  useEffect(() => {
    if (!upiAwaitingApproval || upiApprovalSeconds <= 0) return undefined;
    const timer = window.setTimeout(() => {
      setUpiApprovalSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [upiAwaitingApproval, upiApprovalSeconds]);

  const totals = calculateDiscountedTotals(cartItems, appliedCouponCode);
  const selectedAddress =
    addresses.find((a) => a.id === selectedAddressId) || addresses[0] || null;
  const selectedDeliveryEta = selectedAddress?.postalCode
    ? estimateDeliveryByPincode(selectedAddress.postalCode)
    : null;

  if (cartItems.length === 0) {
    return (
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-24 text-center space-y-4">
        <h1 className="font-serif-display text-4xl font-semibold">
          Your bag is empty.
        </h1>
        <p className="text-sm text-[var(--monve-text-muted)]">
          Add footwear, apparel, or audio pieces before checking out.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center px-6 py-3 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold"
        >
          Browse collection
        </Link>
      </div>
    );
  }

  const handleSaveNewAddress = (event) => {
    event.preventDefault();
    if (
      newAddress.fullName.trim().length < 2 ||
      newAddress.address.trim().length < 6 ||
      newAddress.postalCode.trim().length < 3
    ) {
      setAddressError('Please fill in name, street address, and postal code.');
      return;
    }
    setAddressError('');
    const created = {
      ...newAddress,
      id: `addr-${Date.now()}`,
      isDefault: addresses.length === 0,
    };
    onSaveAddress(created);
    setSelectedAddressId(created.id);
    setNewAddress(EMPTY_ADDRESS);
    setAddingAddress(false);
  };

  const handleApplyCouponSubmit = (event) => {
    event.preventDefault();
    const res = applyCoupon(couponInput, totals.subtotal);
    if (!res.valid) {
      setCouponFeedback(res.error);
      return;
    }
    onApplyCoupon(res.coupon.code);
    setCouponFeedback(`Applied ${res.coupon.code} — ${res.coupon.description}`);
  };

  const handleGpsAddressDetected = (detected) => {
    setNewAddress((prev) => ({
      ...prev,
      address: detected.address || prev.address,
      city: detected.city || prev.city,
      state: detected.state || prev.state,
      postalCode: detected.postalCode || prev.postalCode,
    }));
    setAddressError('');
  };

  const paymentLabel =
    paymentMethod === 'UPI'
      ? describeUpiSelection({
          upiMode,
          selectedAppId: selectedUpiAppId,
          upiId,
        })
      : paymentMethod;

  const handleContinueToReview = () => {
    if (paymentMethod === 'UPI' && upiMode === 'id') {
      if (!isValidUpiId(upiId)) {
        setPaymentError('Enter a valid UPI ID such as name@okaxis, or switch to UPI apps / Scan QR.');
        return;
      }
    }
    if (
      paymentMethod === 'Cash on Delivery' &&
      selectedDeliveryEta?.valid &&
      !selectedDeliveryEta.codEligible
    ) {
      setPaymentError('Cash on Delivery is unavailable for this postal code. Select UPI instead.');
      return;
    }
    setPaymentError('');
    setUpiAwaitingApproval(false);
    setStep(3);
  };

  const finalizeOrder = async () => {
    if (!selectedAddress || submittingRef.current) return;
    submittingRef.current = true;
    const order = createOrderRecord({
      items: cartItems,
      address: selectedAddress,
      paymentMethod: paymentLabel,
      totals,
    });
    try {
      const placed = await onPlaceOrder(order);
      if (placed?.id) {
        navigate(`/orders/${placed.id}`);
      } else {
        submittingRef.current = false;
        setUpiAwaitingApproval(false);
      }
    } catch {
      submittingRef.current = false;
      setUpiAwaitingApproval(false);
    }
  };

  const handleConfirmOrder = async () => {
    if (!selectedAddress || submittingRef.current) return;
    if (paymentMethod === 'UPI' && !upiAwaitingApproval) {
      setUpiApprovalSeconds(300);
      setUpiAwaitingApproval(true);
      return;
    }
    await finalizeOrder();
  };

  return (
    <div className="bg-[var(--monve-bg)] text-[var(--monve-text)] min-h-[75vh]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 py-10 lg:py-14 space-y-10">
        {/* Header + 3-Step Indicator */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[var(--monve-border)]">
          <h1 className="font-serif-display text-4xl font-semibold">
            Checkout
          </h1>

          <ol className="flex items-center gap-3 text-xs tabular-nums">
            {[
              { id: 1, label: 'Address' },
              { id: 2, label: 'Payment' },
              { id: 3, label: 'Review' },
            ].map((item, idx) => {
              const active = step === item.id;
              const done = step > item.id;
              return (
                <li key={item.id} className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => item.id <= step && setStep(item.id)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 squircle-sm border cursor-pointer ${
                      active
                        ? 'bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] border-transparent'
                        : done
                        ? 'bg-[var(--monve-surface)] border-[var(--monve-accent)] text-[var(--monve-text)]'
                        : 'bg-[var(--monve-surface)] border-[var(--monve-border)] text-[var(--monve-text-subtle)]'
                    }`}
                  >
                    {done ? <Check className="w-3 h-3" aria-hidden="true" /> : <span>{item.id}</span>}
                    <span>{item.label}</span>
                  </button>
                  {idx < 2 && <span className="text-[var(--monve-border-strong)]">—</span>}
                </li>
              );
            })}
          </ol>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Active Step */}
          <div className="lg:col-span-7 space-y-6">
            {step === 1 && (
              <div className="p-6 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[var(--monve-accent)]" aria-hidden="true" />
                    <h2 className="font-display text-lg font-semibold">Saved Addresses</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAddingAddress((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--monve-accent)] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{addingAddress ? 'Cancel' : 'Add Address'}</span>
                  </button>
                </div>

                {addingAddress && (
                  <form
                    onSubmit={handleSaveNewAddress}
                    className="p-5 squircle-card bg-[var(--monve-bg)] border border-[var(--monve-border-strong)] space-y-3"
                  >
                    <GpsAddressButton
                      testId="checkout-gps-btn"
                      onDetected={handleGpsAddressDetected}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label htmlFor="checkout-addr-label" className="block text-xs font-medium text-[var(--monve-text)]">
                          Address label
                        </label>
                        <input
                          id="checkout-addr-label"
                          name="addressLabel"
                          type="text"
                          value={newAddress.label}
                          onChange={(e) => setNewAddress((a) => ({ ...a, label: e.target.value }))}
                          className="w-full px-3.5 py-2 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="checkout-addr-name" className="block text-xs font-medium text-[var(--monve-text)]">
                          Full name
                        </label>
                        <input
                          id="checkout-addr-name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          required
                          value={newAddress.fullName}
                          onChange={(e) => setNewAddress((a) => ({ ...a, fullName: e.target.value }))}
                          className="w-full px-3.5 py-2 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="checkout-addr-phone" className="block text-xs font-medium text-[var(--monve-text)]">
                          Phone number
                        </label>
                        <input
                          id="checkout-addr-phone"
                          name="tel"
                          type="tel"
                          autoComplete="tel"
                          value={newAddress.phone}
                          onChange={(e) => setNewAddress((a) => ({ ...a, phone: e.target.value }))}
                          className="w-full px-3.5 py-2 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="checkout-addr-email" className="block text-xs font-medium text-[var(--monve-text)]">
                          Email address
                        </label>
                        <input
                          id="checkout-addr-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          value={newAddress.email}
                          onChange={(e) => setNewAddress((a) => ({ ...a, email: e.target.value }))}
                          className="w-full px-3.5 py-2 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="checkout-addr-street" className="block text-xs font-medium text-[var(--monve-text)]">
                        Street address
                      </label>
                      <textarea
                        id="checkout-addr-street"
                        name="street-address"
                        rows={2}
                        autoComplete="street-address"
                        required
                        value={newAddress.address}
                        onChange={(e) => setNewAddress((a) => ({ ...a, address: e.target.value }))}
                        className="w-full px-3.5 py-2 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)] resize-y"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label htmlFor="checkout-addr-city" className="block text-xs font-medium text-[var(--monve-text)]">
                          City
                        </label>
                        <input
                          id="checkout-addr-city"
                          name="address-level2"
                          type="text"
                          autoComplete="address-level2"
                          value={newAddress.city}
                          onChange={(e) => setNewAddress((a) => ({ ...a, city: e.target.value }))}
                          className="w-full px-3.5 py-2 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="checkout-addr-state" className="block text-xs font-medium text-[var(--monve-text)]">
                          State
                        </label>
                        <input
                          id="checkout-addr-state"
                          name="address-level1"
                          type="text"
                          autoComplete="address-level1"
                          value={newAddress.state}
                          onChange={(e) => setNewAddress((a) => ({ ...a, state: e.target.value }))}
                          className="w-full px-3.5 py-2 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="checkout-addr-postal" className="block text-xs font-medium text-[var(--monve-text)]">
                          Postal / Pincode
                        </label>
                        <input
                          id="checkout-addr-postal"
                          name="postal-code"
                          type="text"
                          autoComplete="postal-code"
                          required
                          value={newAddress.postalCode}
                          onChange={(e) => setNewAddress((a) => ({ ...a, postalCode: e.target.value }))}
                          className="w-full px-3.5 py-2 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs tabular-nums text-[var(--monve-text)]"
                        />
                      </div>
                    </div>
                    {addressError && (
                      <p className="text-xs text-[var(--monve-danger)]">{addressError}</p>
                    )}
                    <button
                      type="submit"
                      className="px-5 py-2.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold cursor-pointer"
                    >
                      Save &amp; Select Address
                    </button>
                  </form>
                )}

                <div className="space-y-3">
                  {addresses.map((addr) => {
                    const isSelected = selectedAddress?.id === addr.id;
                    return (
                      <div
                        key={addr.id}
                        onClick={() => setSelectedAddressId(addr.id)}
                        className={`p-4 squircle-card border cursor-pointer flex items-start justify-between gap-4 transition-colors ${
                          isSelected
                            ? 'bg-[var(--monve-bg)] border-[var(--monve-accent)]'
                            : 'bg-[var(--monve-bg)]/50 border-[var(--monve-border)] hover:border-[var(--monve-border-strong)]'
                        }`}
                      >
                        <div className="space-y-1 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs text-[var(--monve-accent)]">
                              {addr.label}
                            </span>
                            <span className="font-semibold text-[var(--monve-text)]">
                              {addr.fullName}
                            </span>
                          </div>
                          <p className="text-[var(--monve-text-muted)]">
                            {addr.address}
                            {addr.city ? `, ${addr.city}` : ''}
                            {addr.state ? `, ${addr.state}` : ''} — {addr.postalCode}
                          </p>
                          {addr.phone && (
                            <p className="tabular-nums text-[var(--monve-text-subtle)]">
                              {addr.phone}
                            </p>
                          )}
                          {isSelected && selectedDeliveryEta?.valid && (
                            <p
                              data-testid="checkout-address-eta"
                              className="pt-1 text-[var(--monve-text)] font-medium"
                            >
                              Estimated delivery {selectedDeliveryEta.etaLabel} ({selectedDeliveryEta.zone})
                            </p>
                          )}
                        </div>
                        {addresses.length > 1 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteAddress(addr.id);
                            }}
                            aria-label={`Delete ${addr.label} address`}
                            className="p-2 text-[var(--monve-text-subtle)] hover:text-[var(--monve-danger)] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={!selectedAddress}
                  onClick={() => setStep(2)}
                  className="w-full py-3.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-sm font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer disabled:opacity-50"
                >
                  Continue to Payment
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="p-6 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] space-y-5">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[var(--monve-accent)]" aria-hidden="true" />
                  <h2 className="font-display text-lg font-semibold">
                    Payment Method (Demo Safe)
                  </h2>
                </div>

                <div className="space-y-3">
                  {PAYMENT_METHODS.map((pm) => {
                    const Icon = pm.icon;
                    const active = paymentMethod === pm.id;
                    const codBlocked =
                      pm.id === 'Cash on Delivery' &&
                      selectedDeliveryEta?.valid &&
                      !selectedDeliveryEta.codEligible;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        data-testid={`payment-option-${pm.id === 'UPI' ? 'upi' : 'cod'}`}
                        onClick={() => {
                          setPaymentMethod(pm.id);
                          setPaymentError('');
                        }}
                        className={`w-full p-4 squircle-card border text-left flex items-center gap-4 cursor-pointer transition-colors ${
                          active
                            ? 'bg-[var(--monve-bg)] border-[var(--monve-accent)]'
                            : 'bg-[var(--monve-bg)]/50 border-[var(--monve-border)] hover:border-[var(--monve-border-strong)]'
                        }`}
                      >
                        <div className="w-10 h-10 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4 text-[var(--monve-accent)]" aria-hidden="true" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[var(--monve-text)]">
                            {pm.label}
                          </p>
                          <p className="text-xs text-[var(--monve-text-muted)]">
                            {codBlocked
                              ? 'Unavailable for this postal code — choose UPI instead'
                              : pm.hint}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {paymentMethod === 'UPI' && (
                  <UpiPaymentPanel
                    upiMode={upiMode}
                    onChangeUpiMode={setUpiMode}
                    selectedAppId={selectedUpiAppId}
                    onSelectAppId={setSelectedUpiAppId}
                    upiId={upiId}
                    onChangeUpiId={setUpiId}
                    upiVerified={upiVerified}
                    onChangeUpiVerified={setUpiVerified}
                    totalAmount={totals.total}
                    onClearError={() => setPaymentError('')}
                  />
                )}

                {paymentError && (
                  <p role="alert" className="text-xs text-[var(--monve-danger)]">
                    {paymentError}
                  </p>
                )}

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-5 py-3.5 squircle-btn bg-[var(--monve-btn-sec-bg)] border border-[var(--monve-border)] text-sm font-semibold cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    data-testid="checkout-review-btn"
                    onClick={handleContinueToReview}
                    className="flex-1 py-3.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-sm font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer"
                  >
                    Review Order
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="p-6 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] space-y-6">
                <h2 className="font-display text-lg font-semibold">
                  Final Order Review
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 squircle-card bg-[var(--monve-bg)] border border-[var(--monve-border)] space-y-1">
                    <p className="text-xs text-[var(--monve-accent)]">
                      Shipping to
                    </p>
                    <p className="font-semibold">{selectedAddress?.fullName}</p>
                    <p className="text-[var(--monve-text-muted)]">
                      {selectedAddress?.address}, {selectedAddress?.city}{' '}
                      {selectedAddress?.postalCode}
                    </p>
                    {selectedDeliveryEta?.valid && (
                      <p
                        data-testid="checkout-review-eta"
                        className="pt-1 text-[var(--monve-text)] font-medium"
                      >
                        Estimated delivery {selectedDeliveryEta.etaLabel}
                      </p>
                    )}
                  </div>
                  <div className="p-4 squircle-card bg-[var(--monve-bg)] border border-[var(--monve-border)] space-y-1">
                    <p className="text-xs text-[var(--monve-accent)]">
                      Payment method
                    </p>
                    <p className="font-semibold">{paymentLabel}</p>
                    <p className="text-[var(--monve-text-muted)]">
                      {paymentMethod === 'Cash on Delivery'
                        ? 'Pay with cash or UPI upon delivery.'
                        : 'Demo UPI confirmation with idempotency lock.'}
                    </p>
                  </div>
                </div>

                {upiAwaitingApproval && paymentMethod === 'UPI' ? (
                  <div
                    data-testid="upi-approval-panel"
                    className="p-5 squircle-card bg-[var(--monve-bg)] border border-[var(--monve-text)] space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <h3 className="text-sm font-semibold text-[var(--monve-text)]">
                          Waiting for UPI approval
                        </h3>
                        <p className="text-xs text-[var(--monve-text-muted)]">
                          Complete {formatCurrency(totals.total)} via {paymentLabel}
                        </p>
                      </div>
                      <span
                        data-testid="upi-approval-timer"
                        className="text-xs tabular-nums font-medium text-[var(--monve-text)]"
                      >
                        {upiApprovalSeconds > 0
                          ? `Expires in ${formatCountdown(upiApprovalSeconds)}`
                          : 'Session expired'}
                      </span>
                    </div>

                    {upiMode === 'qr' && (
                      <div className="flex justify-center py-2">
                        <UpiDemoQr amount={totals.total} refCode="MONVE-APPROVE" size={168} />
                      </div>
                    )}

                    <p className="text-xs text-[var(--monve-text-subtle)]">
                      Demo simulation: click approve below to mimic confirming the request in your UPI app. No real money is debited.
                    </p>

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setUpiAwaitingApproval(false)}
                        className="px-5 py-3 squircle-btn bg-[var(--monve-btn-sec-bg)] border border-[var(--monve-border)] text-xs font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        data-testid="upi-approve-demo-btn"
                        disabled={upiApprovalSeconds <= 0}
                        onClick={finalizeOrder}
                        className="flex-1 py-3 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer disabled:opacity-50"
                      >
                        Approve payment (demo)
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="px-5 py-3.5 squircle-btn bg-[var(--monve-btn-sec-bg)] border border-[var(--monve-border)] text-sm font-semibold cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      data-testid="place-order-btn"
                      onClick={handleConfirmOrder}
                      className="flex-1 py-3.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-sm font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer"
                    >
                      {paymentMethod === 'UPI'
                        ? `Pay ${formatCurrency(totals.total)} with UPI`
                        : `Place Order — ${formatCurrency(totals.total)}`}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Order Summary & Promo Code */}
          <aside className="lg:col-span-5 p-6 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] space-y-5 lg:sticky lg:top-[96px]">
            <h2 className="font-display text-lg font-semibold">
              Order Summary ({totals.itemCount})
            </h2>

            <ul className="divide-y divide-[var(--monve-border)] max-h-[280px] overflow-y-auto pr-1">
              {cartItems.map((item) => (
                <li key={item.key} className="py-3 flex gap-3 items-center">
                  <div className="w-16 h-14 squircle-sm bg-[var(--monve-media-bg)] overflow-hidden shrink-0">
                    <ResilientImage
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold truncate">{item.name}</p>
                    <p className="text-[11px] tabular-nums text-[var(--monve-text-subtle)]">
                      {item.size ? `Size ${item.size}, ` : ''}Qty {item.quantity}
                    </p>
                  </div>
                  <span className="text-xs tabular-nums font-semibold">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            {/* Promo Code Form */}
            <form onSubmit={handleApplyCouponSubmit} className="space-y-2 pt-3 border-t border-[var(--monve-border)]">
              <label
                htmlFor="checkout-coupon-input"
                className="flex items-center gap-1.5 text-[11px] tabular-nums text-[var(--monve-text-subtle)]"
              >
                <Tag className="w-3.5 h-3.5 text-[var(--monve-accent)]" aria-hidden="true" />
                <span>Promo code (MONVE10, WELCOME50, ARCHIVE15)</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="checkout-coupon-input"
                  name="couponCode"
                  type="text"
                  autoComplete="off"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  className="flex-1 px-3 py-2 squircle-sm bg-[var(--monve-bg)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                />
                {appliedCouponCode ? (
                  <button
                    type="button"
                    onClick={() => {
                      onClearCoupon();
                      setCouponInput('');
                      setCouponFeedback('Promo removed.');
                    }}
                    className="px-4 py-2 squircle-sm border border-[var(--monve-border-strong)] text-xs font-semibold cursor-pointer"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="px-4 py-2 squircle-sm bg-[var(--monve-btn-sec-bg)] border border-[var(--monve-border-strong)] text-xs font-semibold cursor-pointer"
                  >
                    Apply
                  </button>
                )}
              </div>
              {couponFeedback && (
                <p className="text-[11px] text-[var(--monve-accent)]">{couponFeedback}</p>
              )}
            </form>

            <div className="space-y-2 pt-3 border-t border-[var(--monve-border)] text-sm">
              <div className="flex justify-between text-[var(--monve-text-muted)]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatCurrency(totals.subtotal)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-[var(--monve-accent)]">
                  <span>Discount ({totals.appliedCoupon?.code})</span>
                  <span className="tabular-nums">−{formatCurrency(totals.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[var(--monve-text-muted)]">
                <span>Insured Courier</span>
                <span className="tabular-nums">
                  {totals.shippingFee === 0 ? 'Free' : formatCurrency(totals.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold pt-2 border-t border-[var(--monve-border)]">
                <span>Total</span>
                <span className="tabular-nums">{formatCurrency(totals.total)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-[var(--monve-text-subtle)]">
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--monve-accent)] shrink-0" aria-hidden="true" />
              <span>Demo storefront — no real payment is processed.</span>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
