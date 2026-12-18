import { test, expect } from '@playwright/test';
import { CategoryPage } from '../pages/CategoryPage';
import { MOCK_ARTICLES, MOCK_CATEGORY } from '../fixtures/test-data';

test.describe('カテゴリページ', () => {
	test('カテゴリ名と記事一覧が表示される', async ({ page }) => {
		const category = new CategoryPage(page);
		await category.goto(`/category/${MOCK_CATEGORY.slug}`);

		await expect(page).toHaveTitle(new RegExp(MOCK_CATEGORY.label));
		await expect(category.heading).toHaveText(MOCK_CATEGORY.label);
		await expect(category.breadcrumbs).toContainText(MOCK_CATEGORY.label);
		await expect(category.articles.titles).toHaveText([
			MOCK_ARTICLES.example.title,
			MOCK_ARTICLES.example2.title
		]);
	});

	test('パンくずリストからホームへ戻れる', async ({ page }) => {
		const category = new CategoryPage(page);
		await category.goto(`/category/${MOCK_CATEGORY.slug}`);

		await category.breadcrumbLink('KENGAI').click();

		await expect(page).toHaveURL('/');
	});

	test('存在しないカテゴリは404になる', async ({ page }) => {
		const response = await page.goto('/category/non-existent');

		expect(response?.status()).toBe(404);
	});
});
