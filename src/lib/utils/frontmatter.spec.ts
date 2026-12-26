import { describe, it, expect } from 'vitest';
import { parseFrontmatter } from './frontmatter';

describe('parseFrontmatter', () => {
	it('記事で使っている形式の値を読み取り、本文と分けること', () => {
		const source = [
			'---',
			"title: 'ステルス張り'",
			'description: "二重テグス結び（Double Fisherman\'s Knot）"',
			"tags: ['タープ泊', 'ポール数:1本']",
			'published: true',
			"date: '2026-01-28'",
			'---',
			'',
			'# 本文',
			''
		].join('\n');

		expect(parseFrontmatter(source)).toEqual({
			data: {
				title: 'ステルス張り',
				description: "二重テグス結び（Double Fisherman's Knot）",
				tags: ['タープ泊', 'ポール数:1本'],
				published: true,
				date: '2026-01-28'
			},
			content: '\n# 本文\n'
		});
	});

	it('クォートなしの値・数値・null・エスケープ・コメントを扱えること', () => {
		const { data } = parseFrontmatter(
			[
				'---',
				'# コメント行',
				'plain: タープ泊 # 行末コメント',
				'off: false',
				'count: 12',
				'ratio: -3.5',
				'empty:',
				'tilde: ~',
				"quote: 'It''s'",
				'escaped: "a\\"b"',
				'list: [a, "b, c", 1, true]',
				'none: []',
				'---'
			].join('\n')
		);

		expect(data).toEqual({
			plain: 'タープ泊',
			off: false,
			count: 12,
			ratio: -3.5,
			empty: null,
			tilde: null,
			quote: "It's",
			escaped: 'a"b',
			list: ['a', 'b, c', 1, true],
			none: []
		});
	});

	it('CRLFとBOMを扱えること', () => {
		expect(parseFrontmatter("\uFEFF---\r\ntitle: 'A'\r\n---\r\n本文\r\n")).toEqual({
			data: { title: 'A' },
			content: '本文\r\n'
		});
	});

	it('フロントマターが無い場合は本文だけを返すこと', () => {
		expect(parseFrontmatter('# 本文\n')).toEqual({ data: {}, content: '# 本文\n' });
	});

	it('本文が無い場合は空文字を返すこと', () => {
		expect(parseFrontmatter("---\ntitle: 'A'\n---")).toEqual({
			data: { title: 'A' },
			content: ''
		});
	});

	it.each([
		['閉じの区切りが無い', "---\ntitle: 'A'\n"],
		['ブロック形式の配列', '---\ntags:\n  - a\n---\n'],
		['閉じられていないクォート', "---\ntitle: 'A\n---\n"],
		['閉じられていない配列', "---\ntags: ['a', 'b'\n---\n"],
		['重複したキー', "---\ntitle: 'A'\ntitle: 'B'\n---\n"],
		['未対応の書き方', '---\ndata: {a: 1}\n---\n']
	])('%sはエラーにすること', (_, source) => {
		expect(() => parseFrontmatter(source)).toThrow(/フロントマターの\d+行目/);
	});
});
