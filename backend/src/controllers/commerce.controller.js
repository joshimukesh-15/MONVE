import { readBody, sendJson } from '../utils/http.js';
import { requireAuth } from '../middleware/auth.js';

export function createCommerceController({ checkoutService }) {
  return {
    async createOrder(req, res) {
      const user = requireAuth(req);
      const { json } = await readBody(req);
      const idempotencyKey = req.headers['idempotency-key'] || json.idempotencyKey || '';
      const result = await checkoutService.createOrder({ user, body: json, idempotencyKey });
      sendJson(res, result.status, result.body, {
        'X-Idempotency-Replayed': result.body.replayed ? 'true' : 'false',
      });
    },

    listOrders(req, res) {
      const user = requireAuth(req);
      const orders = checkoutService.listOrders(user);
      sendJson(res, 200, { orders });
    },

    getOrder(req, res, { params }) {
      const user = requireAuth(req);
      const order = checkoutService.getOrderById(user, params.orderId);
      sendJson(res, 200, { order });
    },

    async cancelOrder(req, res, { params }) {
      const user = requireAuth(req);
      const { json } = await readBody(req);
      const order = await checkoutService.cancelOrder(user, params.orderId, json.reason);
      sendJson(res, 200, { order });
    },

    async requestReturn(req, res, { params }) {
      const user = requireAuth(req);
      const { json } = await readBody(req);
      const order = await checkoutService.requestReturn(user, params.orderId, json.reason);
      sendJson(res, 200, { order });
    },
  };
}
