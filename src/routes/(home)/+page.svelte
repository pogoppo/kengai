<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { m } from '#lib/paraglide/messages.js';
	import { categoryIcon, categoryLabel } from '#lib/utils/category.js';
	import { createSearchURL } from '#lib/utils/search.js';
	import SectionBasic from '#lib/components/layouts/SectionBasic.svelte';
	import SearchBar from '#lib/components/contents/SearchBar.svelte';
	import LinkCard from '#lib/components/contents/LinkCard.svelte';
	import Chip from '#lib/components/contents/Chip.svelte';
	import PageMeta from '#lib/components/layouts/PageMeta.svelte';
	import { websiteSchema } from '#lib/utils/structured-data.js';
	import mogFrontBasic from '#lib/assets/mog-front-basic.webp';

	let { data } = $props();

	function handleSearch(query: string) {
		const url = createSearchURL(query);
		if (!url.searchParams.get('q')) return;
		const pathname = `search${url.search}`;
		goto(resolve(pathname as 'search'));
	}
</script>

<PageMeta
	title={m['home.page.title']()}
	description={m['app.description']()}
	path="/"
	structuredData={websiteSchema()}
/>

<main class="home">
	<section class="concept">
		<h2 class="concept-text" style="white-space: pre-line;">
			{m['home.concept']()}
		</h2>
		<picture>
			<img class="concept-image" src={mogFrontBasic} alt="" width="120" height="130" />
		</picture>
	</section>

	<SectionBasic>
		<SearchBar onSearch={handleSearch} placeholder={m['home.search.placeholder']()} />
	</SectionBasic>

	<SectionBasic continuously={true}>
		<ul class="features">
			{#each data.features as feature (feature.href)}
				<li>
					<LinkCard
						label={feature.label}
						description={feature.description}
						image={feature.image}
						href={feature.href}
					/>
				</li>
			{/each}
		</ul>
	</SectionBasic>

	<SectionBasic continuously={true}>
		<ul class="categories">
			{#each data.categories as category (category)}
				<li>
					<Chip
						href={`category/${category}`}
						label={categoryLabel(category)}
						icon={categoryIcon(category)}
					/>
				</li>
			{/each}
		</ul>
	</SectionBasic>
</main>

<style>
	.home {
		display: flow-root;
	}
	.concept {
		display: flex;
		justify-content: center;
		align-items: center;
		gap: 1rem;
		margin-top: -1px; /* 隙間ができないように */
		padding-block: 1rem;
		background-color: color-mix(in srgb, var(--color-bg-tertiary) 75%, var(--color-bg-reverse));
	}
	.concept-text {
		color: var(--color-fg-reverse);
		font-size: 1rem;
		font-weight: 700;
		line-height: 1.5;
	}
	.concept-image {
		aspect-ratio: 60 / 65;
		width: auto;
		height: 65px;
	}
	.features {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(167px, 1fr));
		grid-template-rows: 1fr;
		gap: 0.5rem;
	}
	.categories {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
</style>
