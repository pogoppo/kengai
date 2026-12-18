import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { ArticleListSection } from './ArticleListSection';

export class GroupPage extends BasePage {
	readonly heading: Locator;
	readonly description: Locator;

	constructor(page: Page) {
		super(page);
		this.heading = page.getByRole('heading', { level: 1 });
		this.description = page.locator('.group-description');
	}

	/**
	 * カテゴリごとのセクション（見出し・「全項目を見る」リンク・記事一覧）
	 */
	section(categoryLabel: string) {
		const root = this.page.locator('main section').filter({
			has: this.page.getByRole('heading', { level: 2, name: categoryLabel })
		});
		return {
			root,
			moreLink: root.getByRole('link', { name: '全項目を見る' }),
			articles: new ArticleListSection(root)
		};
	}
}
