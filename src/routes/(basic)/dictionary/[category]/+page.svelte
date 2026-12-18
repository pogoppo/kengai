<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { categoryLabel, categoryIcon } from '#lib/utils/category.js';
	import Breadcrumbs from '#lib/components/layouts/Breadcrumbs.svelte';
	import PageMeta from '#lib/components/layouts/PageMeta.svelte';
	import SectionBasic from '#lib/components/layouts/SectionBasic.svelte';
	import SectionBasicHeading from '#lib/components/layouts/SectionBasicHeading.svelte';
	import { definedTermSetSchema } from '#lib/utils/structured-data.js';

	let { data } = $props();

	let label = $derived(categoryLabel(data.category));
	let title = $derived(m['dictionary.category.page.title']({ label }));
	let description = $derived(m['dictionary.category.page.description']({ label }));
	let path = $derived(`/dictionary/${data.category}`);
</script>

<PageMeta
	{title}
	{description}
	{path}
	structuredData={definedTermSetSchema({ name: title, description, path, terms: data.terms })}
/>

<Breadcrumbs items={[{ href: 'dictionary', label: m['dictionary.page.title']() }, { label }]} />

<main class="dictionary-category">
	<SectionBasic>
		<SectionBasicHeading level={1} icon={categoryIcon(data.category)}>
			{title}
		</SectionBasicHeading>
		<ul class="term-list">
			{#each data.terms as term (term.key)}
				<li id={term.key} class="term-item">
					<h2 class="term-label">{term.label}</h2>
					<p class="term-description">{term.description}</p>
				</li>
			{/each}
		</ul>
	</SectionBasic>
</main>

<style>
	.term-list {
		display: grid;
		gap: 0.25rem;
	}
	.term-item {
		display: grid;
		row-gap: 2px;
		scroll-margin-top: calc(var(--global-header-height) + 1rem);
		padding: 0.75rem;
		background-color: var(--color-bg-primary);
		border: 2px solid var(--color-bg-secondary);
		border-radius: 0.5rem;
		&:target {
			border-color: var(--color-accent-primary);
		}
	}
	.term-label {
		font-size: 1rem;
		font-weight: 700;
	}
	.term-description {
		font-size: 0.8rem;
		line-height: 1.5;
	}
</style>
