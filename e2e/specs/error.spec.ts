import { test, expect } from '@playwright/test';
import { ErrorPage } from '../pages/ErrorPage';

test.describe('エラーページ', () => {
	test('存在しないURLでは404ページが表示され、ホームに戻れる', async ({ page }) => {
		const errorPage = new ErrorPage(page);
		const response = await errorPage.goto('/non-existent-page');

		expect(response?.status()).toBe(404);
		await expect(page).toHaveTitle(/404 Not Found/);
		await expect(errorPage.heading).toContainText('404');
		await expect(page.getByText('お探しのページは見つかりませんでした。')).toBeVisible();

		await errorPage.backToHomeLink.click();

		await expect(page).toHaveURL('/');
	});
});
