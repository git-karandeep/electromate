import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 60000,
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      command: 'npm run e2e-server -w server',
      url: 'http://localhost:3002/api/health',
      reuseExistingServer: false,
      env: { PORT: '3002' },
      timeout: 30000,
    },
    {
      command: 'npm run preview -w web -- --host 127.0.0.1 --port 4173',
      url: 'http://localhost:4173',
      reuseExistingServer: true,
      env: { API_PROXY_TARGET: 'http://localhost:3002' },
      timeout: 30000,
    },
  ],
});
