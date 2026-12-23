import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { MOCK_ARTICLES, MOCK_CATEGORY, MOCK_FEATURE } from '../fixtures/test-data';

test.describe('ホームページ', () => {
	test('タイトル・検索バー・特集・カテゴリが表示される', async ({ page }) => {
		const home = new HomePage(page);
		await home.goto('/');

		await expect(page).toHaveTitle(/KENGAI/);
		await expect(home.searchInput).toBeVisible();
		const feature = home.featureLink(MOCK_FEATURE.href);
		await expect(feature).toContainText(MOCK_FEATURE.label);
		await expect(feature).toContainText(MOCK_FEATURE.description);
		await expect(home.categoryLink(MOCK_CATEGORY.slug)).toContainText(MOCK_CATEGORY.label);
	});

	test('キーワードを入力して検索ページへ遷移できる', async ({ page }) => {
		const home = new HomePage(page);
		await home.goto('/');

		await home.search(MOCK_ARTICLES.example.title);

		await expect(page).toHaveURL(`/search?q=${encodeURIComponent(MOCK_ARTICLES.example.title)}`);
	});

	test('空のキーワードでは検索しない', async ({ page }) => {
		const home = new HomePage(page);
		await home.goto('/');

		await home.search('   ');

		await expect(page).toHaveURL('/');
	});

	test('特集からリンク先へ遷移できる', async ({ page }) => {
		const home = new HomePage(page);
		await home.goto('/');

		await home.featureLink(MOCK_FEATURE.href).click();

		await expect(page).toHaveURL(MOCK_FEATURE.href);
	});

	test('カテゴリからカテゴリページへ遷移できる', async ({ page }) => {
		const home = new HomePage(page);
		await home.goto('/');

		await home.categoryLink(MOCK_CATEGORY.slug).click();

		await expect(page).toHaveURL(`/category/${MOCK_CATEGORY.slug}`);
	});
});
