<script lang="ts">
	import HomePage from '../pages/HomePage.svelte';
	import SpacePage from '../pages/SpacePage.svelte';
	import ConceptPage from '../pages/ConceptPage.svelte';
	import ExperiencePage from '../pages/ExperiencePage.svelte';

	import type { ExplorerController } from '../store/explorer.svelte';

	interface Props {
		controller: ExplorerController;
	}

	const { controller }: Props = $props();
</script>

<!--
============================================================================

ExplorerContent
============================================================================

Displays the current Explorer page.

Responsibilities
----------------
✓ Select the active page
✓ Render the current page

Non-responsibilities
--------------------
✗ Search
✗ Navigation
✗ Data storage
✗ Search ranking

============================================================================
-->

<section class="explorer-content">
	{#if controller.isHome}
		<HomePage {controller} />
	{:else if controller.isSpace}
		<SpacePage {controller} />
	{:else if controller.isConcept}
		<ConceptPage {controller} />
	{:else if controller.isExperience}
		<ExperiencePage {controller} />
	{:else}
		<HomePage {controller} />
	{/if}
</section>

<style>
	.explorer-content {
		height: 100%;
		overflow: auto;
		padding: 2rem;
	}
</style>
