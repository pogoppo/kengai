import { describe, test, expect } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import LinkCard from './LinkCard.svelte';

const imgDataUrl = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

describe('LinkCard', () => {
	test('正しい内容とリンクでカードが表示される', async () => {
		await render(LinkCard, {
			label: 'Card Label',
			description: 'Card Description',
			image: imgDataUrl,
			href: ''
		});

		const link = page.getByRole('link', { name: 'Card Label', exact: false });
		await expect.element(link).toBeInTheDocument();
		await expect.element(link).toHaveAttribute('href', '/');

		await expect.element(page.getByText('Card Label')).toBeInTheDocument();
		await expect.element(page.getByText('Card Description')).toBeInTheDocument();
	});

	test('画像が正しい属性で表示される', async () => {
		await render(LinkCard, {
			label: 'Card Label',
			description: 'Card Description',
			image: imgDataUrl,
			href: ''
		});

		const img = page.getByRole('link').element().querySelector('img');
		expect(img).not.toBeNull();
		await expect.element(img).toHaveAttribute('alt', '');
		await expect.element(img).toHaveAttribute('src', imgDataUrl);
	});
});
