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
      command: 'npm run dev -w server',
      url: 'http://localhost:3001/api/health',
      reuseExistingServer: true,
      timeout: 30000,
      env: {
        DATABASE_FILE: './data/e2e-electromate.db',
      },
    },
    {
      command: 'npm run preview -w web -- --host 127.0.0.1 --port 4173',
      url: 'http://localhost:4173',
      reuseExistingServer: true,
      timeout: 30000,
    },
  ],
});
