import { AppError } from '../utils/errors.js';
import { generateId } from '../utils/crypto.js';
import { calculateOrderTotals, centsToDollars } from '../utils/pricing.js';

function serializeOrder(order) {
  return {
    ...order,
    subtotal: centsToDollars(order.subtotalCents),
    discount: centsToDollars(order.discountCents),
    shippingFee: centsToDollars(order.shippingCents),
    total: centsToDollars(order.totalCents),
    items: (order.items || []).map((item) => ({
      ...item,
      price: centsToDollars(item.unitPriceCents),
    })),
  };
}

export function createCheckoutService({ store, cache, config }) {
  return {
    async createOrder({ user, body, idempotencyKey = '' }) {
      const normalizedKey = String(idempotencyKey || body.idempotencyKey || '').trim();
      const rawItems = Array.isArray(body.items) ? body.items : [];
      const address = body.address || {};
      const paymentMethod = String(body.paymentMethod || 'Card (Test Mode)').trim();
      const couponCode = String(body.couponCode || '').trim();

      if (rawItems.length === 0) {
        throw new AppError(400, 'EMPTY_ORDER', 'Order must include at least one item.');
      }
      if (
        String(address.fullName || '').trim().length < 2 ||
        String(address.address || '').trim().length < 6 ||
        String(address.postalCode || '').trim().length < 3
      ) {
        throw new AppError(
          400,
          'INVALID_ADDRESS',
          'Provide a valid full name, street address, and postal code.'
        );
      }

      // Atomic transaction: serializes concurrent checkouts and rolls back on any error
      const result = await store.withTransaction(async (tx) => {
        if (normalizedKey) {
          const cachedResponse = tx.getIdempotencyKey(normalizedKey);
          if (cachedResponse) {
            return {
              status: cachedResponse.status,
              body: { ...cachedResponse.body, replayed: true },
            };
          }
        }

        const verifiedItems = [];

        for (const rawItem of rawItems) {
          const productId = String(rawItem.productId || rawItem.id || '').trim();
          const size = String(rawItem.size || '').trim();
          const quantity = Math.floor(Number(rawItem.quantity));

          if (!productId || !Number.isFinite(quantity) || quantity <= 0) {
            throw new AppError(400, 'INVALID_LINE_ITEM', 'Each item must include a valid productId and positive quantity.');
          }

          const product = tx.findProductById(productId);
          if (!product) {
            throw new AppError(404, 'PRODUCT_NOT_FOUND', `Product "${productId}" was not found.`);
          }
          if (product.sizes && !size) {
            throw new AppError(400, 'SIZE_REQUIRED', `Select a size for ${product.name}.`);
          }

          const decrement = tx.decrementProductStock(productId, size, quantity);
          if (!decrement.ok) {
            if (decrement.reason === 'INVALID_SIZE') {
              throw new AppError(400, 'INVALID_SIZE', `Size "${size}" is not valid for ${product.name}.`);
            }
            throw new AppError(
              409,
              'INSUFFICIENT_STOCK',
              `${product.name}${size ? ` (Size ${size})` : ''} has only ${decrement.available} left in stock.`,
              { productId, size, available: decrement.available }
            );
          }

          // Server-side price authority: ignore any price sent by the client
          verifiedItems.push({
            key: size ? `${product.id}::${size}` : product.id,
            productId: product.id,
            name: product.name,
            size,
            unitPriceCents: product.priceCents,
            quantity,
            image: product.image,
          });
        }

        const couponRecord = couponCode ? tx.findCouponByCode(couponCode) : null;
        const totals = calculateOrderTotals({
          lineItems: verifiedItems,
          couponRecord,
          couponCode,
          freeShippingThresholdCents: config.freeShippingThresholdCents,
          standardShippingFeeCents: config.standardShippingFeeCents,
        });

        const now = new Date().toISOString();
        const order = {
          id: `MON-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-3)}`,
          userId: user.id,
          createdAt: now,
          updatedAt: now,
          status: 'Placed',
          statusHistory: [{ status: 'Placed', date: now }],
          items: verifiedItems,
          address: {
            fullName: String(address.fullName).trim(),
            phone: String(address.phone || '').trim(),
            address: String(address.address).trim(),
            city: String(address.city || '').trim(),
            state: String(address.state || '').trim(),
            postalCode: String(address.postalCode).trim(),
          },
          paymentMethod,
          paymentStatus: paymentMethod === 'Cash on Delivery' ? 'pending' : 'pending',
          couponCode: totals.couponCode,
          subtotalCents: totals.subtotalCents,
          discountCents: totals.discountCents,
          shippingCents: totals.shippingCents,
          totalCents: totals.totalCents,
          trackingId: `MNV-EXP-${generateId('trk').slice(4, 10).toUpperCase()}`,
          idempotencyKey: normalizedKey || null,
        };

        tx.insertOrder(order);
        const payload = { order: serializeOrder(order), replayed: false };

        if (normalizedKey) {
          tx.saveIdempotencyKey(normalizedKey, { status: 201, body: payload });
        }

        return { status: 201, body: payload };
      });

      if (!result.body.replayed) {
        cache.invalidatePrefix('catalog:');
      }
      return result;
    },

    listOrders(user) {
      const orders =
        user.role === 'admin' ? store.listAllOrders() : store.listOrdersByUser(user.id);
      return orders.map(serializeOrder);
    },

    getOrderById(user, orderId) {
      const order = store.findOrderById(orderId);
      if (!order) {
        throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found.');
      }
      if (order.userId !== user.id && user.role !== 'admin') {
        throw new AppError(403, 'FORBIDDEN', 'You do not have access to this order.');
      }
      return serializeOrder(order);
    },

    async cancelOrder(user, orderId, reason = 'Cancelled by customer') {
      const updated = await store.withTransaction(async (tx) => {
        const order = tx.findOrderById(orderId);
        if (!order) {
          throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found.');
        }
        if (order.userId !== user.id && user.role !== 'admin') {
          throw new AppError(403, 'FORBIDDEN', 'You do not have access to cancel this order.');
        }
        if (order.status !== 'Placed' && order.status !== 'Packed') {
          throw new AppError(409, 'CANNOT_CANCEL', `Orders in "${order.status}" status cannot be cancelled.`);
        }

        // Restock every line item atomically
        for (const item of order.items) {
          tx.incrementProductStock(item.productId, item.size || '', item.quantity);
        }

        const now = new Date().toISOString();
        order.status = 'Cancelled';
        order.cancelReason = String(reason || 'Cancelled by customer').trim();
        order.updatedAt = now;
        order.statusHistory = [...(order.statusHistory || []), { status: 'Cancelled', date: now }];
        tx.replaceOrder(order);
        return order;
      });

      cache.invalidatePrefix('catalog:');
      return serializeOrder(updated);
    },

    async requestReturn(user, orderId, reason = 'Size exchange requested') {
      const updated = await store.withTransaction(async (tx) => {
        const order = tx.findOrderById(orderId);
        if (!order) {
          throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found.');
        }
        if (order.userId !== user.id && user.role !== 'admin') {
          throw new AppError(403, 'FORBIDDEN', 'You do not have access to return this order.');
        }
        if (order.status !== 'Delivered') {
          throw new AppError(409, 'CANNOT_RETURN', 'Only delivered orders can request a return.');
        }

        const now = new Date().toISOString();
        order.status = 'Return Requested';
        order.returnReason = String(reason || 'Size exchange requested').trim();
        order.updatedAt = now;
        order.statusHistory = [
          ...(order.statusHistory || []),
          { status: 'Return Requested', date: now },
        ];
        tx.replaceOrder(order);
        return order;
      });

      return serializeOrder(updated);
    },

    async applyPaymentWebhookEvent(event) {
      const eventId = String(event.id || '').trim();
      const eventType = String(event.type || '').trim();
      const orderId = String(event.data?.orderId || event.orderId || '').trim();

      if (!eventId || !eventType) {
        throw new AppError(400, 'INVALID_WEBHOOK_EVENT', 'Webhook event must contain id and type.');
      }

      return store.withTransaction(async (tx) => {
        if (tx.hasWebhookEvent(eventId)) {
          return { received: true, duplicate: true };
        }

        let order = null;
        if (orderId) {
          order = tx.findOrderById(orderId);
          if (order) {
            const now = new Date().toISOString();
            if (eventType === 'payment.succeeded') {
              order.paymentStatus = 'paid';
              order.updatedAt = now;
              tx.replaceOrder(order);
            } else if (eventType === 'payment.failed') {
              order.paymentStatus = 'failed';
              order.updatedAt = now;
              tx.replaceOrder(order);
            } else if (eventType === 'payment.refunded') {
              order.paymentStatus = 'refunded';
              order.updatedAt = now;
              tx.replaceOrder(order);
            }
          }
        }

        tx.saveWebhookEvent(eventId, {
          eventType,
          orderId: order?.id || null,
          processedAt: new Date().toISOString(),
        });

        return {
          received: true,
          duplicate: false,
          orderId: order?.id || null,
          paymentStatus: order?.paymentStatus || null,
        };
      });
    },
  };
}
