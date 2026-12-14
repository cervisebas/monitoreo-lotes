import { readFileSync } from 'node:fs';
import https from 'node:https';
import next from 'next';

const app = next({ dev: false, hostname: process.env.HOSTNAME ?? '0.0.0.0', port: Number(process.env.PORT ?? 3000) });
await app.prepare();

const server = https.createServer(
  {
    key: readFileSync(process.env.HTTPS_KEY_PATH ?? '/certs/localhost-key.pem'),
    cert: readFileSync(process.env.HTTPS_CERT_PATH ?? '/certs/localhost.pem'),
  },
  app.getRequestHandler(),
);

server.listen(Number(process.env.PORT ?? 3000), process.env.HOSTNAME ?? '0.0.0.0');
