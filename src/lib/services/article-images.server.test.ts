import { describe, it, expect, vi } from 'vitest';
import {
	enhanceArticleImages,
	parseImgAttributes,
	readStaticImageDimensions,
	type DimensionResolver
} from './article-images.server';

const resolver: DimensionResolver = vi.fn(async (src: string) =>
	src.includes('missing') ? undefined : { width: 1024, height: 576 }
);

/** 出力HTMLの `<img>` の属性を順に取り出す */
const imgAttributes = (html: string) =>
	Array.from(html.matchAll(/<img\b[^>]*>/gi), ([tag]) => parseImgAttributes(tag));

describe('enhanceArticleImages', () => {
	it('1枚目にfetchpriority="high"、2枚目以降にloading="lazy"を付与すること', async () => {
		const html = '<p><img src="/images/a.webp" alt="A"></p>\n<img src="/images/b.webp" alt="B">';

		const [first, second] = imgAttributes(await enhanceArticleImages(html, resolver));

		expect(first).toEqual({
			src: '/images/a.webp',
			alt: 'A',
			width: '1024',
			height: '576',
			decoding: 'async',
			fetchpriority: 'high'
		});
		expect(second).toEqual({
			src: '/images/b.webp',
			alt: 'B',
			width: '1024',
			height: '576',
			decoding: 'async',
			loading: 'lazy'
		});
	});

	it('/images/以外の画像は対象外とし、順番にも数えないこと', async () => {
		const html = '<img src="https://example.com/x.svg"><img src="/images/a.webp">';

		const [external, local] = imgAttributes(await enhanceArticleImages(html, resolver));

		expect(external).toEqual({ src: 'https://example.com/x.svg' });
		expect(local.fetchpriority).toBe('high');
	});

	it('既に指定されている属性は上書きしないこと', async () => {
		const html =
			'<img src="/images/a.webp" width="300" loading="lazy"><img src="/images/b.webp" loading="eager">';

		const [first, second] = imgAttributes(await enhanceArticleImages(html, resolver));

		// width/heightはどちらかが指定済みなら比率が崩れないよう両方とも触らない
		expect(first.width).toBe('300');
		expect(first.height).toBeUndefined();
		expect(first.loading).toBe('lazy');
		expect(second.loading).toBe('eager');
	});

	it('寸法が取得できない画像は寸法以外の属性だけ付与すること', async () => {
		const [img] = imgAttributes(
			await enhanceArticleImages('<img src="/images/missing.webp">', resolver)
		);

		expect(img).toEqual({
			src: '/images/missing.webp',
			decoding: 'async',
			fetchpriority: 'high'
		});
	});

	it('自己終了タグやシングルクォートの属性を保ったまま属性を追加すること', async () => {
		const html = `<img src='/images/a.webp' alt='A "quote"' />`;

		expect(await enhanceArticleImages(html, resolver)).toBe(
			`<img src='/images/a.webp' alt='A "quote"' width="1024" height="576" decoding="async" fetchpriority="high" />`
		);
	});

	it('画像以外のHTMLは変更しないこと', async () => {
		const body = '<h2 id="x">見出し</h2>\n<p>本文<br><a href="/a?b=1&amp;c=2">リンク</a></p>\n';

		expect(await enhanceArticleImages(body, resolver)).toBe(body);
		expect(await enhanceArticleImages(`${body}<img src="/images/a.webp">`, resolver)).toContain(
			body
		);
	});
});

describe('readStaticImageDimensions', () => {
	it('static配下の画像から寸法を読み取ること', async () => {
		expect(
			await readStaticImageDimensions('/images/articles/tarp/stealth/final-side.webp')
		).toEqual({ width: 1024, height: 576 });
	});

	it('ファイルが存在しない場合はundefinedを返すこと', async () => {
		expect(await readStaticImageDimensions('/images/not-found.webp')).toBeUndefined();
	});
});
