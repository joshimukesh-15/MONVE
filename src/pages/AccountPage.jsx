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
  userRole,
  onSwitchRole,
  addresses,
  ordersCount,
  wishlistCount,
  onSaveAddress,
  onSetDefaultAddress,
  onDeleteAddress,
}) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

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
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-12 lg:py-16 space-y-10">
        {/* Profile Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[var(--monve-border)]">
          <div className="space-y-2">
            <p className="text-[11px] font-mono-tabular uppercase tracking-[0.2em] text-[var(--monve-accent)]">
              ACCOUNT &amp; PREFERENCES · DEMO SESSION
            </p>
            <h1 className="font-serif-display text-4xl font-semibold">
              Aarav Mehta
            </h1>
            <p className="text-xs font-mono-tabular text-[var(--monve-text-muted)]">
              aarav.mehta@monve.studio · Role: {userRole.toUpperCase()}
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 p-1 squircle-btn bg-[var(--monve-surface)] border border-[var(--monve-border)]">
            <button
              type="button"
              data-testid="role-customer-btn"
              onClick={() => onSwitchRole('customer')}
              className={`px-3.5 py-1.5 text-xs font-semibold squircle-sm cursor-pointer transition-colors ${
                userRole === 'customer'
                  ? 'bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)]'
                  : 'text-[var(--monve-text-muted)]'
              }`}
            >
              Customer View
            </button>
            <button
              type="button"
              data-testid="role-admin-btn"
              onClick={() => onSwitchRole('admin')}
              className={`px-3.5 py-1.5 text-xs font-semibold squircle-sm cursor-pointer transition-colors ${
                userRole === 'admin'
                  ? 'bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)]'
                  : 'text-[var(--monve-text-muted)]'
              }`}
            >
              Admin View
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <Link
            to="/orders"
            className="p-5 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] hover:border-[var(--monve-accent)] transition-colors space-y-2"
          >
            <Package className="w-4 h-4 text-[var(--monve-accent)]" aria-hidden="true" />
            <p className="font-mono-tabular text-3xl font-semibold">{ordersCount}</p>
            <p className="text-xs text-[var(--monve-text-muted)]">Orders &amp; Tracking →</p>
          </Link>

          <Link
            to="/wishlist"
            className="p-5 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] hover:border-[var(--monve-accent)] transition-colors space-y-2"
          >
            <Heart className="w-4 h-4 text-[var(--monve-accent)]" aria-hidden="true" />
            <p className="font-mono-tabular text-3xl font-semibold">{wishlistCount}</p>
            <p className="text-xs text-[var(--monve-text-muted)]">Saved in Wishlist →</p>
          </Link>

          <Link
            to="/admin"
            className="p-5 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] hover:border-[var(--monve-accent)] transition-colors space-y-2"
          >
            <ShieldCheck className="w-4 h-4 text-[var(--monve-accent)]" aria-hidden="true" />
            <p className="font-mono-tabular text-3xl font-semibold">Ops</p>
            <p className="text-xs text-[var(--monve-text-muted)]">Open Admin Console →</p>
          </Link>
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Label (Home / Studio)"
                  value={form.label}
                  onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
                  className="px-3.5 py-2 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                />
                <input
                  type="text"
                  required
                  placeholder="Full name"
                  value={form.fullName}
                  onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                  className="px-3.5 py-2 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                />
                <input
                  type="tel"
                  placeholder="Phone"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  className="px-3.5 py-2 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  className="px-3.5 py-2 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Street address"
                value={form.address}
                onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                className="w-full px-3.5 py-2 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="City"
                  value={form.city}
                  onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                  className="px-3.5 py-2 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                />
                <input
                  type="text"
                  placeholder="State"
                  value={form.state}
                  onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
                  className="px-3.5 py-2 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                />
                <input
                  type="text"
                  required
                  placeholder="Postal / Pincode"
                  value={form.postalCode}
                  onChange={(e) => setForm((f) => ({ ...f, postalCode: e.target.value }))}
                  className="px-3.5 py-2 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs font-mono-tabular text-[var(--monve-text)]"
                />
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
                    <span className="px-2 py-0.5 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-[10px] font-mono-tabular uppercase text-[var(--monve-accent)]">
                      {addr.label}
                    </span>
                    {addr.isDefault && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono-tabular text-[var(--monve-accent)]">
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
                        className="p-1 text-[var(--monve-text-subtle)] hover:text-red-500 cursor-pointer"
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
                  <p className="text-[11px] font-mono-tabular text-[var(--monve-text-subtle)]">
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
