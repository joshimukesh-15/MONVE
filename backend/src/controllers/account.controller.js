import { readBody, sendJson } from '../utils/http.js';
import { requireAuth } from '../middleware/auth.js';

export function createAccountController({ accountService }) {
  return {
    getWishlist(req, res) {
      const user = requireAuth(req);
      sendJson(res, 200, { items: accountService.getWishlist(user) });
    },

    async toggleWishlist(req, res) {
      const user = requireAuth(req);
      const { json } = await readBody(req);
      const result = accountService.toggleWishlist(user, json.productId);
      sendJson(res, 200, result);
    },

    listAddresses(req, res) {
      const user = requireAuth(req);
      sendJson(res, 200, { addresses: accountService.listAddresses(user) });
    },

    async createAddress(req, res) {
      const user = requireAuth(req);
      const { json } = await readBody(req);
      const address = accountService.createAddress(user, json);
      sendJson(res, 201, { address });
    },

    setDefaultAddress(req, res, { params }) {
      const user = requireAuth(req);
      const address = accountService.setDefaultAddress(user, params.addressId);
      sendJson(res, 200, { address });
    },

    deleteAddress(req, res, { params }) {
      const user = requireAuth(req);
      const result = accountService.deleteAddress(user, params.addressId);
      sendJson(res, 200, result);
    },
  };
}
