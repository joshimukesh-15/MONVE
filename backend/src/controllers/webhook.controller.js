import { AppError } from '../utils/errors.js';
import { verifyWebhookSignature } from '../utils/crypto.js';
import { readBody, sendJson } from '../utils/http.js';

export function createWebhookController({ checkoutService, config }) {
  return {
    async handlePaymentWebhook(req, res) {
      const { rawBody, json } = await readBody(req, { parseJson: true });
      const signature = req.headers['stripe-signature'] || req.headers['x-webhook-signature'] || '';

      if (!verifyWebhookSignature(rawBody, signature, config.webhookSecret)) {
        throw new AppError(401, 'INVALID_SIGNATURE', 'Webhook signature verification failed.');
      }

      const result = await checkoutService.applyPaymentWebhookEvent(json);
      sendJson(res, 200, result);
    },
  };
}
