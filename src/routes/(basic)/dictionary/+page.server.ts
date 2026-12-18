import type { PageServerLoad } from './$types';
import { dictionaryRepository } from '#lib/repositories/dictionary.js';

export const load: PageServerLoad = () => {
	return {
		categories: dictionaryRepository.getAllCategories()
	};
};
