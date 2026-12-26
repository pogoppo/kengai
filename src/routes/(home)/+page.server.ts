import type { PageServerLoad } from './$types';
import type { Path } from '$app/types';
import { articleRepository } from '#lib/repositories/article.js';
import { unsafeMessages } from '#lib/i18n/messages.js';
import featuresData from './_features.json';

const PRIORITIZED = ['_mock', 'tarp', 'rope-work'];

type Feature = {
	label: string;
	description: string;
	image: string;
	href: Path;
};

function createFeatures(): Feature[] {
	return (
		featuresData
			// アンダースコアで始まるフィーチャーはプロダクション以外の場合のみ含める
			.filter((feature) => import.meta.env.MODE !== 'production' || !feature.key.startsWith('_'))
			.map((feature) => ({
				label: unsafeMessages(`home.feature.${feature.key}.label`),
				description: unsafeMessages(`home.feature.${feature.key}.description`),
				image: feature.image,
				href: feature.href as Path
			}))
	);
}

export const load: PageServerLoad = () => {
	const categories = articleRepository.getAllCategories();
	categories.sort((a, b) => {
		const aIndex = PRIORITIZED.indexOf(a);
		const bIndex = PRIORITIZED.indexOf(b);
		if (aIndex === -1 && bIndex === -1) {
			return 0;
		} else if (aIndex === -1) {
			return 1;
		} else if (bIndex === -1) {
			return -1;
		} else {
			return aIndex - bIndex;
		}
	});

	return {
		features: createFeatures(),
		categories
	};
};
