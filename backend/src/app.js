import http from 'node:http';
import { loadConfig } from './config/env.js';
import { createMemoryStore } from './db/memoryStore.js';
import { createPostgresStore } from './db/postgresStore.js';
import { createTtlCache } from './utils/cache.js';
import { createRateLimiter } from './middleware/rateLimiter.js';
import { createAuthService } from './services/auth.service.js';
import { createCatalogService } from './services/catalog.service.js';
import { createCheckoutService } from './services/checkout.service.js';
import { createAccountService } from './services/account.service.js';
import { createAdminService } from './services/admin.service.js';
import { createAuthController } from './controllers/auth.controller.js';
import { createCatalogController } from './controllers/catalog.controller.js';
import { createCommerceController } from './controllers/commerce.controller.js';
import { createAccountController } from './controllers/account.controller.js';
import { createAdminController } from './controllers/admin.controller.js';
import { createWebhookController } from './controllers/webhook.controller.js';
import { createRouter } from './routes/index.js';

export function createServer(options = {}) {
  const config = loadConfig(options.config);
  const store =
    options.store ||
    (config.storeMode === 'postgres'
      ? createPostgresStore({ databaseUrl: config.databaseUrl })
      : createMemoryStore());
  const cache = options.cache || createTtlCache({ defaultTtlMs: config.catalogCacheTtlMs });

  const rateLimiter = createRateLimiter({
    windowMs: config.rateLimitWindowMs,
    max: config.rateLimitMax,
    bucketPrefix: 'api',
  });
  const authRateLimiter = createRateLimiter({
    windowMs: config.rateLimitWindowMs,
    max: config.authRateLimitMax,
    bucketPrefix: 'auth',
  });

  const authService = createAuthService({ store, config });
  const catalogService = createCatalogService({ store, cache });
  const checkoutService = createCheckoutService({ store, cache, config });
  const accountService = createAccountService({ store });
  const adminService = createAdminService({ store, cache });

  const routeApiRequest = createRouter({
    store,
    cache,
    config,
    rateLimiter,
    authRateLimiter,
    controllers: {
      auth: createAuthController({ authService, config }),
      catalog: createCatalogController({ catalogService }),
      commerce: createCommerceController({ checkoutService }),
      account: createAccountController({ accountService }),
      admin: createAdminController({ adminService }),
      webhook: createWebhookController({ checkoutService, config }),
    },
  });

  const server = http.createServer((req, res) => {
    const requestOrigin = req.headers.origin;
    const allowOrigin =
      requestOrigin && requestOrigin === config.corsOrigin ? requestOrigin : config.corsOrigin;

    res.setHeader('Access-Control-Allow-Origin', allowOrigin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type,Authorization,Idempotency-Key,Stripe-Signature,X-Webhook-Signature'
    );

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    routeApiRequest(req, res);
  });

  server.monveContext = { store, cache, config };
  return server;
}
