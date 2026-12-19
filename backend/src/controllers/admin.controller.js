import { readBody, sendJson } from '../utils/http.js';
import { requireRole } from '../middleware/auth.js';

export function createAdminController({ adminService }) {
  return {
    getMetrics(req, res) {
      requireRole(req, 'admin');
      sendJson(res, 200, { metrics: adminService.getMetrics() });
    },

    listRestockAlerts(req, res) {
      requireRole(req, 'admin');
      sendJson(res, 200, { alerts: adminService.listRestockAlerts() });
    },

    async updateInventory(req, res, { params }) {
      requireRole(req, 'admin');
      const { json } = await readBody(req);
      const product = adminService.updateInventory(params.productId, json);
      sendJson(res, 200, { product });
    },

    async updateOrderStatus(req, res, { params }) {
      requireRole(req, 'admin');
      const { json } = await readBody(req);
      const order = adminService.updateOrderStatus(params.orderId, json);
      sendJson(res, 200, { order });
    },
  };
}
