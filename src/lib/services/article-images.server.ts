import { join } from 'path';
import { readImageDimensions, type ImageDimensions } from './image-dimensions.server';

export type { ImageDimensions };

const LOCAL_IMAGE_PREFIX = '/images/';

const IMG_TAG_PATTERN = /<img\b[^>]*>/gi;
const ATTRIBUTE_PATTERN = /([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

/** `static/` 配下の実ファイルから寸法を読む */
export type DimensionResolver = (src: string) => Promise<ImageDimensions | undefined>;
export const readStaticImageDimensions: DimensionResolver = async (src) => {
	try {
		return await readImageDimensions(join(process.cwd(), 'static', decodeURIComponent(src)));
	} catch {
		return undefined;
	}
};

/** `<img ...>` タグの属性を出現順に取り出す */
export const parseImgAttributes = (tag: string): Record<string, string> => {
	const inner = tag.replace(/^<img\b/i, '').replace(/\/?>$/, '');
	return Object.fromEntries(
		Array.from(inner.matchAll(ATTRIBUTE_PATTERN), ([, name, dq, sq, uq]) => [
			name.toLowerCase(),
			dq ?? sq ?? uq ?? ''
		])
	);
};

const escapeAttribute = (value: string): string =>
	value.replaceAll('&', '&amp;').replaceAll('"', '&quot;');

export const enhanceArticleImages = async (
	html: string,
	resolveDimensions: DimensionResolver = readStaticImageDimensions
): Promise<string> => {
	const images = Array.from(html.matchAll(IMG_TAG_PATTERN), ([tag]) => ({
		tag,
		attributes: parseImgAttributes(tag)
	})).filter(({ attributes }) => attributes.src?.startsWith(LOCAL_IMAGE_PREFIX));

	if (images.length === 0) {
		return html;
	}

	const dimensions = await Promise.all(
		images.map(({ attributes }) => resolveDimensions(attributes.src))
	);

	let index = 0;
	return html.replace(IMG_TAG_PATTERN, (tag) => {
		if (tag !== images[index]?.tag) {
			return tag;
		}

		const { attributes } = images[index];
		const additions: Record<string, string> = {};
		/** 未指定の場合だけ属性を追加する */
		const setIfAbsent = (name: string, value: string): void => {
			if (!(name in attributes)) {
				additions[name] = value;
			}
		};

		const size = dimensions[index];
		if (size && !('width' in attributes) && !('height' in attributes)) {
			additions.width = String(size.width);
			additions.height = String(size.height);
		}
		setIfAbsent('decoding', 'async');
		if (index === 0) {
			setIfAbsent('fetchpriority', 'high');
		} else {
			setIfAbsent('loading', 'lazy');
		}
		index++;

		const added = Object.entries(additions)
			.map(([name, value]) => ` ${name}="${escapeAttribute(value)}"`)
			.join('');
		const end = tag.match(/\s*\/?>$/)![0];
		return `${tag.slice(0, -end.length)}${added}${end}`;
	});
};
