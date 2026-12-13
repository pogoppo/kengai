import { articles } from '#lib/data/articles/ja/index.js';
import type { ArticleSummary } from '#lib/types/article.js';
import { toArticleKey } from '#lib/utils/article.js';

export class ArticleRepository {
	private articles: ArticleSummary[];
	private keyIndex: Map<string, ArticleSummary>;
	private categoryIndex: Map<string, ArticleSummary[]>;

	constructor(articles: ArticleSummary[]) {
		this.articles = articles;

		// 記事キー（category/slug）インデックスを構築
		this.keyIndex = new Map(articles.map((article) => [toArticleKey(article), article]));

		// categoryインデックスを構築
		this.categoryIndex = new Map();
		for (const article of articles) {
			if (!this.categoryIndex.has(article.category)) {
				this.categoryIndex.set(article.category, []);
			}
			this.categoryIndex.get(article.category)!.push(article);
		}
	}

	/**
	 * 全記事を取得
	 */
	findAll(): ArticleSummary[] {
		return this.articles;
	}

	/**
	 * カテゴリとslugで記事を取得
	 */
	find(category: string, slug: string): ArticleSummary | undefined {
		return this.keyIndex.get(toArticleKey({ category, slug }));
	}

	/**
	 * 複数の記事キー（category/slug）で記事を取得
	 */
	findByKeys(keys: string[]): ArticleSummary[] {
		return keys
			.map((key) => this.keyIndex.get(key))
			.filter((article): article is ArticleSummary => article !== undefined);
	}

	/**
	 * カテゴリで記事を絞り込む
	 */
	findByCategory(category: string): ArticleSummary[] {
		return this.categoryIndex.get(category) || [];
	}

	/**
	 * 全カテゴリのリストを取得
	 */
	getAllCategories(): string[] {
		return [...this.categoryIndex.keys()];
	}
}

export const articleRepository = new ArticleRepository(articles);
