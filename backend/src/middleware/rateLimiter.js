import { AppError } from '../utils/errors.js';
import { getClientIp } from '../utils/http.js';

/**
 * Sliding-window per-IP rate limiter (Redis-ready interface).
 */
export function createRateLimiter({ windowMs = 60_000, max = 120, bucketPrefix = 'api' } = {}) {
  const hitsByKey = new Map();

  return function checkRateLimit(req) {
    const now = Date.now();
    const ip = getClientIp(req);
    const key = `${bucketPrefix}:${ip}`;
    const cutoff = now - windowMs;

    const existing = (hitsByKey.get(key) || []).filter((ts) => ts > cutoff);
    if (existing.length >= max) {
      throw new AppError(429, 'RATE_LIMITED', 'Too many requests. Please wait a moment and try again.');
    }
    existing.push(now);
    hitsByKey.set(key, existing);

    return {
      remaining: Math.max(0, max - existing.length),
      limit: max,
    };
  };
}
