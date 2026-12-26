import ja from '../../i18n/ja.json';

export type MessageKey = Exclude<keyof typeof ja, '$schema'>;
export type MessageParams = Record<string, string | number>;
export type MessageFunction = (params?: MessageParams) => string;

/** `{name}` を params の値で置き換える（params に無いものはそのまま残す） */
const format = (template: string, params?: MessageParams): string =>
	params
		? template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
				name in params ? String(params[name]) : placeholder
			)
		: template;

/**
 * メッセージ関数の一覧
 * @example m['category.page.description']({ label: 'タープ' })
 */
export const m = Object.fromEntries(
	Object.entries(ja)
		.filter(([key]) => key !== '$schema')
		.map(([key, template]) => [key, (params?: MessageParams) => format(template, params)])
) as Record<MessageKey, MessageFunction>;

/**
 * 全ての文字列（キー）を受け入れる、型安全でない翻訳関数
 * キーが存在しない場合はキーをそのまま返す
 */
export function unsafeMessages(key: string): string {
	return Object.hasOwn(m, key) ? m[key as MessageKey]() : key;
}
