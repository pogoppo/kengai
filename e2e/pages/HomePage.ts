import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
	readonly searchInput: Locator;
	readonly searchSubmitButton: Locator;
	readonly featureLinks: Locator;
	readonly categoryLinks: Locator;

	constructor(page: Page) {
		super(page);
		const main = page.getByRole('main');
		this.searchInput = main.getByRole('searchbox', { name: '検索キーワード' });
		this.searchSubmitButton = main.getByRole('button', { name: '検索', exact: true });
		this.featureLinks = page.locator('.features a');
		this.categoryLinks = page.locator('.categories a');
	}

	async search(query: string) {
		await this.searchInput.fill(query);
		await this.searchSubmitButton.click();
	}

	featureLink(href: string): Locator {
		return this.page.locator(`.features a[href="${href}"]`);
	}

	categoryLink(slug: string): Locator {
		return this.page.locator(`.categories a[href="/category/${slug}"]`);
	}
}
