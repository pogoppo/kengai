<script lang="ts">
	import { resolve } from '$app/paths';
	import { faBook } from '@fortawesome/free-solid-svg-icons';
	import { m } from '#lib/paraglide/messages.js';
	import { categoryLabel } from '#lib/utils/category.js';
	import Breadcrumbs from '#lib/components/layouts/Breadcrumbs.svelte';
	import PageMeta from '#lib/components/layouts/PageMeta.svelte';
	import SectionBasic from '#lib/components/layouts/SectionBasic.svelte';
	import SectionBasicHeading from '#lib/components/layouts/SectionBasicHeading.svelte';

	let { data } = $props();
</script>

<PageMeta
	title={m['dictionary.page.title']()}
	description={m['dictionary.page.description']()}
	path="/dictionary"
/>

<Breadcrumbs items={[{ label: m['dictionary.page.title']() }]} />

<main class="dictionary">
	<SectionBasic>
		<SectionBasicHeading level={1} icon={faBook}>
			{m['dictionary.page.title']()}
		</SectionBasicHeading>
		<ul class="category-list">
			{#each data.categories as category (category)}
				<li>
					<a class="category-item" href={resolve(`dictionary/${category}`)}>
						{categoryLabel(category)}
					</a>
				</li>
			{/each}
		</ul>
	</SectionBasic>
</main>

<style>
	.category-list {
		padding: 0.75rem 1rem;
		background-color: var(--color-bg-primary);
		border-radius: 0.5rem;
		> li {
			&:not(:first-child) {
				margin-top: 0.75rem;
				padding-top: 0.5rem;
				border-top: 2px solid var(--color-bg-secondary);
			}
		}
	}
	.category-item {
		display: block;
		color: var(--color-link);
		font-size: 1rem;
		font-weight: 700;
	}
</style>
