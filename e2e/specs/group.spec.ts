import { test, expect } from '@playwright/test';
import { GroupPage } from '../pages/GroupPage';
import { MOCK_ARTICLES, MOCK_CATEGORY, MOCK_GROUP } from '../fixtures/test-data';

test.describe('グループページ', () => {
	test('グループの情報とカテゴリごとの記事一覧が表示される', async ({ page }) => {
		const group = new GroupPage(page);
		await group.goto(`/group/${MOCK_GROUP.slug}`);

		await expect(page).toHaveTitle(new RegExp(MOCK_GROUP.label));
		await expect(group.heading).toHaveText(MOCK_GROUP.label);
		await expect(group.description).toHaveText(MOCK_GROUP.description);
		await expect(group.breadcrumbs).toContainText(MOCK_GROUP.label);

		const section = group.section(MOCK_CATEGORY.label);
		await expect(section.articles.titles).toHaveText([
			MOCK_ARTICLES.example.title,
			MOCK_ARTICLES.example2.title
		]);
	});

	test('記事一覧から記事ページへ遷移できる', async ({ page }) => {
		const group = new GroupPage(page);
		await group.goto(`/group/${MOCK_GROUP.slug}`);

		await group.section(MOCK_CATEGORY.label).articles.link(MOCK_ARTICLES.example.title).click();

		await expect(page).toHaveURL(MOCK_ARTICLES.example.path);
	});

	test('「全項目を見る」からカテゴリページへ遷移できる', async ({ page }) => {
		const group = new GroupPage(page);
		await group.goto(`/group/${MOCK_GROUP.slug}`);

		await group.section(MOCK_CATEGORY.label).moreLink.click();

		await expect(page).toHaveURL(`/category/${MOCK_CATEGORY.slug}`);
	});

	test('存在しないグループは404になる', async ({ page }) => {
		const response = await page.goto('/group/non-existent');

		expect(response?.status()).toBe(404);
	});
});
