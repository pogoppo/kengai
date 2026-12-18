import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class FaqPage extends BasePage {
	readonly sectionHeadings: Locator;
	readonly items: Locator;

	constructor(page: Page) {
		super(page);
		this.sectionHeadings = page.getByRole('main').getByRole('heading', { level: 2 });
		this.items = page.locator('details.accordion-item');
	}

	item(id: string) {
		const root = this.page.locator(`details#${id}`);
		return {
			root,
			summary: root.locator('summary'),
			content: root.locator('.item-content')
		};
	}
}
