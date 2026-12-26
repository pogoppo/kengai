import { articleRepository } from '#lib/repositories/article.js';
import { marked } from 'marked';
import { readFile } from 'fs/promises';
import { join } from 'path';
import type { ArticleSummary } from '#lib/types/article.js';
import { enhanceArticleImages } from './article-images.server';
import { parseFrontmatter } from '#lib/utils/frontmatter.js';

export class ArticleServiceError extends Error {
	constructor(
		public code: 'NOT_FOUND' | 'INTERNAL_ERROR',
		message: string,
		public cause?: unknown
	) {
		super(message);
		this.name = 'ArticleServiceError';
	}
}

export const getArticle = async (
	category: string,
	slug: string
): Promise<{ articleSummary: ArticleSummary; content: string }> => {
	// 記事メタデータを取得
	const articleSummary = articleRepository.find(category, slug);

	if (!articleSummary) {
		throw new ArticleServiceError('NOT_FOUND', 'Article not found');
	}

	// Markdownファイルを読み込む
	try {
		const filePath = join(
			process.cwd(),
			'src/lib/data/articles/ja',
			`${articleSummary.category}/${articleSummary.slug}.md`
		);
		const fileContent = await readFile(filePath, 'utf-8');

		// フロントマターとコンテンツを分離
		const { content } = parseFrontmatter(fileContent);

		// markedでMarkdownをHTMLに変換
		const htmlContent = await marked(content);

		// 記事内の画像に寸法・読み込み優先度などの属性を付与
		const enhancedContent = await enhanceArticleImages(htmlContent);

		return {
			articleSummary,
			content: enhancedContent
		};
	} catch (err) {
		console.error('Failed to load article content:', err);
		// 元のエラーがNOT_FOUND系か判別不能な場合はINTERNAL_ERRORとする
		// fs.readFileがENOENTを返す可能性も考慮するならここで分岐可能だが
		// 今回はデータ不整合（DBにはあるがファイルがない）として500扱いにする
		throw new ArticleServiceError('INTERNAL_ERROR', 'Failed to load article content', err);
	}
};
