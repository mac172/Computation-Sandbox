<script lang="ts">
	import type { ExplorerController } from '../store/explorer.svelte';
	import ExplorerContent from './ExplorerContent.svelte';
	import ExplorerSidebar from './ExplorerSidebar.svelte';

	interface Props {
		controller: ExplorerController;
	}

	const { controller }: Props = $props();
</script>

<!--
============================================================================

ExplorerShell
============================================================================

The root layout of the Explorer UI.

Responsibilities
----------------
✓ Arrange the Explorer interface
✓ Connect the sidebar and content area
✓ Provide the overall Explorer layout

Non-responsibilities
--------------------
✗ Execute searches
✗ Render search results
✗ Render explorer pages
✗ Manage navigation state

The shell knows nothing about explorer entities.
It simply composes the major UI regions.

============================================================================
-->

<div class="explorer-shell">
	<ExplorerSidebar {controller} />

	<ExplorerContent {controller} />
</div>

<style>
	.explorer-shell {
		display: grid;
		grid-template-columns: 320px 1fr;

		width: 100%;
		height: 100%;

		overflow: hidden;
	}

	@media (max-width: 900px) {
		.explorer-shell {
			grid-template-columns: 1fr;
		}
	}
</style>
