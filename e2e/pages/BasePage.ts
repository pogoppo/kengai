import { expect, type Locator, type Page } from '@playwright/test';

export class BasePage {
	readonly page: Page;
	readonly header: Locator;
	readonly offlineInfo: Locator;
	readonly breadcrumbs: Locator;
	readonly globalNavigation: Locator;
	readonly searchButton: Locator;
	readonly backToTopButton: Locator;
	readonly modal: Locator;
	readonly toast: Locator;

	constructor(page: Page) {
		this.page = page;
		this.header = page.locator('.global-header');
		this.offlineInfo = page.locator('.offline-info');
		this.breadcrumbs = page.getByRole('navigation', { name: 'パンくずナビゲーション' });
		this.globalNavigation = page.getByRole('navigation', { name: 'グローバルナビゲーション' });
		this.searchButton = this.globalNavigation.getByRole('button', { name: '記事検索' });
		this.backToTopButton = this.globalNavigation.getByRole('button', { name: 'トップへ戻る' });
		this.modal = page.getByRole('dialog', { name: '記事検索' });
		this.toast = page.locator('toast-item');
	}

	/**
	 * ページを開き、ハイドレーションが完了するまで待つ。
	 * プリレンダリングされたHTMLはハイドレーション前でも表示されるため、
	 * 待たずに操作するとイベントハンドラが登録されておらずテストが不安定になる。
	 */
	async goto(path: string) {
		const response = await this.page.goto(path);
		await this.waitForHydration();
		return response;
	}

	/**
	 * オフライン情報はonMount後に初めて中身が描画されるため、ハイドレーション完了の目印に使う
	 */
	async waitForHydration() {
		await expect(this.offlineInfo.locator('> *').first()).toBeAttached();
	}

	navigationLink(name: 'ホーム' | 'お気に入り' | 'FAQ'): Locator {
		return this.globalNavigation.getByRole('link', { name });
	}

	breadcrumbLink(name: string): Locator {
		return this.breadcrumbs.getByRole('link', { name });
	}

	async openSearchModal() {
		await this.searchButton.click();
		await expect(this.modal).toBeVisible();
	}
}
