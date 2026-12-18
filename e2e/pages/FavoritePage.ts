import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { ArticleListSection } from './ArticleListSection';
import { STORAGE_KEYS } from '../fixtures/test-data';

export class FavoritePage extends BasePage {
	readonly editButton: Locator;
	readonly deleteButton: Locator;
	readonly emptyMessage: Locator;
	readonly articles: ArticleListSection;

	constructor(page: Page) {
		super(page);
		const main = page.getByRole('main');
		this.editButton = main.getByRole('button', { name: /^(編集|キャンセル)$/ });
		this.deleteButton = main.getByRole('button', { name: '選択した項目を削除する' });
		this.emptyMessage = main.getByText('登録された記事はありません。');
		this.articles = new ArticleListSection(main);
	}

	/**
	 * お気に入りを登録済みの状態にしてからお気に入りページを開く
	 */
	async gotoWithFavorites(keys: string[]) {
		await this.page.goto('/');
		await this.page.evaluate(([storageKey, value]) => localStorage.setItem(storageKey, value), [
			STORAGE_KEYS.favorites,
			JSON.stringify(keys)
		] as const);
		await this.goto('/favorite');
		await expect(this.articles.items).toHaveCount(keys.length);
	}

	checkbox(title: string): Locator {
		return this.articles.root.getByRole('checkbox', { name: title });
	}

	/**
	 * 選択した記事を削除する。確認ダイアログには accept の値で応答する
	 */
	async deleteChecked({ accept }: { accept: boolean }) {
		this.page.once('dialog', async (dialog) => {
			expect(dialog.type()).toBe('confirm');
			expect(dialog.message()).toBe('選択した項目を削除しますか？');
			await (accept ? dialog.accept() : dialog.dismiss());
		});
		await this.deleteButton.click();
	}

	async storedFavorites(): Promise<string[]> {
		return this.page.evaluate(
			(storageKey) => JSON.parse(localStorage.getItem(storageKey) ?? '[]'),
			STORAGE_KEYS.favorites
		);
	}
}
