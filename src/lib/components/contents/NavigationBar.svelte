<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Path } from '$app/types';
	import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';
	import Icon from '#lib/components/contents/Icon.svelte';

	interface NavigationBarProps {
		items: { href: Path; label: string; icon: IconDefinition; active: boolean }[];
	}
	let { items }: NavigationBarProps = $props();
</script>

<ul class="navigation-bar">
	{#each items as item (item.href)}
		<li>
			<a
				href={resolve(item.href)}
				data-active={item.active}
				aria-current={item.active ? 'page' : undefined}
			>
				<nav-icon>
					<Icon icon={item.icon} />
				</nav-icon>
				{item.label}
			</a>
		</li>
	{/each}
</ul>

<style>
	.navigation-bar {
		display: flex;
		width: fit-content;
		margin-inline: auto;
		border-radius: 999px;
		> li {
			line-height: 0;
		}
		> li > a {
			display: flex;
			align-items: center;
			justify-content: center;
			gap: 0.5rem;
			height: 40px;
			padding: 1rem 0.75rem;
			color: var(--color-fg-reverse);
			font-size: 0.8rem;
			font-weight: 900;
			&:not([data-active='true']) {
				background-color: var(--color-bg-reverse);
			}
			&[data-active='true'] {
				background-color: var(--color-bg-tertiary);
				pointer-events: none;
			}
			&:focus-visible {
				outline: 2px solid var(--color-fg-reverse);
				outline-offset: -4px;
			}
		}
		> li:first-child > a {
			padding-left: 1.25rem;
			border-start-start-radius: 999px;
			border-end-start-radius: 999px;
		}
		> li:last-child > a {
			padding-right: 1.25rem;
			border-start-end-radius: 999px;
			border-end-end-radius: 999px;
		}
		nav-icon {
			opacity: 0.75;
			scale: 1.15;
		}
	}
</style>
