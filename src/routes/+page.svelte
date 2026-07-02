<script lang="ts">
	import Canvas from '../lib/components/Canvas.svelte';
	import NodePalette from '../lib/components/palette/NodePalette.svelte';
	import Inspector from '../lib/components/panels/Inspector.svelte';
	import Console from '../lib/components/panels/Console.svelte';
	import ProjectToolbar from '../lib/components/panels/ProjectToolbar.svelte';
	import { writable } from 'svelte/store';

	let selectedNodeId = writable<string | null>(null);
	let showInspector = $state(true);
	let showConsole = $state(true);
</script>

<ProjectToolbar />

<div class="app-main">
	<div class="app-body">
		<NodePalette />
		<Canvas {selectedNodeId} />

		<!-- Inspector wrapper: always mounted, hidden with display:none when toggled off -->
		<div class="inspector-wrapper" class:hidden={!showInspector}>
			<button
				class="toggle-inspector"
				onclick={() => (showInspector = false)}
				title="Hide Inspector"
			>
				&#x276E;
			</button>
			<Inspector selectedNodeId={$selectedNodeId} />
		</div>
	</div>

	<!-- Console wrapper -->
	<div class="console-wrapper" class:hidden={!showConsole}>
		<button class="toggle-console" onclick={() => (showConsole = false)} title="Hide Console">
			&#x2304;
		</button>
		<Console />
	</div>
</div>

<!-- Floating buttons when panels are hidden -->
{#if !showInspector}
	<button
		class="floating-toggle inspector-float"
		onclick={() => (showInspector = true)}
		title="Show Inspector"
	>
		&#x276F;
	</button>
{/if}
{#if !showConsole}
	<button
		class="floating-toggle console-float"
		onclick={() => (showConsole = true)}
		title="Show Console"
	>
		&#x2303;
	</button>
{/if}

<style>
	.app-main {
		display: flex;
		flex-direction: column;
		height: calc(100vh - 44px); /* subtract project toolbar height */
	}

	.app-body {
		display: flex;
		flex: 1;
		min-height: 0; /* allow flex children to shrink */
		position: relative;
	}

	/* Inspector wrapper: when hidden, width collapses to 0 */
	.inspector-wrapper {
		display: flex;
		flex-shrink: 0;
		width: 260px;
		position: relative;
	}
	.inspector-wrapper.hidden {
		display: none;
	}

	.toggle-inspector {
		position: absolute;
		left: -24px;
		top: 50%;
		transform: translateY(-50%);
		z-index: 10;
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm) 0 0 var(--radius-sm);
		padding: var(--space-2) 4px;
		cursor: pointer;
		font-size: 14px;
		color: var(--color-text-muted);
	}

	/* Console wrapper */
	.console-wrapper {
		height: 200px;
		flex-shrink: 0;
		border-top: 2px solid var(--color-border);
		position: relative;
	}
	.console-wrapper.hidden {
		display: none;
	}

	.toggle-console {
		position: absolute;
		top: -24px;
		right: var(--space-3);
		z-index: 10;
		background: #16213e;
		border: 1px solid rgba(255, 255, 255, 0.08);
		border-bottom: none;
		border-radius: var(--radius-sm) var(--radius-sm) 0 0;
		padding: 2px var(--space-2);
		cursor: pointer;
		font-size: 14px;
		color: #ccc;
	}

	/* Floating restore buttons */
	.floating-toggle {
		position: fixed;
		z-index: 20;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
		background: var(--color-surface);
		color: var(--color-text);
		box-shadow: var(--shadow-md);
		padding: var(--space-1) var(--space-2);
		cursor: pointer;
		font-size: 14px;
	}
	.inspector-float {
		top: 50%;
		right: 8px;
		transform: translateY(-50%);
	}
	.console-float {
		bottom: 12px;
		right: 12px;
	}
</style>
