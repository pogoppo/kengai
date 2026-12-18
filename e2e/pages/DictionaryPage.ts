import { type Page, type Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class DictionaryPage extends BasePage {
	readonly heading: Locator;
	readonly breadcrumbs: Locator;
	readonly categoryLinks: Locator;
	readonly termItems: Locator;

	constructor(page: Page) {
		super(page);
		this.heading = page.locator('h1');
		this.breadcrumbs = page.locator('.breadcrumbs');
		this.categoryLinks = page.locator('.category-list a');
		this.termItems = page.locator('.term-item');
	}

	getCategoryLink(category: string): Locator {
		return this.page.locator(`.category-list a[href$="/dictionary/${category}"]`);
	}

	getTermItem(key: string): Locator {
		return this.page.locator(`#${key}.term-item`);
	}
}
