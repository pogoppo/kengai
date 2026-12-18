import { test, expect } from '@playwright/test';
import { SearchPage } from '../pages/SearchPage';
import { HomePage } from '../pages/HomePage';
import { MOCK_ARTICLES } from '../fixtures/test-data';

test.describe('検索ページ', () => {
	test('クエリパラメータの検索結果が表示される', async ({ page }) => {
		const search = new SearchPage(page);
		await search.gotoSearch(MOCK_ARTICLES.example.title);

		await expect(search.resultHeading).toContainText(MOCK_ARTICLES.example.title);
		await expect(search.searchInput).toHaveValue(MOCK_ARTICLES.example.title);
		await expect(search.articles.link(MOCK_ARTICLES.example.title)).toBeVisible();
	});

	test('検索ページで再検索できる', async ({ page }) => {
		const search = new SearchPage(page);
		await search.gotoSearch(MOCK_ARTICLES.example.title);

		await search.search(MOCK_ARTICLES.example2.title);

		await expect(page).toHaveURL(`/search?q=${encodeURIComponent(MOCK_ARTICLES.example2.title)}`);
		await expect(search.resultHeading).toContainText(MOCK_ARTICLES.example2.title);
		await expect(search.articles.link(MOCK_ARTICLES.example2.title)).toBeVisible();
	});

	test('#から始まるキーワードでタグ検索できる', async ({ page }) => {
		const search = new SearchPage(page);
		await search.gotoSearch('#タグ2');

		// タグ2が付いているのは記事タイトル1のみ
		await expect(search.articles.link(MOCK_ARTICLES.example.title)).toBeVisible();
		await expect(search.articles.link(MOCK_ARTICLES.example2.title)).toHaveCount(0);
	});

	test('該当する記事がない場合はメッセージが表示される', async ({ page }) => {
		const search = new SearchPage(page);
		await search.gotoSearch('存在しないキーワードXYZ');

		await expect(search.resultHeading).toContainText('検索結果 0 件');
		await expect(search.articles.emptyMessage).toBeVisible();
		await expect(search.articles.items).toHaveCount(0);
	});

	test('クエリパラメータがない場合はキーワードの入力を促す', async ({ page }) => {
		const search = new SearchPage(page);
		await search.gotoSearch();

		await expect(search.queryEmptyMessage).toBeVisible();
		await expect(search.articles.items).toHaveCount(0);
	});
});

test.describe('検索モーダル', () => {
	test('グローバルナビゲーションから検索モーダルを開いて検索できる', async ({ page }) => {
		const home = new HomePage(page);
		const search = new SearchPage(page);
		await home.goto('/');

		await home.openSearchModal();
		await expect(home.modal.getByRole('searchbox')).toBeFocused();

		await home.modal.getByRole('searchbox').fill(MOCK_ARTICLES.example.title);
		await home.modal.getByRole('searchbox').press('Enter');

		await expect(page).toHaveURL(`/search?q=${encodeURIComponent(MOCK_ARTICLES.example.title)}`);
		await expect(home.modal).toBeHidden();
		await expect(search.articles.link(MOCK_ARTICLES.example.title)).toBeVisible();
	});

	test('閉じるボタンで検索モーダルを閉じられる', async ({ page }) => {
		const home = new HomePage(page);
		await home.goto('/');

		await home.openSearchModal();
		await home.modal.getByRole('button', { name: '閉じる' }).click();

		await expect(home.modal).toBeHidden();
	});
});
