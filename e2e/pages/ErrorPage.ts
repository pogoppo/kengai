import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ErrorPage extends BasePage {
	readonly heading: Locator;
	readonly backToHomeLink: Locator;

	constructor(page: Page) {
		super(page);
		this.heading = page.getByRole('heading', { level: 1 });
		this.backToHomeLink = page.getByRole('main').getByRole('link', { name: 'ホームに戻る' });
	}
}
