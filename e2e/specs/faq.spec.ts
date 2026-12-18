import { test, expect } from '@playwright/test';
import { FaqPage } from '../pages/FaqPage';

test.describe('FAQページ', () => {
	test('タイトル・パンくずリスト・セクションが表示される', async ({ page }) => {
		const faq = new FaqPage(page);
		await faq.goto('/faq');

		await expect(page).toHaveTitle(/よくある質問/);
		await expect(faq.breadcrumbs).toContainText('よくある質問');
		await expect(faq.sectionHeadings.first()).toBeVisible();
		await expect(faq.items.first()).toBeVisible();
	});

	test('項目をクリックして開閉できる', async ({ page }) => {
		const faq = new FaqPage(page);
		await faq.goto('/faq');

		const id = await faq.items.first().getAttribute('id');
		const item = faq.item(id!);
		await expect(item.content).toBeHidden();

		await item.summary.click();
		await expect(item.root).toHaveAttribute('open');
		await expect(item.content).toBeVisible();

		await item.summary.click();
		await expect(item.root).not.toHaveAttribute('open');
		await expect(item.content).toBeHidden();
	});

	test('ハッシュ付きURLでアクセスすると該当項目が開いて表示される', async ({ page }) => {
		const faq = new FaqPage(page);
		await faq.goto('/faq');
		// ページ下部の項目を使い、スクロールされることも確認する
		const id = await faq.items.last().getAttribute('id');

		await faq.goto(`/faq#${id}`);

		const item = faq.item(id!);
		await expect(item.root).toHaveAttribute('open');
		await expect(item.content).toBeVisible();
		await expect(item.summary).toBeInViewport();
	});
});
