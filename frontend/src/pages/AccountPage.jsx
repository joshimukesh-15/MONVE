import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Heart,
  MapPin,
  Package,
  Plus,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import { GpsAddressButton } from '../components/GpsAddressButton.jsx';

const EMPTY_FORM = {
  label: 'Home',
  fullName: '',
  phone: '',
  email: '',
  address: '',
  city: '',
  state: '',
  postalCode: '',
};

export default function AccountPage({
  session,
  onSignOut,
  addresses,
  ordersCount,
  wishlistCount,
  onSaveAddress,
  onSetDefaultAddress,
  onDeleteAddress,
}) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  if (!session) {
    return (
      <div className="bg-[var(--monve-bg)] text-[var(--monve-text)] min-h-[70vh] flex items-center justify-center px-6 py-24">
        <div className="max-w-md text-center space-y-5">
          <h1 className="font-serif-display text-4xl font-semibold">
            Sign in to view your account
          </h1>
          <p className="text-sm text-[var(--monve-text-muted)]">
            Track orders, manage saved addresses and sync your wishlist.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/login"
              state={{ from: '/account' }}
              className="px-6 py-3 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-sm font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors"
            >
              Sign in
            </Link>
            <Link
              to="/signup"
              state={{ from: '/account' }}
              className="px-6 py-3 squircle-btn border border-[var(--monve-border)] text-sm font-medium hover:border-[var(--monve-accent)] transition-colors"
            >
              Create account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.fullName.trim() || !form.address.trim() || !form.postalCode.trim()) {
      return;
    }
    onSaveAddress({
      ...form,
      id: `addr-${Date.now()}`,
      isDefault: addresses.length === 0,
    });
    setForm(EMPTY_FORM);
    setShowForm(false);
  };

  return (
    <div className="bg-[var(--monve-bg)] text-[var(--monve-text)] min-h-[75vh]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 py-12 lg:py-16 space-y-10">
        {/* Profile Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[var(--monve-border)]">
          <div className="space-y-1.5">
            <h1
              data-testid="account-user-name"
              className="font-serif-display text-4xl font-semibold"
            >
              {session.fullName}
            </h1>
            <p className="text-xs text-[var(--monve-text-muted)]">
              {session.email}
              {session.phone ? `, ${session.phone}` : ''}
              {session.role === 'admin' ? ' — Administrator' : ''}
            </p>
          </div>

          <button
            type="button"
            data-testid="sign-out-btn"
            onClick={onSignOut}
            className="px-5 py-2.5 squircle-btn border border-[var(--monve-border-strong)] text-xs font-semibold text-[var(--monve-text)] hover:border-[var(--monve-danger)] hover:text-[var(--monve-danger)] transition-colors cursor-pointer self-start md:self-auto"
          >
            Sign out
          </button>
        </div>

        {/* Summary Cards */}
        <div
          className={`grid grid-cols-1 gap-5 ${
            session.role === 'admin' ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
          }`}
        >
          <Link
            to="/orders"
            className="p-5 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] hover:border-[var(--monve-accent)] transition-colors space-y-2"
          >
            <Package className="w-4 h-4 text-[var(--monve-accent)]" aria-hidden="true" />
            <p className="tabular-nums text-3xl font-semibold">{ordersCount}</p>
            <p className="text-xs text-[var(--monve-text-muted)]">Orders and tracking</p>
          </Link>

          <Link
            to="/wishlist"
            className="p-5 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] hover:border-[var(--monve-accent)] transition-colors space-y-2"
          >
            <Heart className="w-4 h-4 text-[var(--monve-accent)]" aria-hidden="true" />
            <p className="tabular-nums text-3xl font-semibold">{wishlistCount}</p>
            <p className="text-xs text-[var(--monve-text-muted)]">Saved in wishlist</p>
          </Link>

          {session.role === 'admin' && (
            <Link
              to="/admin"
              className="p-5 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] hover:border-[var(--monve-accent)] transition-colors space-y-2"
            >
              <ShieldCheck className="w-4 h-4 text-[var(--monve-accent)]" aria-hidden="true" />
              <p className="tabular-nums text-3xl font-semibold">Ops</p>
              <p className="text-xs text-[var(--monve-text-muted)]">Open admin console</p>
            </Link>
          )}
        </div>

        {/* Saved Addresses Manager */}
        <section className="p-6 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[var(--monve-accent)]" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold">
                Address Book ({addresses.length})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{showForm ? 'Cancel' : 'Add Address'}</span>
            </button>
          </div>

          {showForm && (
            <form
              onSubmit={handleSubmit}
              className="p-5 squircle-card bg-[var(--monve-bg)] border border-[var(--monve-border-strong)] space-y-3"
            >
              <GpsAddressButton
                testId="account-gps-btn"
                onDetected={(detected) =>
                  setForm((prev) => ({
                    ...prev,
                    address: detected.address || prev.address,
                    city: detected.city || prev.city,
                    state: detected.state || prev.state,
                    postalCode: detected.postalCode || prev.postalCode,
                  }))
                }
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="account-addr-label" className="block text-xs font-medium text-[var(--monve-text)]">
                    Address label
                  </label>
                  <input
                    id="account-addr-label"
                    name="addressLabel"
                    type="text"
                    value={form.label}
                    onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
                    className="w-full px-3.5 py-2 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="account-addr-name" className="block text-xs font-medium text-[var(--monve-text)]">
                    Full name
                  </label>
                  <input
                    id="account-addr-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                    className="w-full px-3.5 py-2 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="account-addr-phone" className="block text-xs font-medium text-[var(--monve-text)]">
                    Phone number
                  </label>
                  <input
                    id="account-addr-phone"
                    name="tel"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    className="w-full px-3.5 py-2 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="account-addr-email" className="block text-xs font-medium text-[var(--monve-text)]">
                    Email address
                  </label>
                  <input
                    id="account-addr-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    className="w-full px-3.5 py-2 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label htmlFor="account-addr-street" className="block text-xs font-medium text-[var(--monve-text)]">
                  Street address
                </label>
                <textarea
                  id="account-addr-street"
                  name="street-address"
                  rows={2}
                  autoComplete="street-address"
                  required
                  value={form.address}
                  onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                  className="w-full px-3.5 py-2 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)] resize-y"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label htmlFor="account-addr-city" className="block text-xs font-medium text-[var(--monve-text)]">
                    City
                  </label>
                  <input
                    id="account-addr-city"
                    name="address-level2"
                    type="text"
                    autoComplete="address-level2"
                    value={form.city}
                    onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                    className="w-full px-3.5 py-2 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="account-addr-state" className="block text-xs font-medium text-[var(--monve-text)]">
                    State
                  </label>
                  <input
                    id="account-addr-state"
                    name="address-level1"
                    type="text"
                    autoComplete="address-level1"
                    value={form.state}
                    onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
                    className="w-full px-3.5 py-2 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="account-addr-postal" className="block text-xs font-medium text-[var(--monve-text)]">
                    Postal / Pincode
                  </label>
                  <input
                    id="account-addr-postal"
                    name="postal-code"
                    type="text"
                    autoComplete="postal-code"
                    required
                    value={form.postalCode}
                    onChange={(e) => setForm((f) => ({ ...f, postalCode: e.target.value }))}
                    className="w-full px-3.5 py-2 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs tabular-nums text-[var(--monve-text)]"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold cursor-pointer"
              >
                Save Address
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className={`p-4 squircle-card border space-y-2 ${
                  addr.isDefault
                    ? 'bg-[var(--monve-bg)] border-[var(--monve-accent)]'
                    : 'bg-[var(--monve-bg)]/50 border-[var(--monve-border)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs text-[var(--monve-accent)]">
                      {addr.label}
                    </span>
                    {addr.isDefault && (
                      <span className="inline-flex items-center gap-1 text-[10px] tabular-nums text-[var(--monve-accent)]">
                        <Check className="w-3 h-3" aria-hidden="true" />
                        Default
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {!addr.isDefault && (
                      <button
                        type="button"
                        onClick={() => onSetDefaultAddress(addr.id)}
                        className="text-[11px] text-[var(--monve-text-muted)] hover:text-[var(--monve-accent)] cursor-pointer"
                      >
                        Set default
                      </button>
                    )}
                    {addresses.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteAddress(addr.id)}
                        aria-label={`Delete ${addr.label} address`}
                        className="p-1 text-[var(--monve-text-subtle)] hover:text-[var(--monve-danger)] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-sm font-semibold">{addr.fullName}</p>
                <p className="text-xs text-[var(--monve-text-muted)]">
                  {addr.address}
                  {addr.city ? `, ${addr.city}` : ''}
                  {addr.state ? `, ${addr.state}` : ''} — {addr.postalCode}
                </p>
                {addr.phone && (
                  <p className="text-[11px] tabular-nums text-[var(--monve-text-subtle)]">
                    {addr.phone}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

        <div className="p-5 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] flex items-center gap-3 text-xs text-[var(--monve-text-muted)]">
          <User className="w-4 h-4 text-[var(--monve-accent)] shrink-0" aria-hidden="true" />
          <span>
            Ready for backend swap: this frontend demo uses persisted local state and will connect directly to HTTP-only JWT authentication and PostgreSQL once the backend phase begins.
          </span>
        </div>
      </div>
    </div>
  );
}
