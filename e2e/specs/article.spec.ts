import { test, expect } from '@playwright/test';
import { ArticlePage } from '../pages/ArticlePage';
import { MOCK_ARTICLES, MOCK_CATEGORY, MOCK_TERMS } from '../fixtures/test-data';

const article = MOCK_ARTICLES.example;

test.describe('記事ページ', () => {
	test('タイトル・カテゴリ・タグ・公開日・更新日が表示される', async ({ page }) => {
		const articlePage = new ArticlePage(page);
		await articlePage.goto(article.path);

		await expect(page).toHaveTitle(new RegExp(article.title));
		await expect(articlePage.title).toHaveText(article.title);
		await expect(articlePage.categoryLink).toHaveText(MOCK_CATEGORY.label);
		await expect(articlePage.tagLinks).toHaveText(article.tags.map((tag) => `#${tag}`));
		await expect(articlePage.dates.locator('time')).toHaveText([
			article.published,
			article.updated
		]);
	});

	test('パンくずリストにカテゴリと記事タイトルが表示され、カテゴリへ戻れる', async ({ page }) => {
		const articlePage = new ArticlePage(page);
		await articlePage.goto(article.path);

		await expect(articlePage.breadcrumbs).toContainText(article.title);

		await articlePage.breadcrumbLink(MOCK_CATEGORY.label).click();

		await expect(page).toHaveURL(`/category/${MOCK_CATEGORY.slug}`);
	});

	test('カテゴリのリンクからカテゴリページへ遷移できる', async ({ page }) => {
		const articlePage = new ArticlePage(page);
		await articlePage.goto(article.path);

		await articlePage.categoryLink.click();

		await expect(page).toHaveURL(`/category/${MOCK_CATEGORY.slug}`);
	});

	test('タグのリンクからタグ検索できる', async ({ page }) => {
		const articlePage = new ArticlePage(page);
		await articlePage.goto(article.path);

		await articlePage.tagLink('タグ2').click();

		await expect(page).toHaveURL(`/search?q=${encodeURIComponent('#タグ2')}`);
		await expect(page.getByRole('main').getByRole('link', { name: article.title })).toBeVisible();
	});

	test('本文中のリンクカードから記事へ遷移できる', async ({ page }) => {
		const articlePage = new ArticlePage(page);
		await articlePage.goto(article.path);

		const card = articlePage.linkCard('example2');
		await expect(card).toContainText(MOCK_ARTICLES.example2.title);
		await card.click();

		await expect(page).toHaveURL(MOCK_ARTICLES.example2.path);
	});

	test.describe('用語Popover', () => {
		test('用語をクリックすると説明が表示され、Escapeで閉じる', async ({ page }) => {
			const articlePage = new ArticlePage(page);
			await articlePage.goto(article.path);

			const term = articlePage.glossaryTerm(MOCK_TERMS.example.key);
			await expect(term.popover).toBeHidden();

			await term.trigger.click();

			await expect(term.popover).toBeVisible();
			await expect(term.popover).toHaveAccessibleName(MOCK_TERMS.example.label);
			await expect(term.popover).toContainText(MOCK_TERMS.example.description);

			await page.keyboard.press('Escape');

			await expect(term.popover).toBeHidden();
		});

		test('辞書に存在しない用語はテキストのみ表示される', async ({ page }) => {
			const articlePage = new ArticlePage(page);
			await articlePage.goto(article.path);

			const term = articlePage.glossaryTerm('non-existent');
			await expect(term.root).toHaveText('テキストだけ');
			await expect(term.trigger).toHaveCount(0);
		});
	});

	test('存在しない記事は404になる', async ({ page }) => {
		const response = await page.goto(`/article/${MOCK_CATEGORY.slug}/non-existent`);

		expect(response?.status()).toBe(404);
	});
});
