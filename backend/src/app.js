import http from 'node:http';
import { env } from './config/env.js';
import { routeApiRequest } from './routes/index.js';

export function createServer() {
  return http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', env.corsOrigin);
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,Idempotency-Key');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    routeApiRequest(req, res);
  });
}
