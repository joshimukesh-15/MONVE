import { isAppError } from '../utils/errors.js';
import { matchRoute, sendJson } from '../utils/http.js';
import { attachAuthUser } from '../middleware/auth.js';
import { handleHealthCheck } from './health.routes.js';

export function createRouter({
  store,
  cache,
  config,
  rateLimiter,
  authRateLimiter,
  controllers,
}) {
  const routes = [
    // Health
    { method: 'GET', pattern: '/api/health', handler: (_req, res) => handleHealthCheck(res, { store, cache }) },

    // Auth
    { method: 'POST', pattern: '/api/auth/register', authBucket: true, handler: controllers.auth.register },
    { method: 'POST', pattern: '/api/auth/login', authBucket: true, handler: controllers.auth.login },
    { method: 'POST', pattern: '/api/auth/logout', handler: controllers.auth.logout },
    { method: 'GET', pattern: '/api/auth/me', handler: controllers.auth.me },
    { method: 'POST', pattern: '/api/auth/otp/request', authBucket: true, handler: controllers.auth.requestOtp },
    { method: 'POST', pattern: '/api/auth/otp/verify', authBucket: true, handler: controllers.auth.verifyOtp },
    { method: 'POST', pattern: '/api/auth/password/reset', authBucket: true, handler: controllers.auth.resetPassword },

    // Catalog & Coupons
    { method: 'GET', pattern: '/api/products', handler: controllers.catalog.listProducts },
    { method: 'GET', pattern: '/api/products/:productId', handler: controllers.catalog.getProduct },
    { method: 'POST', pattern: '/api/products/:productId/reviews', handler: controllers.catalog.addReview },
    { method: 'POST', pattern: '/api/products/:productId/restock-alerts', handler: controllers.catalog.createRestockAlert },
    { method: 'POST', pattern: '/api/coupons/quote', handler: controllers.catalog.quoteCoupon },

    // Account (Wishlist & Addresses)
    { method: 'GET', pattern: '/api/wishlist', handler: controllers.account.getWishlist },
    { method: 'POST', pattern: '/api/wishlist/toggle', handler: controllers.account.toggleWishlist },
    { method: 'GET', pattern: '/api/addresses', handler: controllers.account.listAddresses },
    { method: 'POST', pattern: '/api/addresses', handler: controllers.account.createAddress },
    { method: 'PATCH', pattern: '/api/addresses/:addressId/default', handler: controllers.account.setDefaultAddress },
    { method: 'DELETE', pattern: '/api/addresses/:addressId', handler: controllers.account.deleteAddress },

    // Orders & Checkout
    { method: 'GET', pattern: '/api/orders', handler: controllers.commerce.listOrders },
    { method: 'GET', pattern: '/api/orders/:orderId', handler: controllers.commerce.getOrder },
    { method: 'POST', pattern: '/api/orders', handler: controllers.commerce.createOrder },
    { method: 'POST', pattern: '/api/orders/:orderId/cancel', handler: controllers.commerce.cancelOrder },
    { method: 'POST', pattern: '/api/orders/:orderId/return', handler: controllers.commerce.requestReturn },

    // Webhooks
    { method: 'POST', pattern: '/api/webhooks/payments', handler: controllers.webhook.handlePaymentWebhook },

    // Admin Operations
    { method: 'GET', pattern: '/api/admin/metrics', handler: controllers.admin.getMetrics },
    { method: 'GET', pattern: '/api/admin/restock-alerts', handler: controllers.admin.listRestockAlerts },
    { method: 'PATCH', pattern: '/api/admin/inventory/:productId', handler: controllers.admin.updateInventory },
    { method: 'PATCH', pattern: '/api/admin/orders/:orderId/status', handler: controllers.admin.updateOrderStatus },
  ];

  return async function routeApiRequest(req, res) {
    const url = new URL(req.url || '/', 'http://localhost');

    try {
      const matched = routes.find(
        (route) => route.method === req.method && matchRoute(route.pattern, url.pathname) !== null
      );

      if (!matched) {
        sendJson(res, 404, { error: 'Not found', path: url.pathname });
        return;
      }

      if (matched.authBucket) {
        authRateLimiter?.(req);
      } else {
        rateLimiter?.(req);
      }

      attachAuthUser(req, { store, config });
      const params = matchRoute(matched.pattern, url.pathname) || {};
      await matched.handler(req, res, { url, params });
    } catch (err) {
      if (isAppError(err)) {
        sendJson(res, err.status, {
          error: err.message,
          code: err.code,
          ...(err.details ? { details: err.details } : {}),
        });
        return;
      }

      if (config.nodeEnv !== 'test') {
        console.error('[MONVE API Error]', err);
      }
      sendJson(res, 500, {
        error: 'The server ran into an unexpected problem. Please try again shortly.',
        code: 'INTERNAL_ERROR',
      });
    }
  };
}
