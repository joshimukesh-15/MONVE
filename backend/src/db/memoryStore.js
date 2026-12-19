import {
  buildSeedUsers,
  SEED_ADDRESSES,
  SEED_COUPONS,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_REVIEWS,
} from './seedData.js';

function clone(val) {
  return structuredClone(val);
}

/**
 * Zero-dependency transactional store mirroring PostgreSQL ACID semantics:
 * - Serialized FIFO mutex queue in withTransaction() prevents overselling race conditions
 * - Automatic full-state snapshot rollback if a transaction throws
 * - Deep cloning prevents callers from mutating internal records by reference
 */
export function createMemoryStore() {
  let state = {
    users: buildSeedUsers(),
    addresses: clone(SEED_ADDRESSES),
    coupons: clone(SEED_COUPONS),
    products: clone(SEED_PRODUCTS),
    reviewsByProduct: clone(SEED_REVIEWS),
    wishlistByUser: {},
    restockAlerts: [],
    orders: clone(SEED_ORDERS),
    otpChallenges: {},
    idempotencyKeys: {},
    webhookEvents: {},
  };

  let txChain = Promise.resolve();

  function withTransaction(fn) {
    const run = txChain.then(async () => {
      const snapshot = clone(state);
      try {
        return await fn(txApi);
      } catch (err) {
        state = snapshot;
        throw err;
      }
    });
    txChain = run.catch(() => {});
    return run;
  }

  const txApi = {
    // Users
    findUserById: (id) => clone(state.users.find((u) => u.id === id) || null),
    findUserByEmail: (email) =>
      clone(
        state.users.find((u) => u.email.toLowerCase() === String(email || '').trim().toLowerCase()) ||
          null
      ),
    findUserByPhone: (phone) =>
      clone(state.users.find((u) => u.phone && u.phone === String(phone || '').trim()) || null),
    insertUser: (user) => {
      state.users.unshift(clone(user));
      return clone(user);
    },
    updateUserPassword: (id, passwordHash) => {
      const user = state.users.find((u) => u.id === id);
      if (!user) return null;
      user.passwordHash = passwordHash;
      return clone(user);
    },

    // OTP challenges
    getOtpChallenge: (identifier) => clone(state.otpChallenges[identifier] || null),
    setOtpChallenge: (identifier, challenge) => {
      state.otpChallenges[identifier] = clone(challenge);
    },
    deleteOtpChallenge: (identifier) => {
      delete state.otpChallenges[identifier];
    },

    // Addresses
    listAddressesByUser: (userId) =>
      clone(state.addresses.filter((a) => a.userId === userId)),
    insertAddress: (address) => {
      if (address.isDefault) {
        state.addresses.forEach((a) => {
          if (a.userId === address.userId) a.isDefault = false;
        });
      }
      state.addresses.unshift(clone(address));
      return clone(address);
    },
    setDefaultAddress: (userId, addressId) => {
      let found = null;
      state.addresses.forEach((a) => {
        if (a.userId === userId) {
          a.isDefault = a.id === addressId;
          if (a.isDefault) found = a;
        }
      });
      return clone(found);
    },
    deleteAddress: (userId, addressId) => {
      const idx = state.addresses.findIndex((a) => a.userId === userId && a.id === addressId);
      if (idx < 0) return false;
      state.addresses.splice(idx, 1);
      return true;
    },

    // Products & Inventory
    listProducts: () => clone(state.products.filter((p) => p.active !== false)),
    findProductById: (id) => clone(state.products.find((p) => p.id === id) || null),
    updateProductStock: (productId, size, nextQty) => {
      const product = state.products.find((p) => p.id === productId);
      if (!product) return null;
      const safeQty = Math.max(0, Math.floor(Number(nextQty)));
      if (product.stockBySize) {
        if (!size || !(size in product.stockBySize)) return null;
        product.stockBySize[size] = safeQty;
        product.stock = Object.values(product.stockBySize).reduce((sum, n) => sum + n, 0);
      } else {
        product.stock = safeQty;
      }
      return clone(product);
    },
    decrementProductStock: (productId, size, quantity) => {
      const product = state.products.find((p) => p.id === productId);
      if (!product) return { ok: false, reason: 'NOT_FOUND' };
      if (product.stockBySize) {
        const current = product.stockBySize[size];
        if (typeof current !== 'number') return { ok: false, reason: 'INVALID_SIZE' };
        if (current < quantity) return { ok: false, reason: 'OUT_OF_STOCK', available: current };
        product.stockBySize[size] = current - quantity;
        product.stock = Object.values(product.stockBySize).reduce((sum, n) => sum + n, 0);
        return { ok: true, remaining: product.stockBySize[size] };
      }
      if (product.stock < quantity) {
        return { ok: false, reason: 'OUT_OF_STOCK', available: product.stock };
      }
      product.stock -= quantity;
      return { ok: true, remaining: product.stock };
    },
    incrementProductStock: (productId, size, quantity) => {
      const product = state.products.find((p) => p.id === productId);
      if (!product) return;
      if (product.stockBySize && size && size in product.stockBySize) {
        product.stockBySize[size] += quantity;
        product.stock = Object.values(product.stockBySize).reduce((sum, n) => sum + n, 0);
      } else {
        product.stock += quantity;
      }
    },

    // Reviews
    listReviewsByProduct: (productId) => clone(state.reviewsByProduct[productId] || []),
    insertReview: (productId, review) => {
      if (!state.reviewsByProduct[productId]) {
        state.reviewsByProduct[productId] = [];
      }
      state.reviewsByProduct[productId].unshift(clone(review));
      return clone(review);
    },

    // Wishlist
    getWishlist: (userId) => clone(state.wishlistByUser[userId] || []),
    toggleWishlist: (userId, productId) => {
      const current = state.wishlistByUser[userId] || [];
      const exists = current.includes(productId);
      const next = exists ? current.filter((id) => id !== productId) : [productId, ...current];
      state.wishlistByUser[userId] = next;
      return { saved: !exists, items: clone(next) };
    },

    // Restock Alerts
    upsertRestockAlert: (alert) => {
      const existing = state.restockAlerts.find(
        (entry) =>
          entry.productId === alert.productId &&
          entry.size === alert.size &&
          entry.email === alert.email
      );
      if (existing) return clone(existing);
      state.restockAlerts.unshift(clone(alert));
      return clone(alert);
    },
    listRestockAlerts: () => clone(state.restockAlerts),

    // Coupons
    findCouponByCode: (code) => {
      const normalized = String(code || '').trim().toUpperCase();
      return clone(state.coupons.find((c) => c.code === normalized) || null);
    },

    // Orders
    listOrdersByUser: (userId) =>
      clone(state.orders.filter((o) => o.userId === userId)),
    listAllOrders: () => clone(state.orders),
    findOrderById: (id) => clone(state.orders.find((o) => o.id === id) || null),
    insertOrder: (order) => {
      state.orders.unshift(clone(order));
      return clone(order);
    },
    replaceOrder: (order) => {
      const idx = state.orders.findIndex((o) => o.id === order.id);
      if (idx < 0) return null;
      state.orders[idx] = clone(order);
      return clone(order);
    },

    // Idempotency keys
    getIdempotencyKey: (key) => clone(state.idempotencyKeys[key] || null),
    saveIdempotencyKey: (key, record) => {
      state.idempotencyKeys[key] = clone(record);
    },

    // Webhook replay guard
    hasWebhookEvent: (eventId) => Boolean(state.webhookEvents[eventId]),
    saveWebhookEvent: (eventId, record) => {
      state.webhookEvents[eventId] = clone(record);
    },
  };

  return {
    mode: 'memory',
    withTransaction,
    ...txApi,
  };
}
