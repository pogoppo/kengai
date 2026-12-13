<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { faStar, faTrashCan } from '@fortawesome/free-solid-svg-icons';
	import { m } from '#lib/paraglide/messages.js';
	import Breadcrumbs from '#lib/components/layouts/Breadcrumbs.svelte';
	import ArticleList from '#lib/components/contents/ArticleList.svelte';
	import ButtonBasic from '#lib/components/contents/ButtonBasic.svelte';
	import SectionBasic from '#lib/components/layouts/SectionBasic.svelte';
	import SectionBasicHeading from '#lib/components/layouts/SectionBasicHeading.svelte';
	import DashedBorderBox from '#lib/components/contents/DashedBorderBox.svelte';
	import PageMeta from '#lib/components/layouts/PageMeta.svelte';
	import { favoriteState } from '#lib/stores/favorite.svelte.js';
	import { toastState } from '#lib/stores/toast.svelte.js';
	import { articleRepository } from '#lib/repositories/article.js';
	import { focusMain } from '#lib/utils/navigation.js';

	// ハイドレーション不整合を防ぐ
	let mounted = $state(false);
	onMount(() => {
		mounted = true;
	});

	let favoriteEntries = $derived(mounted ? favoriteState.entries() : []);
	let articles = $derived(articleRepository.findByKeys(favoriteEntries));
	let isEditMode = $state(false);
	let checkedArticles = $state(new Set<string>());

	function handleEditClick() {
		checkedArticles = new Set();
		isEditMode = !isEditMode;
	}

	let headerElement: HTMLElement | undefined = $state();

	async function handleDeleteClick() {
		if (window.confirm(m['favorite.delete-confirm']()) === false) {
			return;
		}

		for (const key of checkedArticles) {
			favoriteState.delete(key);
		}
		favoriteEntries = favoriteState.entries();
		checkedArticles = new Set();
		isEditMode = false;
		toastState.show(m['favorite.toast.deleted']());

		// 削除ボタンが消えてフォーカスが失われるため、編集ボタンへ戻す
		await tick();
		const editButton = headerElement?.querySelector('button');
		if (editButton && !editButton.disabled) {
			editButton.focus();
		} else {
			focusMain();
		}
	}
</script>

<PageMeta
	title={m['favorite.page.title']()}
	description={m['favorite.page.description']()}
	path="/favorite"
	noindex
/>

<Breadcrumbs items={[{ label: m['favorite.page.title']() }]} />

<main class="favorite">
	<SectionBasic>
		<header class="favorite-header" bind:this={headerElement}>
			<SectionBasicHeading level={2} icon={faStar}>
				{m['favorite.page.title']()}
			</SectionBasicHeading>
			<ButtonBasic
				disabled={articles.length === 0}
				variant={isEditMode ? 'accent' : 'primary'}
				onclick={handleEditClick}
			>
				{isEditMode ? m['common.cancel']() : m['common.edit']()}
			</ButtonBasic>
		</header>
		{#if articles.length === 0}
			<DashedBorderBox>
				<p class="query-empty">{m['favorite.empty']()}</p>
			</DashedBorderBox>
		{:else}
			<ArticleList {articles} checkable={isEditMode} bind:checkedArticles />
		{/if}
		{#if isEditMode}
			<div class="favorite-delete">
				<ButtonBasic
					variant="danger"
					icon={faTrashCan}
					onclick={handleDeleteClick}
					--local-font-size="1rem"
					disabled={checkedArticles.size === 0}
				>
					{m['favorite.delete-button']()}
				</ButtonBasic>
			</div>
		{/if}
	</SectionBasic>
</main>

<style>
	.favorite-header {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: flex-start;
		justify-content: space-between;
	}
	.favorite-delete {
		display: flex;
		justify-content: center;
		position: sticky;
		bottom: 0;
		padding-block: 1rem calc(var(--global-navigation-height) + 0.5rem);
		background-color: var(--color-bg-secondary);
	}
</style>
