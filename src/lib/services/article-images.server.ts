import { parse, type HTMLElement } from 'node-html-parser';
import { imageSizeFromFile } from 'image-size/fromFile';
import { join } from 'path';

const LOCAL_IMAGE_PREFIX = '/images/';

/** `static/` 配下の実ファイルから寸法を読む */
export type ImageDimensions = { width: number; height: number };
export type DimensionResolver = (src: string) => Promise<ImageDimensions | undefined>;
export const readStaticImageDimensions: DimensionResolver = async (src) => {
	try {
		const { width, height } = await imageSizeFromFile(
			join(process.cwd(), 'static', decodeURIComponent(src))
		);
		return width && height ? { width, height } : undefined;
	} catch {
		return undefined;
	}
};

/** 未指定の場合だけ属性を設定する */
const setIfAbsent = (img: HTMLElement, name: string, value: string): void => {
	if (!img.hasAttribute(name)) {
		img.setAttribute(name, value);
	}
};

export const enhanceArticleImages = async (
	html: string,
	resolveDimensions: DimensionResolver = readStaticImageDimensions
): Promise<string> => {
	const root = parse(html);
	const images = root
		.querySelectorAll('img')
		.filter((img) => img.getAttribute('src')?.startsWith(LOCAL_IMAGE_PREFIX));

	if (images.length === 0) {
		return html;
	}

	await Promise.all(
		images.map(async (img, index) => {
			const dimensions = await resolveDimensions(img.getAttribute('src')!);
			if (dimensions && !img.hasAttribute('width') && !img.hasAttribute('height')) {
				img.setAttribute('width', String(dimensions.width));
				img.setAttribute('height', String(dimensions.height));
			}

			setIfAbsent(img, 'decoding', 'async');
			if (index === 0) {
				setIfAbsent(img, 'fetchpriority', 'high');
			} else {
				setIfAbsent(img, 'loading', 'lazy');
			}
		})
	);

	return root.toString();
};
