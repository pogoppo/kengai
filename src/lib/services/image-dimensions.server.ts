import { open } from 'fs/promises';

export type ImageDimensions = { width: number; height: number };

/** 寸法の判定に必要なファイル先頭のバイト数 */
const HEADER_SIZE = 32;

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const readPng = (buf: Buffer): ImageDimensions | undefined => {
	if (!buf.subarray(0, 8).equals(PNG_SIGNATURE) || buf.toString('ascii', 12, 16) !== 'IHDR') {
		return undefined;
	}
	return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
};

const readWebp = (buf: Buffer): ImageDimensions | undefined => {
	if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') {
		return undefined;
	}

	switch (buf.toString('ascii', 12, 16)) {
		// 非可逆: キーフレームの開始コード(9d 01 2a)の後に14bitずつ
		case 'VP8 ':
			if (buf[23] !== 0x9d || buf[24] !== 0x01 || buf[25] !== 0x2a) return undefined;
			return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
		// 可逆: シグネチャ(0x2f)の後に (幅-1, 高さ-1) が14bitずつ
		case 'VP8L': {
			if (buf[20] !== 0x2f) return undefined;
			const bits = buf.readUInt32LE(21);
			return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
		}
		// 拡張: (幅-1, 高さ-1) が24bitずつ
		case 'VP8X':
			return { width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1 };
		default:
			return undefined;
	}
};

/** ファイル先頭のヘッダーから画像の寸法を読む（WebP / PNG のみ対応） */
export const readImageDimensions = async (
	filePath: string
): Promise<ImageDimensions | undefined> => {
	const file = await open(filePath, 'r');
	try {
		const buf = Buffer.alloc(HEADER_SIZE);
		const { bytesRead } = await file.read(buf, 0, HEADER_SIZE, 0);
		if (bytesRead < HEADER_SIZE) return undefined;
		return readWebp(buf) ?? readPng(buf);
	} finally {
		await file.close();
	}
};
