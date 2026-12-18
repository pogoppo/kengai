import { faCircleQuestion, type IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { dictionaryRepository } from '#lib/repositories/dictionary.js';
import { escapeHtml } from '#lib/utils/html.js';

// Font AwesomeのアイコンをSVG文字列に変換する（Icon.svelteと同じ構造）
const iconSvg = (icon: IconDefinition): string => {
	const [width, height, , , pathData] = icon.icon;
	const paths = (Array.isArray(pathData) ? pathData : [pathData])
		.map((d) => `<path fill="currentColor" d="${d}"></path>`)
		.join('');
	return `<svg class="icon" viewBox="0 0 ${width} ${height}" aria-hidden="true" focusable="false">${paths}</svg>`;
};

const style = `
	:host {
		display: inline;
	}
	.trigger {
		anchor-name: --term;
		display: inline-flex;
		gap: 0.25rem;
		padding: 0;
		background: none;
		border: 0;
		color: inherit;
		font: inherit;
		line-height: inherit;
		text-decoration: underline solid var(--color-link);
		text-decoration-thickness: 2px;
		text-underline-offset: 0.25rem;
		cursor: pointer;
		&:focus-visible {
			outline: 2px solid var(--color-link);
			outline-offset: 2px;
			border-radius: 2px;
		}
		> .icon {
			width: 1em;
			height: 1em;
			color: var(--color-link);
		}
	}
	.popover {
		box-sizing: border-box;
		width: min(20rem, calc(100vw - 1rem));
		padding: 0.75rem 1rem;
		background-color: var(--color-bg-primary);
		border: 2px solid var(--color-bg-secondary);
		border-radius: 0.5rem;
		box-shadow:
			0 20px 25px -5px rgb(0 0 0 / 0.1),
			0 8px 10px -6px rgb(0 0 0 / 0.1);
		color: var(--color-fg-primary);
		font-size: 0.9rem;
		line-height: 1.5;
		opacity: 0;
		scale: 0.96;
		transition:
			opacity 0.15s ease-out,
			scale 0.15s ease-out,
			display 0.15s allow-discrete,
			overlay 0.15s allow-discrete;
		&:popover-open {
			opacity: 1;
			scale: 1;
			@starting-style {
				opacity: 0;
				scale: 0.96;
			}
		}
		> .title {
			display: block;
			margin-bottom: 0.25rem;
			font-size: 1rem;
			font-weight: 700;
		}
		> .description {
			margin: 0;
		}
	}
	/* 左右どちらに揃えても画面に収まらない場合は、中央寄せにして画面内へずらす */
	@position-try --term-center-top {
		position-area: top;
		margin: 0.5rem;
	}
	@position-try --term-center-bottom {
		position-area: bottom;
		margin: 0.5rem;
	}
	@supports (position-area: top) {
		.popover {
			position-anchor: --term;
			/* トリガーの上・左端揃えに配置する */
			/* 上に入らなければ下へ、右に入らなければ右端揃えに反転する */
			position-area: top span-right;
			position-try-fallbacks:
				flip-block,
				flip-inline,
				flip-block flip-inline,
				--term-center-top,
				--term-center-bottom;
			inset: auto;
			/* 上下はトリガーとの隙間、右は画面端との余白（flip-inline で左右が入れ替わる） */
			margin-block: 0.5rem;
			margin-inline: 0 0.5rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.popover {
			transition: none;
		}
	}
`;

export class GlossaryTerm extends HTMLElement {
	// category・key属性で指定された用語の説明をPopoverで表示する
	static observedAttributes = ['category', 'key'];

	constructor() {
		super();
		this.attachShadow({ mode: 'open' });
	}

	private connected = false;

	connectedCallback() {
		this.connected = true;
		this.render();
	}

	disconnectedCallback() {
		this.connected = false;
	}

	attributeChangedCallback() {
		// アップグレード時は属性ごとに呼ばれるため、接続後の変更のみ描画する
		if (this.connected) this.render();
	}

	render = () => {
		if (!this.shadowRoot) return;

		const category = this.getAttribute('category') ?? '';
		const key = this.getAttribute('key') ?? '';
		const entry = dictionaryRepository.find(category, key);

		if (!entry) {
			console.warn(`glossary-term: term not found (category="${category}", key="${key}")`);
			this.shadowRoot.innerHTML = '<slot></slot>';
			return;
		}

		this.shadowRoot.innerHTML = `
			<style>${style}</style>
			<button type="button" class="trigger"><slot></slot>${iconSvg(faCircleQuestion)}</button>
			<div class="popover" popover role="dialog" aria-labelledby="title">
				<strong id="title" class="title">${escapeHtml(entry.label)}</strong>
				<p class="description">${escapeHtml(entry.description)}</p>
			</div>
		`;

		const trigger = this.shadowRoot.querySelector<HTMLButtonElement>('.trigger');
		const popover = this.shadowRoot.querySelector<HTMLElement>('.popover');
		if (trigger && popover) {
			trigger.popoverTargetElement = popover;
		}
	};
}
