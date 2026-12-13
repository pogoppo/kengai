import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page as user } from 'vitest/browser';
import GlobalNavigation from './GlobalNavigation.svelte';
import { toastState } from '#lib/stores/toast.svelte.js';
import { m } from '#lib/paraglide/messages.js';

const mocks = vi.hoisted(() => ({
	pathname: '/',
	favoriteCheck: vi.fn(() => false),
	favoriteToggle: vi.fn()
}));

vi.mock('$app/state', () => ({
	page: {
		url: {
			get pathname() {
				return mocks.pathname;
			}
		}
	}
}));

vi.mock('#lib/stores/favorite.svelte.js', () => ({
	favoriteState: {
		check: mocks.favoriteCheck,
		toggle: mocks.favoriteToggle
	}
}));

describe('GlobalNavigation', () => {
	beforeEach(() => {
		mocks.pathname = '/';
		mocks.favoriteCheck.mockReturnValue(false);
		toastState.toasts = [];
		vi.clearAllMocks();
	});

	test('メインナビゲーションが表示され、現在のページがアクティブになっている', async () => {
		mocks.pathname = '/favorite';
		await render(GlobalNavigation);

		const nav = user.getByRole('navigation', {
			name: m['component.global-navigation.aria-label']()
		});
		await expect.element(nav).toBeInTheDocument();

		const homeLink = user.getByRole('link', { name: m['component.main-navigation.home.label']() });
		await expect.element(homeLink).toBeInTheDocument();
		await expect.element(homeLink).toHaveAttribute('href', '/');

		const favLink = user.getByRole('link', {
			name: m['component.main-navigation.favorite.label']()
		});
		await expect.element(favLink).toBeInTheDocument();
		await expect.element(favLink).toHaveAttribute('href', '/favorite');
		await expect.element(favLink).toHaveAttribute('data-active', 'true');

		const faqLink = user.getByRole('link', { name: m['component.main-navigation.faq.label']() });
		await expect.element(faqLink).toBeInTheDocument();
		await expect.element(faqLink).toHaveAttribute('href', '/faq');
	});

	test('通常ページではサブナビゲーションに「検索」と「トップへ戻る」のみが表示される', async () => {
		mocks.pathname = '/category/_mock'; // 記事ページ以外
		await render(GlobalNavigation);

		const searchBtn = user.getByRole('button', {
			name: m['component.sub-navigation.search.label']()
		});
		await expect.element(searchBtn).toBeInTheDocument();

		const backToTopBtn = user.getByRole('button', {
			name: m['component.sub-navigation.back-to-top.label']()
		});
		await expect.element(backToTopBtn).toBeInTheDocument();

		const addFavBtn = user.getByRole('button', {
			name: m['component.sub-navigation.add-favorite.label']()
		});
		await expect.element(addFavBtn).not.toBeInTheDocument();
	});

	test('`isArticlePage = true`ではサブナビゲーションに「お気に入り追加」が表示される', async () => {
		await render(GlobalNavigation, { isArticlePage: true });

		const addFavBtn = user.getByRole('button', {
			name: m['component.sub-navigation.add-favorite.label']()
		});
		await expect.element(addFavBtn).toBeInTheDocument();

		const searchBtn = user.getByRole('button', {
			name: m['component.sub-navigation.search.label']()
		});
		await expect.element(searchBtn).toBeInTheDocument();

		const backToTopBtn = user.getByRole('button', {
			name: m['component.sub-navigation.back-to-top.label']()
		});
		await expect.element(backToTopBtn).toBeInTheDocument();
	});

	test('お気に入り追加ボタンをクリックするとfavoriteState.toggle()が呼ばれる', async () => {
		mocks.pathname = '/article/_mock/example';
		await render(GlobalNavigation, { isArticlePage: true });

		const addFavBtn = user.getByRole('button', {
			name: m['component.sub-navigation.add-favorite.label']()
		});
		await addFavBtn.click({ force: true });

		expect(mocks.favoriteToggle).toHaveBeenCalledTimes(1);
		expect(mocks.favoriteToggle).toHaveBeenCalledWith('_mock/example');
	});

	test('お気に入りに追加するとToastが表示される', async () => {
		mocks.pathname = '/article/_mock/example';
		await render(GlobalNavigation, { isArticlePage: true });

		// クリック後は登録済みになる想定
		mocks.favoriteCheck.mockReturnValue(true);

		const addFavBtn = user.getByRole('button', {
			name: m['component.sub-navigation.add-favorite.label']()
		});
		await addFavBtn.click({ force: true });

		expect(toastState.toasts).toHaveLength(1);
		expect(toastState.toasts[0].message).toBe(m['favorite.toast.added']());
	});

	test('お気に入りから削除するとToastが表示される', async () => {
		mocks.pathname = '/article/_mock/example';
		mocks.favoriteCheck.mockReturnValue(true);
		await render(GlobalNavigation, { isArticlePage: true });

		// クリック後は未登録になる想定
		mocks.favoriteCheck.mockReturnValue(false);

		const addFavBtn = user.getByRole('button', {
			name: m['component.sub-navigation.add-favorite.label']()
		});
		await addFavBtn.click({ force: true });

		expect(toastState.toasts).toHaveLength(1);
		expect(toastState.toasts[0].message).toBe(m['favorite.toast.removed']());
	});

	test('お気に入りに登録済みの記事ではボタンがハイライト表示される', async () => {
		mocks.pathname = '/article/_mock/example';
		mocks.favoriteCheck.mockReturnValue(true);

		await render(GlobalNavigation, { isArticlePage: true });

		const addFavBtn = user.getByRole('button', {
			name: m['component.sub-navigation.add-favorite.label']()
		});
		await expect.element(addFavBtn).toBeInTheDocument();
		await expect.element(addFavBtn).toHaveAttribute('data-highlight', 'true');
	});

	test('お気に入り未登録の記事ではボタンがハイライト表示されない', async () => {
		mocks.pathname = '/article/_mock/example';
		mocks.favoriteCheck.mockReturnValue(false);

		await render(GlobalNavigation, { isArticlePage: true });

		const addFavBtn = user.getByRole('button', {
			name: m['component.sub-navigation.add-favorite.label']()
		});
		await expect.element(addFavBtn).toBeInTheDocument();
		await expect.element(addFavBtn).toHaveAttribute('data-highlight', 'false');
	});

	test('お気に入りボタンは登録状態をaria-pressedで伝える', async () => {
		mocks.pathname = '/article/_mock/example';
		mocks.favoriteCheck.mockReturnValue(false);
		await render(GlobalNavigation, { isArticlePage: true });

		const addFavBtn = user.getByRole('button', {
			name: m['component.sub-navigation.add-favorite.label']()
		});
		await expect.element(addFavBtn).toHaveAttribute('aria-pressed', 'false');

		mocks.favoriteCheck.mockReturnValue(true);
		await addFavBtn.click({ force: true });
		await expect.element(addFavBtn).toHaveAttribute('aria-pressed', 'true');
	});

	test('検索・トップへ戻るボタンにはaria-pressedが付かない', async () => {
		await render(GlobalNavigation, { isArticlePage: true });

		await expect
			.element(user.getByRole('button', { name: m['component.sub-navigation.search.label']() }))
			.not.toHaveAttribute('aria-pressed');
		await expect
			.element(
				user.getByRole('button', { name: m['component.sub-navigation.back-to-top.label']() })
			)
			.not.toHaveAttribute('aria-pressed');
	});

	test('トップへ戻るボタンでmain要素にフォーカスが移る', async () => {
		const main = document.createElement('main');
		document.body.prepend(main);
		try {
			await render(GlobalNavigation);

			const backToTopBtn = user.getByRole('button', {
				name: m['component.sub-navigation.back-to-top.label']()
			});
			await backToTopBtn.click({ force: true });

			expect(document.activeElement).toBe(main);
			expect(main.getAttribute('tabindex')).toBe('-1');
		} finally {
			main.remove();
		}
	});
});
