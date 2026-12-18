import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { ArticleListSection } from './ArticleListSection';

export class CategoryPage extends BasePage {
	readonly heading: Locator;
	readonly articles: ArticleListSection;

	constructor(page: Page) {
		super(page);
		this.heading = page.getByRole('heading', { level: 1 });
		this.articles = new ArticleListSection(page.getByRole('main'));
	}
}
