import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class DictionaryPage extends BasePage {
	readonly heading: Locator;
	readonly categoryLinks: Locator;
	readonly terms: Locator;
	readonly termLabels: Locator;

	constructor(page: Page) {
		super(page);
		this.heading = page.getByRole('heading', { level: 1 });
		this.categoryLinks = page.locator('.category-list a');
		this.terms = page.locator('.term-item');
		this.termLabels = this.terms.getByRole('heading', { level: 2 });
	}

	categoryLink(category: string): Locator {
		return this.page.locator(`.category-list a[href="/dictionary/${category}"]`);
	}

	term(key: string): Locator {
		return this.page.locator(`.term-item#${key}`);
	}
}
