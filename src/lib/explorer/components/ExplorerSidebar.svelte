<script lang="ts">
	import ExplorerSearchBar from './ExplorerSearchBar.svelte';
	import ExplorerSearchResults from './ExplorerSearchResults.svelte';

	import type { ExplorerController } from '../store/explorer.svelte';

	interface Props {
		controller: ExplorerController;
	}

	const { controller }: Props = $props();
</script>

<!--
============================================================================

ExplorerSidebar
============================================================================

The navigation panel of the Explorer.

Responsibilities
----------------
✓ Render search controls
✓ Render search results
✓ Host future navigation widgets

Non-responsibilities
--------------------
✗ Execute searches
✗ Render explorer pages
✗ Store explorer state

============================================================================
-->

<aside class="explorer-sidebar">
	<header class="sidebar-header">
		<h2>Explorer</h2>
	</header>

	<ExplorerSearchBar {controller} />

	<ExplorerSearchResults {controller} />
</aside>

<style>
	.explorer-sidebar {
		display: flex;
		flex-direction: column;
		gap: 1rem;

		height: 100%;
		padding: 1rem;

		border-right: 1px solid var(--border-color, #ddd);

		overflow: hidden;
	}

	.sidebar-header {
		flex-shrink: 0;
	}

	.sidebar-header h2 {
		margin: 0;
		font-size: 1.2rem;
		font-weight: 600;
	}
</style>
