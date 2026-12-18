import dictionaryData from './ja.json';
import type { Dictionary } from '#lib/types/dictionary.js';

function createDictionary(): Dictionary {
	return Object.fromEntries(
		Object.entries(dictionaryData as Dictionary)
			// アンダースコアで始まるカテゴリはプロダクション以外の場合のみ含める
			.filter(([category]) => import.meta.env.MODE !== 'production' || !category.startsWith('_'))
	);
}

export const dictionary: Dictionary = createDictionary();
