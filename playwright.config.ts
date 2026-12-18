import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
const BASE_URL = `http://localhost:${PORT}`;
const isCI = !!process.env.CI;

export default defineConfig({
	testDir: 'e2e/specs',
	fullyParallel: true,
	forbidOnly: isCI,
	retries: isCI ? 2 : 0,
	reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
	use: {
		baseURL: BASE_URL,
		trace: 'on-first-retry',
		// 初回訪問時のオフライン案内ポップオーバーが他の操作と干渉しないよう、訪問済みの状態で開始する
		// 案内そのものは e2e/specs/layout.spec.ts で検証する
		storageState: {
			cookies: [],
			origins: [{ origin: BASE_URL, localStorage: [{ name: 'kengai-visited', value: 'true' }] }]
		}
	},
	projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
	webServer: {
		command: 'npm run build -- --mode test && npm run preview -- --mode test',
		url: BASE_URL,
		reuseExistingServer: !isCI
	}
});
