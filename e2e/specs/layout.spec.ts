import { test, expect } from '@playwright/test';
import { BasePage } from '../pages/BasePage';
import { OfflinePage } from '../pages/OfflinePage';
import { MOCK_ARTICLES } from '../fixtures/test-data';

test.describe('グローバルナビゲーション', () => {
	test('各ページへ遷移でき、現在のページが示される', async ({ page }) => {
		const base = new BasePage(page);
		await base.goto('/');
		await expect(base.navigationLink('ホーム')).toHaveAttribute('aria-current', 'page');

		await base.navigationLink('お気に入り').click();
		await expect(page).toHaveURL('/favorite');
		await expect(base.navigationLink('お気に入り')).toHaveAttribute('aria-current', 'page');
		await expect(base.navigationLink('ホーム')).not.toHaveAttribute('aria-current');

		await base.navigationLink('FAQ').click();
		await expect(page).toHaveURL('/faq');
		await expect(base.navigationLink('FAQ')).toHaveAttribute('aria-current', 'page');

		await base.navigationLink('ホーム').click();
		await expect(page).toHaveURL('/');
	});

	test('「トップへ戻る」でページ先頭までスクロールする', async ({ page }) => {
		const base = new BasePage(page);
		await base.goto(MOCK_ARTICLES.example.path);
		await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
		await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
		// 下スクロールで隠れたナビゲーションを上スクロールで再表示させる
		await page.mouse.wheel(0, -200);

		await base.backToTopButton.click();

		await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
	});
});

test.describe('ヘッダー', () => {
	test('ロゴからホームへ戻れる', async ({ page }) => {
		const base = new BasePage(page);
		await base.goto('/faq');

		await base.header.getByRole('link', { name: 'KENGAI' }).click();

		await expect(page).toHaveURL('/');
	});

	test.describe('初回訪問時', () => {
		// 訪問済みフラグのない状態で開始する
		test.use({ storageState: { cookies: [], origins: [] } });

		test('オフライン利用の案内が一時的に表示され、2回目以降は表示されない', async ({ page }) => {
			const offline = new OfflinePage(page);
			await offline.goto('/');

			await expect(offline.guidePopover).toHaveText('オフライン利用はこちら');
			await expect(offline.guidePopover).toBeHidden({ timeout: 10_000 });

			await page.reload();
			await offline.waitForHydration();

			// 表示までの遅延（600ms）を超えて待っても表示されないこと
			await page.waitForTimeout(1_000);
			await expect(offline.guidePopover).toHaveCount(0);
		});
	});
});
