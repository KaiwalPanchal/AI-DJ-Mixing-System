import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  testMatch: 'real-preview.spec.ts',
  timeout: 180000,
  expect: { timeout: 60000 },
  retries: 0,
  use: {
    baseURL: 'http://127.0.0.1:18473',
    viewport: { width: 1440, height: 960 },
    video: { mode: 'on', size: { width: 1440, height: 960 } },
  },
  webServer: {
    command: 'python -m uvicorn app.ui.server:app --host 127.0.0.1 --port 18473',
    url: 'http://127.0.0.1:18473/',
    env: { DJ_LIBRARY_DIRS: '' },
    reuseExistingServer: false,
    timeout: 120000,
  },
});
