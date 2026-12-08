import { createApp } from './app.js';
import { loadConfig } from './config.js';

const config = loadConfig();
const { app, db } = createApp({ config });

const server = app.listen(config.port, () => {
  console.info(`Electromate server listening on port ${config.port}`);
});

const shutdown = () => {
  server.close(() => {
    void db.close().then(
      () => process.exit(0),
      () => process.exit(1),
    );
  });
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
