import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { InMemoryOrderStore } from './support/InMemoryOrderStore.js';
import { createServer } from 'node:http';

const config = loadConfig();
const { app } = createApp({ config, orderStore: new InMemoryOrderStore() });

const server = createServer(app).listen(config.port, () => {
  console.info(`Electromate E2E server listening on port ${config.port}`);
});

const shutdown = () => {
  server.close(() => process.exit(0));
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
