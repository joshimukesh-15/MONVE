import { env } from './config/env.js';
import { createServer } from './app.js';

const server = createServer();

server.listen(env.port, () => {
  console.log(
    `MONVE backend API listening on http://localhost:${env.port} (store: ${env.storeMode})`
  );
});

function shutdown(signal) {
  console.log(`Received ${signal}, shutting down MONVE backend cleanly...`);
  server.close(() => {
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
