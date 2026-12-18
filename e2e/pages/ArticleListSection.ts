import { type Locator } from '@playwright/test';

export class ArticleListSection {
	readonly items: Locator;
	readonly titles: Locator;
	readonly emptyMessage: Locator;

	constructor(readonly root: Locator) {
		this.items = root.locator('.article-list > li');
		this.titles = this.items.locator('.article-title');
		this.emptyMessage = root.locator('.no-articles');
	}

	link(title: string): Locator {
		return this.root.getByRole('link', { name: title });
	}
}
