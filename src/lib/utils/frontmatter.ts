export type FrontmatterScalar = string | number | boolean | null;
export type FrontmatterValue = FrontmatterScalar | FrontmatterScalar[];
export type FrontmatterData = Record<string, FrontmatterValue>;

const DELIMITER = /^---[ \t]*$/;
const KEY_VALUE = /^([A-Za-z_][\w-]*)[ \t]*:(?:[ \t]+(.*))?$/;
const NUMBER = /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/;

class FrontmatterError extends Error {
	constructor(message: string, line: number) {
		super(`フロントマターの${line}行目: ${message}`);
		this.name = 'FrontmatterError';
	}
}

const parseScalar = (raw: string, line: number): FrontmatterScalar => {
	const value = raw.trim();

	if (value.startsWith("'")) {
		if (!/^'(?:[^']|'')*'$/.test(value)) {
			throw new FrontmatterError(`シングルクォートが閉じられていません: ${value}`, line);
		}
		return value.slice(1, -1).replaceAll("''", "'");
	}
	if (value.startsWith('"')) {
		try {
			return JSON.parse(value) as string;
		} catch {
			throw new FrontmatterError(`ダブルクォートの文字列が不正です: ${value}`, line);
		}
	}
	if (/^[[\]{}>|&*!%@`]/.test(value)) {
		throw new FrontmatterError(`未対応の書き方です: ${value}`, line);
	}

	// 行末コメント（` #` 以降）を取り除く
	const plain = value.replace(/\s+#.*$/, '');
	if (plain === '' || plain === 'null' || plain === '~') return null;
	if (plain === 'true') return true;
	if (plain === 'false') return false;
	if (NUMBER.test(plain)) return Number(plain);
	return plain;
};

/** `[a, 'b, c', "d"]` をカンマで要素に分ける（クォート内のカンマは無視） */
const parseFlowArray = (raw: string, line: number): FrontmatterScalar[] => {
	const inner = raw
		.trim()
		.replace(/\s+#.*$/, '')
		.slice(1);
	if (!inner.endsWith(']')) {
		throw new FrontmatterError(`配列が閉じられていません: ${raw}`, line);
	}

	const items: string[] = [];
	let current = '';
	let quote: string | null = null;
	for (const char of inner.slice(0, -1)) {
		if (quote) {
			if (char === quote) quote = null;
		} else if (char === "'" || char === '"') {
			quote = char;
		} else if (char === ',') {
			items.push(current);
			current = '';
			continue;
		}
		current += char;
	}
	if (quote) {
		throw new FrontmatterError(`配列内のクォートが閉じられていません: ${raw}`, line);
	}
	items.push(current);

	// 空配列 `[]` と末尾カンマ `[a, b,]` を許容する
	if (items.at(-1)?.trim() === '') items.pop();
	return items.map((item) => {
		if (item.trim() === '') {
			throw new FrontmatterError(`配列に空の要素があります: ${raw}`, line);
		}
		return parseScalar(item, line);
	});
};

/**
 * 先頭のフロントマターを読み、データと本文に分ける
 * フロントマターが無い場合は空のデータと元の文字列を返す
 */
export const parseFrontmatter = (source: string): { data: FrontmatterData; content: string } => {
	const BOM = 0xfeff;
	const text = source.charCodeAt(0) === BOM ? source.slice(1) : source;
	const lines = text.split(/\r?\n/);

	if (!DELIMITER.test(lines[0] ?? '')) {
		return { data: {}, content: text };
	}

	const end = lines.findIndex((line, index) => index > 0 && DELIMITER.test(line));
	if (end === -1) {
		throw new FrontmatterError('終わりの `---` がありません', 1);
	}

	const data: FrontmatterData = {};
	for (let index = 1; index < end; index++) {
		const lineNumber = index + 1;
		const line = lines[index];
		if (line.trim() === '' || line.trimStart().startsWith('#')) continue;

		const match = line.match(KEY_VALUE);
		if (!match) {
			throw new FrontmatterError(`\`key: value\` の形式ではありません: ${line}`, lineNumber);
		}
		const [, key, raw = ''] = match;
		if (Object.hasOwn(data, key)) {
			throw new FrontmatterError(`キーが重複しています: ${key}`, lineNumber);
		}
		data[key] = raw.trimStart().startsWith('[')
			? parseFlowArray(raw, lineNumber)
			: parseScalar(raw, lineNumber);
	}

	// 閉じの `---` の行の改行の直後からを本文とする（本文の改行コードは元のまま残す）
	const delimiterNewline = [...text.matchAll(/\r?\n/g)][end];
	const content = delimiterNewline
		? text.slice(delimiterNewline.index + delimiterNewline[0].length)
		: '';

	return { data, content };
};
