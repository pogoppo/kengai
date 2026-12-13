import { describe, test, expect } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import Modal from './Modal.svelte';
import { m } from '#lib/paraglide/messages.js';

describe('Modal', () => {
	test('デフォルトではダイアログは表示されない', async () => {
		await render(Modal, { open: false });

		const dialog = document.querySelector('dialog');
		expect(dialog).not.toBeNull();
		expect(dialog?.open).toBe(false);
	});

	test('openプロパティがtrueの場合、ダイアログが表示される', async () => {
		await render(Modal, { open: true });

		const closeButton = page.getByRole('button', { name: m['component.modal.close']() });
		await expect.element(closeButton).toBeInTheDocument();
		await expect.element(closeButton).toBeVisible();

		const dialog = document.querySelector('dialog');
		expect(dialog?.open).toBe(true);
	});

	test('閉じるボタンをクリックするとダイアログが閉じる', async () => {
		await render(Modal, { open: true });

		const closeButton = page.getByRole('button', { name: m['component.modal.close']() });
		await closeButton.click();

		// 閉じたことを確認
		const dialog = document.querySelector('dialog');
		expect(dialog?.open).toBe(false);
	});

	test('labelプロパティがダイアログのアクセシブルな名前になる', async () => {
		await render(Modal, { open: true, label: 'テストダイアログ' });

		const dialog = page.getByRole('dialog', { name: 'テストダイアログ' });
		await expect.element(dialog).toBeInTheDocument();
	});
});
