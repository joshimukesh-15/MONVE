import { readBody, sendJson } from '../utils/http.js';
import { requireAuth } from '../middleware/auth.js';

export function createCatalogController({ catalogService }) {
  return {
    listProducts(_req, res, { url }) {
      const result = catalogService.listProducts(url.searchParams);
      sendJson(res, 200, result, {
        'X-Cache': result.cacheHit ? 'HIT' : 'MISS',
      });
    },

    getProduct(_req, res, { params }) {
      const result = catalogService.getProductById(params.productId);
      sendJson(res, 200, result, {
        'X-Cache': result.cacheHit ? 'HIT' : 'MISS',
      });
    },

    async addReview(req, res, { params }) {
      const user = requireAuth(req);
      const { json } = await readBody(req);
      const review = catalogService.addReview(params.productId, user, json);
      sendJson(res, 201, { review });
    },

    async createRestockAlert(req, res, { params }) {
      const { json } = await readBody(req);
      const alert = catalogService.createRestockAlert(params.productId, json);
      sendJson(res, 201, { alert });
    },

    async quoteCoupon(req, res) {
      const { json } = await readBody(req);
      const quote = catalogService.quoteCoupon(json);
      sendJson(res, 200, { coupon: quote });
    },
  };
}
