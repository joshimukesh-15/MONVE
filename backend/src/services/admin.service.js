import { AppError } from '../utils/errors.js';
import { centsToDollars } from '../utils/pricing.js';

const ALLOWED_ORDER_STATUSES = [
  'Placed',
  'Packed',
  'Shipped',
  'Delivered',
  'Cancelled',
  'Return Requested',
];

export function createAdminService({ store, cache }) {
  return {
    getMetrics() {
      const products = store.listProducts();
      const orders = store.listAllOrders();
      const validOrders = orders.filter((o) => o.status !== 'Cancelled');
      const totalRevenueCents = validOrders.reduce((sum, o) => sum + (o.totalCents || 0), 0);

      const categoryMap = new Map(products.map((p) => [p.id, p.category]));
      const revenueByCategoryCents = { shoes: 0, clothes: 0, audio: 0, gaming: 0 };

      validOrders.forEach((order) => {
        (order.items || []).forEach((item) => {
          const cat = categoryMap.get(item.productId) || 'clothes';
          if (cat in revenueByCategoryCents) {
            revenueByCategoryCents[cat] += item.unitPriceCents * item.quantity;
          }
        });
      });

      let totalUnits = 0;
      let lowStockCount = 0;
      let outOfStockCount = 0;

      products.forEach((product) => {
        if (product.stockBySize) {
          Object.values(product.stockBySize).forEach((qty) => {
            totalUnits += qty;
            if (qty <= 0) outOfStockCount += 1;
            else if (qty <= 2) lowStockCount += 1;
          });
        } else {
          totalUnits += product.stock;
          if (product.stock <= 0) outOfStockCount += 1;
          else if (product.stock <= 2) lowStockCount += 1;
        }
      });

      return {
        totalRevenueCents,
        totalRevenue: centsToDollars(totalRevenueCents),
        totalOrders: orders.length,
        activeOrders: validOrders.length,
        totalUnits,
        lowStockCount,
        outOfStockCount,
        restockAlertCount: store.listRestockAlerts().length,
        revenueByCategoryCents,
        cacheStats: cache.stats(),
      };
    },

    updateInventory(productId, body) {
      const quantity = Number(body.quantity);
      const size = body.size ? String(body.size).trim() : '';
      if (!Number.isFinite(quantity) || quantity < 0) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Quantity must be a non-negative integer.');
      }

      const updated = store.updateProductStock(productId, size, quantity);
      if (!updated) {
        throw new AppError(404, 'VARIANT_NOT_FOUND', 'Product or size variant not found.');
      }

      cache.invalidatePrefix('catalog:');
      return {
        ...updated,
        price: centsToDollars(updated.priceCents),
      };
    },

    updateOrderStatus(orderId, body) {
      const nextStatus = String(body.status || '').trim();
      if (!ALLOWED_ORDER_STATUSES.includes(nextStatus)) {
        throw new AppError(400, 'INVALID_STATUS', `Status must be one of: ${ALLOWED_ORDER_STATUSES.join(', ')}.`);
      }

      const order = store.findOrderById(orderId);
      if (!order) {
        throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found.');
      }

      const now = new Date().toISOString();
      order.status = nextStatus;
      order.updatedAt = now;
      order.statusHistory = [...(order.statusHistory || []), { status: nextStatus, date: now }];
      store.replaceOrder(order);

      return {
        ...order,
        subtotal: centsToDollars(order.subtotalCents),
        discount: centsToDollars(order.discountCents),
        shippingFee: centsToDollars(order.shippingCents),
        total: centsToDollars(order.totalCents),
      };
    },

    listRestockAlerts() {
      return store.listRestockAlerts();
    },
  };
}
