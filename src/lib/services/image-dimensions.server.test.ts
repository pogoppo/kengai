import { describe, it, expect } from 'vitest';
import { join } from 'path';
import { writeFile, mkdtemp, rm } from 'fs/promises';
import { tmpdir } from 'os';
import { readImageDimensions } from './image-dimensions.server';

const staticPath = (path: string) => join(process.cwd(), 'static/images', path);

describe('readImageDimensions', () => {
	it.each([
		['WebP (VP8)', 'app/app-icon-192.webp', { width: 192, height: 192 }],
		['WebP (VP8L)', 'articles/tarp/open-tarp/base.webp', { width: 1600, height: 1360 }],
		['WebP (VP8X)', 'articles/rope-work/bowline-knot/step1.webp', { width: 1024, height: 768 }],
		['PNG', 'examples/dummyimage-500x300.png', { width: 500, height: 300 }]
	])('%sの寸法を読み取ること', async (_, path, expected) => {
		expect(await readImageDimensions(staticPath(path))).toEqual(expected);
	});

	it('未対応の形式や短すぎるファイルはundefinedを返すこと', async () => {
		const dir = await mkdtemp(join(tmpdir(), 'image-dimensions-'));
		try {
			const unknown = join(dir, 'unknown.bin');
			const short = join(dir, 'short.bin');
			await writeFile(unknown, Buffer.alloc(64, 0x41));
			await writeFile(short, 'RIFF');

			expect(await readImageDimensions(unknown)).toBeUndefined();
			expect(await readImageDimensions(short)).toBeUndefined();
		} finally {
			await rm(dir, { recursive: true });
		}
	});

	it('ファイルが存在しない場合はエラーになること', async () => {
		await expect(readImageDimensions(staticPath('not-found.webp'))).rejects.toThrow();
	});
});
