export interface GlossaryEntry {
	label: string;
	description: string;
}

/** キー付きの用語（一覧表示用） */
export interface GlossaryItem extends GlossaryEntry {
	key: string;
}

/** カテゴリ > キー > 用語 */
export type Dictionary = Record<string, Record<string, GlossaryEntry>>;
