import { dictionary } from '#lib/data/dictionary/index.js';
import type { Dictionary, GlossaryEntry, GlossaryItem } from '#lib/types/dictionary.js';

export class DictionaryRepository {
	private dictionary: Dictionary;

	constructor(dictionary: Dictionary) {
		this.dictionary = dictionary;
	}

	/**
	 * カテゴリとキーで用語を取得
	 */
	find(category: string, key: string): GlossaryEntry | undefined {
		if (!Object.hasOwn(this.dictionary, category)) return undefined;
		const entries = this.dictionary[category];
		if (!Object.hasOwn(entries, key)) return undefined;
		return entries[key];
	}

	/**
	 * カテゴリの用語をキー付きで取得（定義順）
	 */
	findByCategory(category: string): GlossaryItem[] {
		if (!Object.hasOwn(this.dictionary, category)) return [];
		return Object.entries(this.dictionary[category]).map(([key, entry]) => ({ key, ...entry }));
	}

	/**
	 * 用語が1つ以上あるカテゴリのリストを取得
	 */
	getAllCategories(): string[] {
		return Object.keys(this.dictionary).filter(
			(category) => Object.keys(this.dictionary[category]).length > 0
		);
	}
}

export const dictionaryRepository = new DictionaryRepository(dictionary);
