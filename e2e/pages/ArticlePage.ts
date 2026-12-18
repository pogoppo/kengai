import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ArticlePage extends BasePage {
	readonly title: Locator;
	readonly categoryLink: Locator;
	readonly tagLinks: Locator;
	readonly content: Locator;
	readonly dates: Locator;
	readonly favoriteButton: Locator;

	constructor(page: Page) {
		super(page);
		const article = page.getByRole('main').getByRole('article');
		this.title = article.getByRole('heading', { level: 1 });
		this.categoryLink = article.locator('.article-category a');
		this.tagLinks = article.locator('.article-tags a');
		this.content = article.locator('.article-content');
		this.dates = article.locator('article-date');
		this.favoriteButton = this.globalNavigation.getByRole('button', { name: 'お気に入り登録' });
	}

	tagLink(tag: string): Locator {
		return this.tagLinks.filter({ hasText: `#${tag}` });
	}

	/**
	 * 記事本文中の用語（<glossary-term>）。Shadow DOM内のボタンとPopoverを含む
	 */
	glossaryTerm(key: string) {
		const root = this.content.locator(`glossary-term[key="${key}"]`);
		return {
			root,
			trigger: root.getByRole('button'),
			popover: root.getByRole('dialog')
		};
	}

	/**
	 * 記事本文中のリンクカード（<link-card>）
	 */
	linkCard(slug: string): Locator {
		return this.content.locator(`link-card[slug="${slug}"]`).getByRole('link');
	}

	async toggleFavorite() {
		await this.favoriteButton.click();
	}
}
