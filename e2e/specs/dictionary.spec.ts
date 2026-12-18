import { test, expect } from '@playwright/test';
import { DictionaryPage } from '../pages/DictionaryPage';
import { MOCK_CATEGORY, MOCK_TERMS } from '../fixtures/test-data';

test.describe('用語集 カテゴリ一覧ページ', () => {
	test('タイトル・パンくずリスト・カテゴリ一覧が表示される', async ({ page }) => {
		const dictionary = new DictionaryPage(page);
		await dictionary.goto('/dictionary');

		await expect(page).toHaveTitle(/用語集/);
		await expect(dictionary.heading).toHaveText('用語集');
		await expect(dictionary.breadcrumbs).toContainText('用語集');
		await expect(dictionary.categoryLink(MOCK_CATEGORY.slug)).toHaveText(MOCK_CATEGORY.label);
		await expect(dictionary.categoryLink('rope-work')).toHaveText('ロープワーク');
	});

	test('カテゴリをクリックすると用語一覧へ遷移できる', async ({ page }) => {
		const dictionary = new DictionaryPage(page);
		await dictionary.goto('/dictionary');

		await dictionary.categoryLink(MOCK_CATEGORY.slug).click();

		await expect(page).toHaveURL(`/dictionary/${MOCK_CATEGORY.slug}`);
		await expect(dictionary.heading).toHaveText(`${MOCK_CATEGORY.label}の用語集`);
	});
});

test.describe('用語集 用語一覧ページ', () => {
	test('用語の見出しと説明が定義順に表示される', async ({ page }) => {
		const dictionary = new DictionaryPage(page);
		await dictionary.goto(`/dictionary/${MOCK_CATEGORY.slug}`);

		await expect(page).toHaveTitle(new RegExp(`${MOCK_CATEGORY.label}の用語集`));
		await expect(dictionary.termLabels).toHaveText([
			MOCK_TERMS.example.label,
			MOCK_TERMS.example2.label
		]);
		await expect(dictionary.term(MOCK_TERMS.example.key)).toContainText(
			MOCK_TERMS.example.description
		);
	});

	test('パンくずリストから用語集のトップへ戻れる', async ({ page }) => {
		const dictionary = new DictionaryPage(page);
		await dictionary.goto(`/dictionary/${MOCK_CATEGORY.slug}`);
		await expect(dictionary.breadcrumbs).toContainText(MOCK_CATEGORY.label);

		await dictionary.breadcrumbLink('用語集').click();

		await expect(page).toHaveURL('/dictionary');
		await expect(dictionary.heading).toHaveText('用語集');
	});

	test('ハッシュ付きURLでアクセスすると該当の用語が表示される', async ({ page }) => {
		const dictionary = new DictionaryPage(page);
		await page.setViewportSize({ width: 375, height: 400 });
		await dictionary.goto('/dictionary/rope-work#turn');

		const target = dictionary.term('turn');
		await expect(target).toContainText('ターン');
		await expect(target).toBeInViewport();
	});

	test('存在しないカテゴリは404になる', async ({ page }) => {
		const response = await page.goto('/dictionary/non-existent');

		expect(response?.status()).toBe(404);
	});
});
