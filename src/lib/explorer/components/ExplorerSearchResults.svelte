<script lang="ts">
	import type { ExplorerController } from '../store/explorer.svelte';
	import ExplorerCard from './ExplorerCard.svelte';

	interface Props {
		controller: ExplorerController;
	}

	const { controller }: Props = $props();
</script>

<!--
============================================================================

ExplorerSearchResults
============================================================================

Displays Explorer search results.

Responsibilities
----------------
✓ Render ranked search results
✓ Open selected entities

Non-responsibilities
--------------------
✗ Execute searches
✗ Calculate search scores
✗ Render explorer pages

============================================================================
-->

<div class="search-results">
	{#if controller.hasResults}
		{#each controller.results as result (result.item.id)}
			<ExplorerCard
				item={result.item}
				score={result.score}
				matches={result.matches}
				onclick={() => controller.open(result.item)}
			/>
		{/each}
	{:else if controller.query}
		<p>No matching explorer items.</p>
	{/if}
</div>

<style>
	.search-results {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;

		overflow-y: auto;
	}
</style>
