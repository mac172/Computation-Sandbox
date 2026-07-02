<script lang="ts">
	import type { ExplorerController } from '../store/explorer.svelte';

	interface Props {
		controller: ExplorerController;
	}

	const { controller }: Props = $props();

	function handleInput() {
		controller.search();
	}
</script>

<!--
============================================================================

ExplorerSearchBar
============================================================================

Search input for the Explorer.

Responsibilities
----------------
✓ Collect search text
✓ Trigger searches
✓ Clear the current search

Non-responsibilities
--------------------
✗ Store search state
✗ Rank search results
✗ Render search results

============================================================================
-->

<div class="search-bar">
	<input
		type="search"
		placeholder="Search concepts, spaces, experiences..."
		bind:value={controller.query}
		oninput={handleInput}
	/>

	{#if controller.query}
		<button type="button" onclick={() => controller.clearSearch()}> Clear </button>
	{/if}
</div>

<style>
	.search-bar {
		display: flex;
		gap: 0.5rem;
	}

	input {
		flex: 1;
	}
</style>
