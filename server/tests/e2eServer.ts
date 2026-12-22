import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { InMemoryOrderStore } from './support/InMemoryOrderStore.js';

const config = loadConfig();
const { app } = createApp({ config, orderStore: new InMemoryOrderStore() });

const server = app.listen(config.port, () => {
  console.info(`Electromate E2E server listening on port ${config.port}`);
});

const shutdown = () => {
  server.close(() => process.exit(0));
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
