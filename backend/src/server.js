import { createServer } from './app.js';
import { env } from './config/env.js';

const server = createServer();

server.listen(env.port, () => {
  console.log(`MONVE backend listening on http://localhost:${env.port}`);
});
