import type { EntryGenerator, PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { dictionaryRepository } from '#lib/repositories/dictionary.js';

export const entries: EntryGenerator = () => {
	return dictionaryRepository.getAllCategories().map((category) => ({ category }));
};

export const load: PageServerLoad = ({ params }) => {
	const category = params.category;
	const terms = dictionaryRepository.findByCategory(category);

	if (terms.length === 0) {
		error(404, 'Dictionary category not found');
	}

	return {
		category,
		terms
	};
};
