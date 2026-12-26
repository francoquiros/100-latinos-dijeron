import { defineConfig } from '@playwright/test';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
export default defineConfig({
  testDir: './tests/e2e', fullyParallel: false, workers: 1,
  use: { baseURL: 'http://127.0.0.1:4173' },
  webServer: {
    command: 'npm run build && npm start',
    env: {PORT:'4173', GAME_DATA_DIR:join(tmpdir(),'latinos-playwright-'+process.pid)},
    url: 'http://127.0.0.1:4173/api/health', reuseExistingServer: false, timeout: 120000
  }
});
