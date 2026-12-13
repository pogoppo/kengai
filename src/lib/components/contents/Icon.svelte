<script lang="ts">
	import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';

	let { icon }: { icon: IconDefinition } = $props();

	const [width, height, , , pathData] = $derived(icon.icon);
	const paths = $derived(Array.isArray(pathData) ? pathData : [pathData]);
</script>

<svg
	class="icon"
	data-icon={icon.iconName}
	viewBox="0 0 {width} {height}"
	aria-hidden="true"
	focusable="false"
>
	{#each paths as d, i (i)}
		<path fill="currentColor" {d} />
	{/each}
</svg>

<style>
	.icon {
		box-sizing: content-box;
		display: inline-block;
		width: 1.25em;
		height: 1em;
		overflow: visible;
		vertical-align: -0.125em;
	}
</style>
