export function handleHealthCheck(res, { store, cache } = {}) {
  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(
    JSON.stringify({
      status: 'ok',
      service: 'monve-backend',
      storeMode: store?.mode || 'memory',
      cache: cache ? cache.stats() : null,
      timestamp: new Date().toISOString(),
    })
  );
}
