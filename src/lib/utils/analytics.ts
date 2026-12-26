import type { AfterNavigate } from '$app/navigation';
import { PUBLIC_GA_MEASUREMENT_ID } from '$app/env/public';

declare global {
	interface Window {
		dataLayer?: unknown[];
	}
}

let loaded = false;

// gtag.js は配列ではなく arguments オブジェクトそのものを dataLayer に積む必要がある
function gtag(...args: unknown[]): void;
function gtag() {
	// eslint-disable-next-line prefer-rest-params
	window.dataLayer?.push(arguments);
}

/**
 * GA4 (gtag.js) を読み込む。オフライン中・測定 ID 未設定のときは読み込まない。
 * @returns 計測できる状態なら true
 */
function ensureLoaded(): boolean {
	if (loaded) return true;
	if (!PUBLIC_GA_MEASUREMENT_ID || !navigator.onLine) return false;

	loaded = true;
	window.dataLayer = window.dataLayer || [];
	gtag('js', new Date());
	// ページビューは trackPageView で送るので自動送信は切る
	gtag('config', PUBLIC_GA_MEASUREMENT_ID, { send_page_view: false });

	const script = document.createElement('script');
	script.async = true;
	script.src = `https://www.googletagmanager.com/gtag/js?id=${PUBLIC_GA_MEASUREMENT_ID}`;
	document.head.appendChild(script);
	return true;
}

/** afterNavigate から呼ぶ。初回表示とサイト内遷移をページビューとして送る */
export function trackPageView(navigation: AfterNavigate) {
	const { type, from, to } = navigation;
	// 同じページ内のアンカー移動は数えない
	if (from && to && from.url.pathname === to.url.pathname && from.url.search === to.url.search) {
		return;
	}
	if (!navigator.onLine || !ensureLoaded()) return;

	gtag('event', 'page_view', {
		page_location: location.href,
		page_title: document.title,
		page_referrer: type === 'enter' ? document.referrer : (from?.url.href ?? '')
	});
}
