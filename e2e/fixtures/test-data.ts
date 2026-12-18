/**
 * E2Eテストが依存する開発用データ（`_mock`）の定義。
 * 実記事の追加・変更でテストが壊れないよう、原則としてここにあるデータだけを使う。
 *
 * - 記事: src/lib/data/articles/ja/_mock/
 * - グループ: src/lib/data/groups/index.json
 * - 用語集: src/lib/data/dictionary/ja.json
 * - 表示名: src/i18n/ja.json
 */

export const MOCK_CATEGORY = {
	slug: '_mock',
	label: '開発用カテゴリ'
} as const;

export const MOCK_GROUP = {
	slug: '_mock',
	label: '開発用グループ',
	description: '開発用のダミーグループです'
} as const;

export const MOCK_ARTICLES = {
	example: {
		key: '_mock/example',
		path: '/article/_mock/example',
		title: '記事タイトル1',
		tags: ['タグ', 'タグ2'],
		published: '2026-01-28',
		updated: '2026-02-04'
	},
	example2: {
		key: '_mock/example2',
		path: '/article/_mock/example2',
		title: '記事タイトル2',
		tags: ['タグ']
	}
} as const;

export const MOCK_TERMS = {
	example: { key: 'example', label: '開発用用語', description: 'これは開発用の用語です。' },
	example2: { key: 'example2', label: '開発用用語2' }
} as const;

export const STORAGE_KEYS = {
	favorites: 'kengai-favorites',
	visited: 'kengai-visited'
} as const;
