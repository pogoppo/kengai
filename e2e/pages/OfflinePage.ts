import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class OfflinePage extends BasePage {
	readonly installButton: Locator;
	readonly message: Locator;
	readonly guidePopover: Locator;

	constructor(page: Page) {
		super(page);
		this.installButton = this.offlineInfo.getByRole('button', { name: 'オフライン利用を開始' });
		this.message = this.offlineInfo.locator('.offline-info-message');
		this.guidePopover = this.header.getByRole('tooltip');
	}

	/**
	 * オフライン利用を開始し、Service Workerがページを制御するまで待つ
	 */
	async installServiceWorker() {
		await this.installButton.click();
		await this.page.waitForFunction(() => navigator.serviceWorker.controller !== null);
		await expect(this.message).toHaveAttribute('data-state', 'installed');
	}

	async setOffline(offline: boolean) {
		await this.page.context().setOffline(offline);
	}

	async isServiceWorkerActive(): Promise<boolean> {
		return this.page.evaluate(async () => {
			const registration = await navigator.serviceWorker.getRegistration();
			return !!registration?.active;
		});
	}

	async cachedUrlCount(): Promise<number> {
		return this.page.evaluate(async () => {
			let count = 0;
			for (const name of await caches.keys()) {
				const cache = await caches.open(name);
				count += (await cache.keys()).length;
			}
			return count;
		});
	}
}
