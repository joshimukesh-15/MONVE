import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  Boxes,
  DollarSign,
  Minus,
  Package,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { formatCurrency } from '../utils/cart.js';
import { computeAdminMetrics, getAvailableStock } from '../utils/commerce.js';

const ORDER_STATUS_OPTIONS = [
  'Placed',
  'Packed',
  'Shipped',
  'Delivered',
  'Cancelled',
  'Return Requested',
];

export default function AdminPage({
  products,
  orders,
  userRole,
  onSwitchRole,
  onUpdateStock,
  onResetStock,
  onSetOrderStatus,
}) {
  const [activeTab, setActiveTab] = useState('inventory');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const metrics = useMemo(
    () => computeAdminMetrics(products, orders),
    [products, orders]
  );

  const filteredProducts = useMemo(
    () =>
      categoryFilter === 'all'
        ? products
        : products.filter((p) => p.category === categoryFilter),
    [products, categoryFilter]
  );

  const maxCategoryRevenue = Math.max(
    1,
    metrics.revenueByCategory.shoes,
    metrics.revenueByCategory.clothes,
    metrics.revenueByCategory.audio
  );

  return (
    <div className="bg-[var(--monve-bg)] text-[var(--monve-text)] min-h-[75vh]">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-12 lg:py-16 space-y-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[var(--monve-border)]">
          <div className="space-y-2">
            <p className="text-[11px] font-mono-tabular uppercase tracking-[0.2em] text-[var(--monve-accent)]">
              OPERATIONS CONSOLE · DEMO RBAC ({userRole.toUpperCase()})
            </p>
            <h1 className="font-serif-display text-4xl font-semibold">
              Admin Ops Dashboard
            </h1>
            <p className="text-xs text-[var(--monve-text-muted)]">
              Stock and order changes update live across Main Shop, PDP badges, and Order Tracking (frontend demo persisted in localStorage).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {userRole !== 'admin' && (
              <button
                type="button"
                onClick={() => onSwitchRole('admin')}
                className="px-4 py-2 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold cursor-pointer"
              >
                Enable Admin View
              </button>
            )}
            <Link
              to="/shop"
              className="px-4 py-2 squircle-btn bg-[var(--monve-btn-sec-bg)] border border-[var(--monve-border-strong)] text-xs font-semibold hover:border-[var(--monve-accent)] transition-colors"
            >
              Open Storefront
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              label: 'Total Revenue',
              value: formatCurrency(metrics.totalRevenue),
              note: `${metrics.activeOrders} non-cancelled orders`,
              icon: DollarSign,
            },
            {
              label: 'Total Orders',
              value: String(metrics.totalOrders),
              note: `${orders.filter((o) => o.status === 'Delivered').length} delivered`,
              icon: Package,
            },
            {
              label: 'Units in Stock',
              value: String(metrics.totalUnits),
              note: `${products.length} active SKUs`,
              icon: Boxes,
            },
            {
              label: 'Stock Alerts',
              value: String(metrics.lowStockCount + metrics.outOfStockCount),
              note: `${metrics.outOfStockCount} out · ${metrics.lowStockCount} low (≤2)`,
              icon: AlertTriangle,
            },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="p-5 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] space-y-3"
              >
                <div className="flex items-center justify-between text-xs text-[var(--monve-text-subtle)]">
                  <span>{kpi.label}</span>
                  <Icon className="w-4 h-4 text-[var(--monve-accent)]" aria-hidden="true" />
                </div>
                <div className="font-mono-tabular text-3xl font-semibold text-[var(--monve-text)]">
                  {kpi.value}
                </div>
                <p className="text-[11px] font-mono-tabular text-[var(--monve-text-muted)]">
                  {kpi.note}
                </p>
              </div>
            );
          })}
        </div>

        {/* Revenue by Category SVG Chart */}
        <div className="p-6 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] space-y-5">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[var(--monve-accent)]" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold">
              Revenue by Division
            </h2>
          </div>

          <div className="space-y-4">
            {[
              { id: 'shoes', label: 'Shoes', value: metrics.revenueByCategory.shoes },
              { id: 'clothes', label: 'Clothes', value: metrics.revenueByCategory.clothes },
              { id: 'audio', label: 'Audio', value: metrics.revenueByCategory.audio },
            ].map((row) => {
              const widthPct = Math.round((row.value / maxCategoryRevenue) * 100);
              return (
                <div key={row.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono-tabular">
                    <span className="uppercase tracking-[0.12em] text-[var(--monve-text-muted)]">
                      {row.label}
                    </span>
                    <span className="font-semibold text-[var(--monve-text)]">
                      {formatCurrency(row.value)}
                    </span>
                  </div>
                  <div className="h-3 w-full bg-[var(--monve-media-bg)] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[var(--monve-accent)] rounded-full transition-all duration-500"
                      style={{ width: `${row.value > 0 ? Math.max(4, widthPct) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tabs: Inventory vs Orders */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex p-1 squircle-btn bg-[var(--monve-surface)] border border-[var(--monve-border)]">
              <button
                type="button"
                data-testid="admin-tab-inventory"
                onClick={() => setActiveTab('inventory')}
                className={`px-4 py-2 text-xs font-semibold squircle-sm cursor-pointer transition-colors ${
                  activeTab === 'inventory'
                    ? 'bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)]'
                    : 'text-[var(--monve-text-muted)] hover:text-[var(--monve-text)]'
                }`}
              >
                Inventory ({products.length})
              </button>
              <button
                type="button"
                data-testid="admin-tab-orders"
                onClick={() => setActiveTab('orders')}
                className={`px-4 py-2 text-xs font-semibold squircle-sm cursor-pointer transition-colors ${
                  activeTab === 'orders'
                    ? 'bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)]'
                    : 'text-[var(--monve-text-muted)] hover:text-[var(--monve-text)]'
                }`}
              >
                Orders ({orders.length})
              </button>
            </div>

            {activeTab === 'inventory' && (
              <div className="flex flex-wrap items-center gap-2">
                {['all', 'shoes', 'clothes', 'audio'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1.5 text-[11px] uppercase font-mono-tabular squircle-sm border cursor-pointer ${
                      categoryFilter === cat
                        ? 'bg-[var(--monve-surface)] border-[var(--monve-accent)] text-[var(--monve-text)]'
                        : 'border-[var(--monve-border)] text-[var(--monve-text-muted)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={onResetStock}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 squircle-sm border border-[var(--monve-border)] text-[11px] font-mono-tabular text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            )}
          </div>

          {activeTab === 'inventory' ? (
            <div className="squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-[var(--monve-border)] text-[10px] font-mono-tabular uppercase tracking-[0.16em] text-[var(--monve-text-subtle)]">
                    <th className="px-5 py-3.5">Product</th>
                    <th className="px-4 py-3.5">Division</th>
                    <th className="px-4 py-3.5">Price</th>
                    <th className="px-5 py-3.5">Live Stock by Size / Unit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--monve-border)]">
                  {filteredProducts.map((product) => (
                    <tr key={product.id} data-testid={`admin-stock-row-${product.id}`}>
                      <td className="px-5 py-4">
                        <Link
                          to={`/product/${product.id}`}
                          className="font-semibold text-[var(--monve-text)] hover:underline block"
                        >
                          {product.name}
                        </Link>
                        <span className="text-[11px] font-mono-tabular text-[var(--monve-text-subtle)]">
                          {product.id}
                        </span>
                      </td>
                      <td className="px-4 py-4 uppercase font-mono-tabular text-[11px] text-[var(--monve-accent)]">
                        {product.category}
                      </td>
                      <td className="px-4 py-4 font-mono-tabular font-semibold">
                        {formatCurrency(product.price)}
                      </td>
                      <td className="px-5 py-4">
                        {product.stockBySize ? (
                          <div className="flex flex-wrap gap-2">
                            {product.sizes.map((size) => {
                              const qty = getAvailableStock(product, size);
                              return (
                                <div
                                  key={size}
                                  className={`inline-flex items-center gap-1.5 px-2 py-1 squircle-sm border bg-[var(--monve-bg)] ${
                                    qty <= 0
                                      ? 'border-red-500/45'
                                      : qty <= 2
                                      ? 'border-[var(--monve-accent)]'
                                      : 'border-[var(--monve-border)]'
                                  }`}
                                >
                                  <span className="font-mono-tabular font-semibold text-[11px] pr-1">
                                    {size}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onUpdateStock(product, size, qty - 1)}
                                    aria-label={`Decrease stock for ${product.name} size ${size}`}
                                    className="w-5 h-5 squircle-sm border border-[var(--monve-border)] flex items-center justify-center hover:border-[var(--monve-accent)] cursor-pointer"
                                  >
                                    <Minus className="w-2.5 h-2.5" aria-hidden="true" />
                                  </button>
                                  <span
                                    data-testid={`admin-stock-${product.id}-${size}`}
                                    className="font-mono-tabular w-5 text-center text-[11px] font-semibold"
                                  >
                                    {qty}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onUpdateStock(product, size, qty + 1)}
                                    aria-label={`Increase stock for ${product.name} size ${size}`}
                                    className="w-5 h-5 squircle-sm border border-[var(--monve-border)] flex items-center justify-center hover:border-[var(--monve-accent)] cursor-pointer"
                                  >
                                    <Plus className="w-2.5 h-2.5" aria-hidden="true" />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-2 px-2.5 py-1 squircle-sm border border-[var(--monve-border)] bg-[var(--monve-bg)]">
                            <span className="text-[11px] font-mono-tabular text-[var(--monve-text-subtle)]">
                              Units
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateStock(product, '', getAvailableStock(product) - 1)
                              }
                              aria-label={`Decrease stock for ${product.name}`}
                              className="w-5 h-5 squircle-sm border border-[var(--monve-border)] flex items-center justify-center cursor-pointer"
                            >
                              <Minus className="w-2.5 h-2.5" aria-hidden="true" />
                            </button>
                            <span
                              data-testid={`admin-stock-${product.id}`}
                              className="font-mono-tabular w-5 text-center font-semibold"
                            >
                              {getAvailableStock(product)}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateStock(product, '', getAvailableStock(product) + 1)
                              }
                              aria-label={`Increase stock for ${product.name}`}
                              className="w-5 h-5 squircle-sm border border-[var(--monve-border)] flex items-center justify-center cursor-pointer"
                            >
                              <Plus className="w-2.5 h-2.5" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-[var(--monve-border)] text-[10px] font-mono-tabular uppercase tracking-[0.16em] text-[var(--monve-text-subtle)]">
                    <th className="px-5 py-3.5">Order ID</th>
                    <th className="px-4 py-3.5">Customer</th>
                    <th className="px-4 py-3.5">Items</th>
                    <th className="px-4 py-3.5">Total</th>
                    <th className="px-5 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--monve-border)]">
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td className="px-5 py-4 font-mono-tabular font-semibold">
                        <Link
                          to={`/orders/${order.id}`}
                          className="hover:underline text-[var(--monve-text)]"
                        >
                          {order.id}
                        </Link>
                      </td>
                      <td className="px-4 py-4">
                        <div className="font-medium">{order.address?.fullName}</div>
                        <div className="text-[11px] text-[var(--monve-text-subtle)]">
                          {order.address?.city}
                        </div>
                      </td>
                      <td className="px-4 py-4 font-mono-tabular">
                        {order.items.reduce((sum, i) => sum + i.quantity, 0)}
                      </td>
                      <td className="px-4 py-4 font-mono-tabular font-semibold">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="px-5 py-4">
                        <select
                          aria-label={`Status for order ${order.id}`}
                          value={order.status}
                          onChange={(e) => onSetOrderStatus(order.id, e.target.value)}
                          className="px-3 py-1.5 squircle-sm bg-[var(--monve-bg)] border border-[var(--monve-border-strong)] text-xs font-mono-tabular text-[var(--monve-text)] cursor-pointer"
                        >
                          {ORDER_STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
