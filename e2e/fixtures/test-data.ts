/**
 * E2Eテストが依存する開発用データ（`_mock`）の定義。
 * 実記事の追加・変更でテストが壊れないよう、原則としてここにあるデータだけを使う。
 */

import messages from '../../src/i18n/ja.json' with { type: 'json' };
import dictionary from '../../src/lib/data/dictionary/ja.json' with { type: 'json' };
import features from '../../src/routes/(home)/_features.json' with { type: 'json' };

export const MOCK_CATEGORY = {
	slug: '_mock',
	label: messages['category._mock.label']
} as const;

export const MOCK_GROUP = {
	slug: '_mock',
	label: messages['group._mock.label'],
	description: messages['group._mock.description']
} as const;

export const MOCK_FEATURE = {
	key: '_mock',
	href: findFeature('_mock').href,
	label: messages['home.feature._mock.label'],
	description: messages['home.feature._mock.description']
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
	example: { key: 'example', ...dictionary._mock.example },
	example2: { key: 'example2', ...dictionary._mock.example2 }
} as const;

export const STORAGE_KEYS = {
	favorites: 'kengai-favorites',
	visited: 'kengai-visited'
} as const;

function findFeature(key: string) {
	const feature = features.find((f) => f.key === key);
	if (!feature) throw new Error(`特集 "${key}" が _features.json に見つかりません`);
	return feature;
}
