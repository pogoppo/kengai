import { describe, it, expect, beforeEach } from 'vitest';
import { DictionaryRepository } from './dictionary';
import type { Dictionary } from '#lib/types/dictionary.js';

describe('DictionaryRepository', () => {
	let repository: DictionaryRepository;

	const mockDictionary: Dictionary = {
		tech: {
			javascript: { label: 'JavaScript', description: 'Webのプログラミング言語です。' },
			typescript: { label: 'TypeScript', description: '型付きのJavaScriptです。' }
		},
		life: {
			camping: { label: 'キャンプ', description: '野外で過ごすことです。' }
		}
	};

	beforeEach(() => {
		repository = new DictionaryRepository(mockDictionary);
	});

	describe('find', () => {
		it('カテゴリとキーが一致する場合、用語を返すこと', () => {
			expect(repository.find('tech', 'javascript')).toEqual(mockDictionary.tech.javascript);
		});

		it('キーが存在しない場合、undefinedを返すこと', () => {
			expect(repository.find('tech', 'non-existent')).toBeUndefined();
		});

		it('キーが存在してもカテゴリが異なる場合、undefinedを返すこと', () => {
			expect(repository.find('life', 'javascript')).toBeUndefined();
		});

		it('カテゴリが存在しない場合、undefinedを返すこと', () => {
			expect(repository.find('non-existent', 'javascript')).toBeUndefined();
		});

		it('プロトタイプのプロパティ名を指定しても、undefinedを返すこと', () => {
			expect(repository.find('toString', 'length')).toBeUndefined();
			expect(repository.find('tech', 'toString')).toBeUndefined();
			expect(repository.find('tech', '__proto__')).toBeUndefined();
		});
	});

	describe('findByCategory', () => {
		it('カテゴリの用語をキー付きで定義順に返すこと', () => {
			expect(repository.findByCategory('tech')).toEqual([
				{ key: 'javascript', ...mockDictionary.tech.javascript },
				{ key: 'typescript', ...mockDictionary.tech.typescript }
			]);
		});

		it('存在しないカテゴリの場合、空の配列を返すこと', () => {
			expect(repository.findByCategory('non-existent')).toEqual([]);
			expect(repository.findByCategory('toString')).toEqual([]);
		});
	});

	describe('getAllCategories', () => {
		it('用語が1つ以上あるカテゴリのみを返すこと', () => {
			const repo = new DictionaryRepository({ ...mockDictionary, empty: {} });
			expect(repo.getAllCategories()).toEqual(['tech', 'life']);
		});
	});
});
