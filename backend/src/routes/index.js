import { handleHealthCheck } from './health.routes.js';

export function routeApiRequest(req, res) {
  const url = new URL(req.url || '/', 'http://localhost');

  if (req.method === 'GET' && url.pathname === '/api/health') {
    handleHealthCheck(res);
    return;
  }

  // TODO: register auth, products, inventory, cart, coupons, orders, reviews, and admin routes here.
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found', path: url.pathname }));
}
