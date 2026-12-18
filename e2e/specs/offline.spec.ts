import { test, expect } from '@playwright/test';
import { OfflinePage } from '../pages/OfflinePage';
import { HomePage } from '../pages/HomePage';
import { ArticlePage } from '../pages/ArticlePage';
import { MOCK_ARTICLES } from '../fixtures/test-data';

// テストごとにブラウザコンテキストが分かれるため、Service Workerとキャッシュは各テストで初期状態になる
test.describe('オフライン機能', () => {
	test.describe('未インストール時', () => {
		test('オンラインではインストールボタンが表示される', async ({ page }) => {
			const offline = new OfflinePage(page);
			await offline.goto('/');

			await expect(offline.installButton).toBeVisible();
			await expect(offline.message).toHaveCount(0);
		});

		test('オフラインになるとインストールできない旨が表示される', async ({ page }) => {
			const offline = new OfflinePage(page);
			await offline.goto('/');

			await offline.setOffline(true);

			await expect(offline.message).toHaveAttribute('data-state', 'not-installed');
			await expect(offline.message).toContainText('オンラインでの設定が必要');
			await expect(offline.installButton).toHaveCount(0);

			await offline.setOffline(false);

			await expect(offline.installButton).toBeVisible();
		});
	});

	test.describe('インストール後', () => {
		test.beforeEach(async ({ page }) => {
			const offline = new OfflinePage(page);
			await offline.goto('/');
			await offline.installServiceWorker();
		});

		test('Service Workerが有効になり、ファイルがキャッシュされる', async ({ page }) => {
			const offline = new OfflinePage(page);

			await expect(offline.message).toContainText('オフライン利用が有効');
			expect(await offline.isServiceWorkerActive()).toBe(true);
			expect(await offline.cachedUrlCount()).toBeGreaterThan(0);
		});

		test('オフライン/オンラインの切り替えに応じて表示が変わる', async ({ page }) => {
			const offline = new OfflinePage(page);

			await offline.setOffline(true);
			await expect(offline.message).toHaveAttribute('data-state', 'offline');
			await expect(offline.message).toContainText('オフラインで利用中');

			await offline.setOffline(false);
			await expect(offline.message).toHaveAttribute('data-state', 'installed');
			await expect(offline.message).toContainText('オフライン利用が有効');
		});

		test('オフラインでもトップページを再読み込みできる', async ({ page }) => {
			const offline = new OfflinePage(page);
			const home = new HomePage(page);

			await offline.setOffline(true);
			await page.reload();
			await home.waitForHydration();

			await expect(home.searchInput).toBeVisible();
			await expect(offline.message).toContainText('オフラインで利用中');
		});

		test('オフラインでも記事ページを表示できる', async ({ page }) => {
			const offline = new OfflinePage(page);
			const articlePage = new ArticlePage(page);

			await offline.setOffline(true);
			await articlePage.goto(MOCK_ARTICLES.example.path);

			await expect(articlePage.title).toHaveText(MOCK_ARTICLES.example.title);
			await expect(offline.message).toContainText('オフラインで利用中');
		});

		test('キャッシュされていないページはオフラインで表示できない', async ({ page }) => {
			const offline = new OfflinePage(page);
			const uncachedPath = '/article/nonexistent/article';

			// オンラインではキャッシュにないリクエストがネットワークに流れ、404が返る
			const response = await page.goto(uncachedPath);
			expect(response?.status()).toBe(404);

			// オフラインではネットワークに到達できず、遷移自体が失敗する
			await offline.setOffline(true);
			await expect(page.goto(uncachedPath, { timeout: 5_000 })).rejects.toThrow(/net::ERR_FAILED/);
		});
	});
});
