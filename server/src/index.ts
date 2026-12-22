import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { loadServerEnv } from './lib/loadServerEnv.js';
import { createServer } from 'node:http';

loadServerEnv();
const config = loadConfig();
const { app } = createApp({ config });

const server = createServer(app).listen(config.port, () => {
  console.info(`Electromate server listening on port ${config.port}`);
});

const shutdown = () => {
  server.close(() => process.exit(0));
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
