/**
 * Redis-compatible TTL cache backed by a Map.
 * Swap with an ioredis / node-redis adapter in multi-instance deployments.
 */
export function createTtlCache({ defaultTtlMs = 30_000 } = {}) {
  const entries = new Map();
  let hits = 0;
  let misses = 0;

  return {
    get(key) {
      const record = entries.get(key);
      if (!record) {
        misses += 1;
        return undefined;
      }
      if (record.expiresAt <= Date.now()) {
        entries.delete(key);
        misses += 1;
        return undefined;
      }
      hits += 1;
      return structuredClone(record.value);
    },

    set(key, value, ttlMs = defaultTtlMs) {
      entries.set(key, {
        value: structuredClone(value),
        expiresAt: Date.now() + ttlMs,
      });
    },

    del(key) {
      entries.delete(key);
    },

    invalidatePrefix(prefix) {
      for (const key of entries.keys()) {
        if (key.startsWith(prefix)) {
          entries.delete(key);
        }
      }
    },

    clear() {
      entries.clear();
      hits = 0;
      misses = 0;
    },

    stats() {
      return {
        keys: entries.size,
        hits,
        misses,
      };
    },
  };
}
