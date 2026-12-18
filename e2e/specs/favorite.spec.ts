import { test, expect } from '@playwright/test';
import { ArticlePage } from '../pages/ArticlePage';
import { FavoritePage } from '../pages/FavoritePage';
import { MOCK_ARTICLES } from '../fixtures/test-data';

const { example, example2 } = MOCK_ARTICLES;

test.describe('記事ページのお気に入りボタン', () => {
	test('お気に入りに登録するとボタンが押下状態になり、トーストが表示される', async ({ page }) => {
		const articlePage = new ArticlePage(page);
		await articlePage.goto(example.path);
		await expect(articlePage.favoriteButton).toHaveAttribute('aria-pressed', 'false');

		await articlePage.toggleFavorite();

		await expect(articlePage.favoriteButton).toHaveAttribute('aria-pressed', 'true');
		await expect(articlePage.toast).toHaveText('お気に入りに追加しました');
	});

	test('登録状態はリロード後も保持される', async ({ page }) => {
		const articlePage = new ArticlePage(page);
		await articlePage.goto(example.path);
		await articlePage.toggleFavorite();
		await expect(articlePage.favoriteButton).toHaveAttribute('aria-pressed', 'true');

		await page.reload();
		await articlePage.waitForHydration();

		await expect(articlePage.favoriteButton).toHaveAttribute('aria-pressed', 'true');
	});

	test('もう一度押すと登録を解除できる', async ({ page }) => {
		const articlePage = new ArticlePage(page);
		await articlePage.goto(example.path);
		await articlePage.toggleFavorite();
		await expect(articlePage.favoriteButton).toHaveAttribute('aria-pressed', 'true');

		await articlePage.toggleFavorite();

		await expect(articlePage.favoriteButton).toHaveAttribute('aria-pressed', 'false');
		await expect(articlePage.toast.last()).toHaveText('お気に入りから削除しました');
	});

	test('トーストは閉じるボタンで閉じられる', async ({ page }) => {
		const articlePage = new ArticlePage(page);
		await articlePage.goto(example.path);
		await articlePage.toggleFavorite();
		await expect(articlePage.toast).toBeVisible();

		await articlePage.toast.getByRole('button', { name: '閉じる' }).click();

		await expect(articlePage.toast).toHaveCount(0);
	});

	test('記事ページ以外にはお気に入りボタンが表示されない', async ({ page }) => {
		const articlePage = new ArticlePage(page);
		await articlePage.goto('/');

		await expect(articlePage.searchButton).toBeVisible();
		await expect(articlePage.favoriteButton).toHaveCount(0);
	});
});

test.describe('お気に入りページ', () => {
	test('記事ページで登録した記事が一覧に表示される', async ({ page }) => {
		const articlePage = new ArticlePage(page);
		const favorite = new FavoritePage(page);
		await articlePage.goto(example.path);
		await articlePage.toggleFavorite();
		await expect(articlePage.favoriteButton).toHaveAttribute('aria-pressed', 'true');

		await favorite.navigationLink('お気に入り').click();

		await expect(page).toHaveURL('/favorite');
		await expect(favorite.articles.titles).toHaveText([example.title]);
	});

	test('未登録の場合は空のメッセージが表示され、編集ボタンは無効', async ({ page }) => {
		const favorite = new FavoritePage(page);
		await favorite.goto('/favorite');

		await expect(favorite.emptyMessage).toBeVisible();
		await expect(favorite.editButton).toBeDisabled();
	});

	test('編集モードではチェックボックスが表示され、未選択の間は削除ボタンが無効', async ({
		page
	}) => {
		const favorite = new FavoritePage(page);
		await favorite.gotoWithFavorites([example.key, example2.key]);
		await expect(favorite.checkbox(example.title)).toHaveCount(0);

		await favorite.editButton.click();

		await expect(favorite.editButton).toHaveText('キャンセル');
		await expect(favorite.checkbox(example.title)).toBeVisible();
		await expect(favorite.deleteButton).toBeDisabled();

		await favorite.checkbox(example.title).check();
		await expect(favorite.deleteButton).toBeEnabled();
	});

	test('キャンセルすると選択が解除され編集モードを抜ける', async ({ page }) => {
		const favorite = new FavoritePage(page);
		await favorite.gotoWithFavorites([example.key, example2.key]);
		await favorite.editButton.click();
		await favorite.checkbox(example.title).check();

		await favorite.editButton.click();

		await expect(favorite.editButton).toHaveText('編集');
		await expect(favorite.deleteButton).toBeHidden();
		await expect(favorite.articles.items).toHaveCount(2);
	});

	test('選択した記事を削除できる', async ({ page }) => {
		const favorite = new FavoritePage(page);
		await favorite.gotoWithFavorites([example.key, example2.key]);
		await favorite.editButton.click();
		await favorite.checkbox(example.title).check();

		await favorite.deleteChecked({ accept: true });

		await expect(favorite.articles.titles).toHaveText([example2.title]);
		await expect(favorite.toast).toHaveText('選択した項目を削除しました');
		await expect(favorite.editButton).toHaveText('編集');
		expect(await favorite.storedFavorites()).toEqual([example2.key]);
	});

	test('すべて削除すると空のメッセージが表示され、編集ボタンが無効になる', async ({ page }) => {
		const favorite = new FavoritePage(page);
		await favorite.gotoWithFavorites([example.key, example2.key]);
		await favorite.editButton.click();
		await favorite.checkbox(example.title).check();
		await favorite.checkbox(example2.title).check();

		await favorite.deleteChecked({ accept: true });

		await expect(favorite.emptyMessage).toBeVisible();
		await expect(favorite.editButton).toBeDisabled();
		expect(await favorite.storedFavorites()).toEqual([]);
	});

	test('確認ダイアログでキャンセルすると削除されない', async ({ page }) => {
		const favorite = new FavoritePage(page);
		await favorite.gotoWithFavorites([example.key, example2.key]);
		await favorite.editButton.click();
		await favorite.checkbox(example.title).check();

		await favorite.deleteChecked({ accept: false });

		await expect(favorite.articles.items).toHaveCount(2);
		await expect(favorite.checkbox(example.title)).toBeChecked();
		expect(await favorite.storedFavorites()).toEqual([example.key, example2.key]);
	});
});
