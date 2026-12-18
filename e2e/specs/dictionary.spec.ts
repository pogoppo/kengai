import { test, expect } from '@playwright/test';
import { DictionaryPage } from '../pages/DictionaryPage';

test.describe('用語集 カテゴリ一覧ページ', () => {
	test('ページタイトルとカテゴリ一覧が表示される', async ({ page }) => {
		const dictionaryPage = new DictionaryPage(page);
		await dictionaryPage.goto('/dictionary');

		await expect(page).toHaveTitle(/用語集/);
		await expect(dictionaryPage.heading).toHaveText('用語集');

		// カテゴリ名はi18nのラベルで表示される
		await expect(dictionaryPage.getCategoryLink('_mock')).toHaveText('開発用カテゴリ');
		await expect(dictionaryPage.getCategoryLink('rope-work')).toHaveText('ロープワーク');
	});

	test('パンくずリストが表示されている', async ({ page }) => {
		const dictionaryPage = new DictionaryPage(page);
		await dictionaryPage.goto('/dictionary');

		await expect(dictionaryPage.breadcrumbs).toBeVisible();
		await expect(dictionaryPage.breadcrumbs).toContainText('用語集');
	});

	test('カテゴリをクリックすると用語一覧へ遷移できる', async ({ page }) => {
		const dictionaryPage = new DictionaryPage(page);
		await dictionaryPage.goto('/dictionary');

		await dictionaryPage.getCategoryLink('_mock').click();

		await expect(page).toHaveURL(/\/dictionary\/_mock$/);
		await expect(dictionaryPage.heading).toHaveText('開発用カテゴリの用語集');
	});
});

test.describe('用語集 用語一覧ページ', () => {
	test('ページタイトルと用語の見出し・説明が定義順に表示される', async ({ page }) => {
		const dictionaryPage = new DictionaryPage(page);
		await dictionaryPage.goto('/dictionary/_mock');

		await expect(page).toHaveTitle(/開発用カテゴリの用語集/);

		await expect(dictionaryPage.termItems).toHaveCount(2);
		await expect(dictionaryPage.termItems.locator('h2')).toHaveText(['開発用用語', '開発用用語2']);
		await expect(dictionaryPage.getTermItem('example')).toContainText('これは開発用の用語です。');
	});

	test('パンくずリストから用語集のトップへ戻れる', async ({ page }) => {
		const dictionaryPage = new DictionaryPage(page);
		await dictionaryPage.goto('/dictionary/_mock');

		await expect(dictionaryPage.breadcrumbs).toContainText('開発用カテゴリ');

		await dictionaryPage.breadcrumbs.getByRole('link', { name: '用語集' }).click();

		await expect(page).toHaveURL(/\/dictionary$/);
		await expect(dictionaryPage.heading).toHaveText('用語集');
	});

	test('ハッシュ付きURLでアクセスすると該当の用語が表示される', async ({ page }) => {
		const dictionaryPage = new DictionaryPage(page);
		await page.setViewportSize({ width: 375, height: 400 });
		await dictionaryPage.goto('/dictionary/rope-work#turn');

		const target = dictionaryPage.getTermItem('turn');
		await expect(target).toContainText('ターン');
		await expect(target).toBeInViewport();
	});

	test('存在しないカテゴリは404になる', async ({ page }) => {
		const response = await page.goto('/dictionary/non-existent');

		expect(response?.status()).toBe(404);
	});
});
