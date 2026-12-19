import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Package,
  Printer,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { formatCurrency } from '../utils/cart.js';
import { ORDER_STATUS_STEPS } from '../utils/commerce.js';
import { ResilientImage } from '../components/ResilientImage.jsx';

export default function OrdersPage({
  orders,
  onAdvanceOrderStatus,
  onCancelOrder,
  onRequestReturn,
  onReorder,
}) {
  const { orderId } = useParams();
  const [statusFilter, setStatusFilter] = useState('All');
  const [actionReason, setActionReason] = useState('');

  const selectedOrder = orderId
    ? orders.find((o) => o.id === orderId) || null
    : orders[0] || null;

  const visibleOrders =
    statusFilter === 'All'
      ? orders
      : orders.filter((o) => o.status === statusFilter);

  const fmtDate = (iso) =>
    new Date(iso).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  return (
    <div className="bg-[var(--monve-bg)] text-[var(--monve-text)] min-h-[72vh]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 py-12 lg:py-16 space-y-10">
        <div className="no-print flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--monve-border)]">
          <h1 className="font-serif-display text-4xl font-semibold">
            Orders and tracking
          </h1>

          <div className="flex flex-wrap gap-1.5 p-1 bg-[var(--monve-surface)] border border-[var(--monve-border)] squircle-btn">
            {['All', 'Placed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'].map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1.5 text-[11px] font-medium squircle-sm cursor-pointer transition-colors ${
                    statusFilter === tab
                      ? 'bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)]'
                      : 'text-[var(--monve-text-muted)] hover:text-[var(--monve-text)]'
                  }`}
                >
                  {tab}
                </button>
              )
            )}
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <Package className="w-10 h-10 text-[var(--monve-text-subtle)] mx-auto" aria-hidden="true" />
            <p className="text-lg font-medium">No orders placed yet.</p>
            <Link
              to="/shop"
              className="inline-flex items-center px-6 py-3 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Order List Column */}
            <aside className="no-print lg:col-span-4 space-y-3">
              {visibleOrders.length === 0 ? (
                <p className="text-xs text-[var(--monve-text-muted)] p-4 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)]">
                  No orders with status &ldquo;{statusFilter}&rdquo;.
                </p>
              ) : (
                visibleOrders.map((order) => {
                  const isActive = selectedOrder?.id === order.id;
                  return (
                    <Link
                      key={order.id}
                      to={`/orders/${order.id}`}
                      data-testid={`order-list-item-${order.id}`}
                      className={`block p-4 squircle-card border transition-colors ${
                        isActive
                          ? 'bg-[var(--monve-surface)] border-[var(--monve-accent)]'
                          : 'bg-[var(--monve-surface)]/60 border-[var(--monve-border)] hover:border-[var(--monve-border-strong)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="tabular-nums text-sm font-semibold">
                          {order.id}
                        </span>
                        <span className="px-2.5 py-0.5 squircle-sm bg-[var(--monve-bg)] border border-[var(--monve-border)] text-xs text-[var(--monve-accent)]">
                          {order.status}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-2 text-xs text-[var(--monve-text-muted)]">
                        <span>{fmtDate(order.createdAt)}, {order.items.length} items</span>
                        <span className="tabular-nums font-semibold text-[var(--monve-text)]">
                          {formatCurrency(order.total)}
                        </span>
                      </div>
                    </Link>
                  );
                })
              )}
            </aside>

            {/* Selected Order Detail & Printable Invoice */}
            {selectedOrder && (
              <section
                data-testid="order-detail-panel"
                className="print-surface lg:col-span-8 p-6 sm:p-8 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] space-y-8"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[var(--monve-border)]">
                  <div className="space-y-1">
                    <p className="text-xs text-[var(--monve-accent)]">
                      MONVE invoice and tracking
                    </p>
                    <h2 className="font-serif-display text-3xl font-semibold">
                      Order {selectedOrder.id}
                    </h2>
                    <p className="text-xs text-[var(--monve-text-muted)]">
                      Placed {fmtDate(selectedOrder.createdAt)}, Tracking {selectedOrder.trackingId}
                    </p>
                  </div>

                  <div className="no-print flex flex-wrap items-center gap-2">
                    {onReorder && (
                      <button
                        type="button"
                        data-testid="reorder-btn"
                        onClick={() => onReorder(selectedOrder)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 squircle-btn bg-[var(--monve-bg)] border border-[var(--monve-border-strong)] text-xs font-semibold cursor-pointer hover:border-[var(--monve-accent)]"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Reorder</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 squircle-btn bg-[var(--monve-bg)] border border-[var(--monve-border-strong)] text-xs font-semibold cursor-pointer hover:border-[var(--monve-accent)]"
                    >
                      <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Print Invoice</span>
                    </button>

                    {ORDER_STATUS_STEPS.includes(selectedOrder.status) &&
                      selectedOrder.status !== 'Delivered' && (
                        <button
                          type="button"
                          data-testid="advance-order-status-btn"
                          onClick={() => onAdvanceOrderStatus(selectedOrder.id)}
                          className="inline-flex items-center px-3.5 py-2 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold cursor-pointer"
                        >
                          Advance status
                        </button>
                      )}
                  </div>
                </div>

                {/* Tracking Timeline */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold">Shipment Status</span>
                    <span className="tabular-nums font-semibold text-[var(--monve-accent)]">
                      {selectedOrder.status}
                    </span>
                  </div>

                  {selectedOrder.status === 'Cancelled' ||
                  selectedOrder.status === 'Return Requested' ? (
                    <div className="p-4 squircle-card bg-[var(--monve-bg)] border border-[var(--monve-border-strong)] text-xs space-y-1">
                      <p className="font-semibold text-[var(--monve-text)]">
                        {selectedOrder.status}
                      </p>
                      <p className="text-[var(--monve-text-muted)]">
                        Reason: {selectedOrder.cancelReason || selectedOrder.returnReason}
                      </p>
                    </div>
                  ) : (
                    <ol className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {ORDER_STATUS_STEPS.map((stepName, idx) => {
                        const currentIdx = ORDER_STATUS_STEPS.indexOf(selectedOrder.status);
                        const completed = idx <= currentIdx;
                        return (
                          <li
                            key={stepName}
                            className={`p-3.5 squircle-card border text-xs flex items-center gap-2 ${
                              completed
                                ? 'bg-[var(--monve-bg)] border-[var(--monve-accent)] text-[var(--monve-text)]'
                                : 'bg-[var(--monve-bg)]/40 border-[var(--monve-border)] text-[var(--monve-text-subtle)]'
                            }`}
                          >
                            <CheckCircle2
                              className={`w-4 h-4 shrink-0 ${
                                completed ? 'text-[var(--monve-accent)]' : 'opacity-30'
                              }`}
                              aria-hidden="true"
                            />
                            <span className="font-medium">{stepName}</span>
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </div>

                {/* Line Items */}
                <ul className="divide-y divide-[var(--monve-border)] border-y border-[var(--monve-border)]">
                  {selectedOrder.items.map((item) => (
                    <li key={item.key} className="py-4 flex items-center gap-4">
                      <div className="w-16 h-14 squircle-sm bg-[var(--monve-media-bg)] overflow-hidden shrink-0">
                        <ResilientImage
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/product/${item.productId}`}
                          className="text-sm font-semibold hover:underline"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-[var(--monve-text-subtle)]">
                          {item.size ? `Size ${item.size}, ` : ''}Qty {item.quantity}
                        </p>
                      </div>
                      <span className="tabular-nums text-sm font-semibold">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Address & Billing Summary */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
                  <div className="space-y-1">
                    <p className="text-xs text-[var(--monve-text-subtle)]">
                      Shipping address
                    </p>
                    <p className="font-semibold text-[var(--monve-text)]">
                      {selectedOrder.address?.fullName}
                    </p>
                    <p className="text-[var(--monve-text-muted)]">
                      {selectedOrder.address?.address}
                      {selectedOrder.address?.city ? `, ${selectedOrder.address.city}` : ''}
                      {selectedOrder.address?.postalCode ? ` — ${selectedOrder.address.postalCode}` : ''}
                    </p>
                    <p className="text-[var(--monve-text-subtle)] pt-1">
                      Payment: {selectedOrder.paymentMethod}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[var(--monve-text-muted)]">
                      <span>Subtotal</span>
                      <span className="tabular-nums">{formatCurrency(selectedOrder.subtotal)}</span>
                    </div>
                    {selectedOrder.discount > 0 && (
                      <div className="flex justify-between text-[var(--monve-accent)]">
                        <span>Discount ({selectedOrder.couponCode})</span>
                        <span className="tabular-nums">−{formatCurrency(selectedOrder.discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-[var(--monve-text-muted)]">
                      <span>Shipping</span>
                      <span className="tabular-nums">
                        {selectedOrder.shippingFee === 0 ? 'Free' : formatCurrency(selectedOrder.shippingFee)}
                      </span>
                    </div>
                    <div className="flex justify-between text-base font-semibold pt-2 border-t border-[var(--monve-border)]">
                      <span>Total Paid</span>
                      <span className="tabular-nums">{formatCurrency(selectedOrder.total)}</span>
                    </div>
                  </div>
                </div>

                {/* Cancel / Return Actions */}
                {(selectedOrder.status === 'Placed' ||
                  selectedOrder.status === 'Packed' ||
                  selectedOrder.status === 'Delivered') && (
                  <div className="no-print pt-4 border-t border-[var(--monve-border)] flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                    <input
                      type="text"
                      value={actionReason}
                      onChange={(e) => setActionReason(e.target.value)}
                      placeholder="Optional reason for cancel / return..."
                      className="flex-1 px-3.5 py-2 squircle-sm bg-[var(--monve-bg)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                    />
                    {selectedOrder.status === 'Delivered' ? (
                      <button
                        type="button"
                        onClick={() => {
                          onRequestReturn(
                            selectedOrder.id,
                            actionReason.trim() || 'Size exchange requested'
                          );
                          setActionReason('');
                        }}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 squircle-btn border border-[var(--monve-border-strong)] text-xs font-semibold hover:border-[var(--monve-accent)] cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Request Return</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          onCancelOrder(
                            selectedOrder.id,
                            actionReason.trim() || 'Cancelled by customer'
                          );
                          setActionReason('');
                        }}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 squircle-btn border border-[var(--monve-danger)] text-[var(--monve-danger)] text-xs font-semibold hover:opacity-80 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Cancel Order</span>
                      </button>
                    )}
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
