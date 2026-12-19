export function loadConfig(overrides = {}) {
  const nodeEnv = overrides.nodeEnv ?? process.env.NODE_ENV ?? 'development';
  const jwtSecret =
    overrides.jwtSecret ??
    process.env.JWT_SECRET ??
    (nodeEnv === 'production' ? '' : 'monve-dev-only-jwt-secret-change-in-production');

  const webhookSecret =
    overrides.webhookSecret ??
    process.env.STRIPE_WEBHOOK_SECRET ??
    (nodeEnv === 'production' ? '' : 'whsec_monve_dev_only_replace_in_production');

  if (nodeEnv === 'production' && !jwtSecret) {
    throw new Error('JWT_SECRET must be set when NODE_ENV=production');
  }

  return {
    nodeEnv,
    port: Number(overrides.port ?? process.env.PORT) || 4000,
    corsOrigin: overrides.corsOrigin ?? process.env.CORS_ORIGIN ?? 'http://localhost:3000',
    storeMode: overrides.storeMode ?? process.env.STORE_MODE ?? 'memory',
    databaseUrl: overrides.databaseUrl ?? process.env.DATABASE_URL ?? '',
    redisUrl: overrides.redisUrl ?? process.env.REDIS_URL ?? '',
    jwtSecret,
    webhookSecret,
    authCookieName: overrides.authCookieName ?? process.env.AUTH_COOKIE_NAME ?? 'monve_session',
    authTokenTtlSeconds:
      Number(overrides.authTokenTtlSeconds ?? process.env.AUTH_TOKEN_TTL_SECONDS) || 60 * 60 * 24 * 7,
    rateLimitWindowMs:
      Number(overrides.rateLimitWindowMs ?? process.env.RATE_LIMIT_WINDOW_MS) || 60_000,
    rateLimitMax: Number(overrides.rateLimitMax ?? process.env.RATE_LIMIT_MAX) || 120,
    authRateLimitMax: Number(overrides.authRateLimitMax ?? process.env.AUTH_RATE_LIMIT_MAX) || 20,
    catalogCacheTtlMs:
      Number(overrides.catalogCacheTtlMs ?? process.env.CATALOG_CACHE_TTL_MS) || 30_000,
    // TODO: confirm whether the storefront free-shipping threshold should be $250 or $300.
    freeShippingThresholdCents:
      Number(overrides.freeShippingThresholdCents ?? process.env.FREE_SHIPPING_THRESHOLD_CENTS) || 30_000,
    standardShippingFeeCents:
      Number(overrides.standardShippingFeeCents ?? process.env.STANDARD_SHIPPING_FEE_CENTS) || 1_800,
  };
}

export const env = loadConfig();
