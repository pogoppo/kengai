import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { ArticleListSection } from './ArticleListSection';

export class SearchPage extends BasePage {
	readonly searchInput: Locator;
	readonly searchSubmitButton: Locator;
	readonly resultHeading: Locator;
	readonly queryEmptyMessage: Locator;
	readonly articles: ArticleListSection;

	constructor(page: Page) {
		super(page);
		const main = page.getByRole('main');
		this.searchInput = main.getByRole('searchbox', { name: '検索キーワード' });
		this.searchSubmitButton = main.getByRole('button', { name: '検索', exact: true });
		this.resultHeading = main.locator('.search-heading');
		this.queryEmptyMessage = main.locator('.query-empty');
		this.articles = new ArticleListSection(main);
	}

	async gotoSearch(query?: string) {
		return this.goto(query ? `/search?q=${encodeURIComponent(query)}` : '/search');
	}

	async search(query: string) {
		await this.searchInput.fill(query);
		await this.searchSubmitButton.click();
	}
}
