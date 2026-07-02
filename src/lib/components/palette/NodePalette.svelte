<script lang="ts">
	import { createRegistry } from '$lib/engine/nodeRegistry';

	const registry = createRegistry();
	const definitions = Array.from(registry.values());

	// Group by category
	const categories = $derived(
		definitions.reduce(
			(acc, def) => {
				const cat = def.category || 'Uncategorized';
				if (!acc[cat]) acc[cat] = [];
				acc[cat].push(def);
				return acc;
			},
			{} as Record<string, typeof definitions>
		)
	);

	let searchQuery = $state('');

	let filteredCategories = $derived(
		searchQuery.trim() === ''
			? categories
			: Object.fromEntries(
					Object.entries(categories)
						.map(([cat, nodes]) => [
							cat,
							nodes.filter((n) =>
								n.name.toLowerCase().includes(searchQuery.toLowerCase())
							)
						])
						.filter(([_, nodes]) => nodes.length > 0)
				)
	);

	function onDragStart(event: DragEvent, definitionId: string) {
		if (!event.dataTransfer) return;
		event.dataTransfer.setData('application/flow-node-definition-id', definitionId);
		event.dataTransfer.effectAllowed = 'move';
	}
</script>

<div class="palette">
	<div class="palette-header">
		<h3>Nodes</h3>
	</div>

	<div class="search-wrapper">
		<input
			type="text"
			class="search-input"
			placeholder="Search nodes…"
			bind:value={searchQuery}
		/>
	</div>

	<div class="palette-body">
		{#each Object.entries(filteredCategories) as [category, nodes] (category)}
			<div class="category-group">
				<div class="category-header">{category}</div>
				{#each nodes as def (def.id)}
					<div
						role="button"
						tabindex="0"
						class="palette-item"
						draggable="true"
						ondragstart={(e) => onDragStart(e, def.id)}
					>
						<span class="node-name">{def.name}</span>
					</div>
				{/each}
			</div>
		{:else}
			{#if searchQuery.trim() !== ''}
				<div class="empty-search">No nodes found for "{searchQuery}"</div>
			{/if}
		{/each}
	</div>
</div>

<style>
	.palette {
		width: 220px;
		background: var(--color-surface);
		border-right: 1px solid var(--color-border);
		display: flex;
		flex-direction: column;
		font-family: var(--font-family);
		flex-shrink: 0;
	}

	.palette-header {
		padding: var(--space-3);
		border-bottom: 1px solid var(--color-border);
	}

	.palette-header h3 {
		margin: 0;
		font-size: var(--font-size-md);
		font-weight: var(--font-weight-semibold);
		color: var(--color-text);
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}

	.search-wrapper {
		padding: var(--space-2);
		border-bottom: 1px solid var(--color-border);
	}

	.search-input {
		width: 100%;
		padding: var(--space-1) var(--space-2);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
		background: var(--color-bg);
		color: var(--color-text);
		font-size: var(--font-size-sm);
		font-family: var(--font-family);
		box-sizing: border-box;
		transition: border-color var(--transition-fast);
	}

	.search-input::placeholder {
		color: var(--color-text-muted);
	}

	.search-input:focus {
		outline: none;
		border-color: var(--color-primary);
		box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.15);
	}

	.palette-body {
		flex: 1;
		overflow-y: auto;
		padding: var(--space-2) 0;
	}

	.category-group {
		margin-bottom: var(--space-2);
	}

	.category-header {
		padding: var(--space-1) var(--space-3);
		font-size: var(--font-size-sm);
		font-weight: var(--font-weight-semibold);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--color-primary);
		opacity: 0.8;
	}

	.palette-item {
		padding: var(--space-1) var(--space-3);
		margin: 2px var(--space-2);
		background: transparent;
		border: 1px solid transparent;
		border-radius: var(--radius-sm);
		cursor: grab;
		transition: background var(--transition-fast), border-color var(--transition-fast);
	}

	.palette-item:hover {
		background: var(--color-surface-hover);
		border-color: var(--color-border);
	}

	.palette-item:active {
		cursor: grabbing;
		background: rgba(56, 189, 248, 0.1);
		border-color: var(--color-primary);
	}

	.node-name {
		font-size: var(--font-size-base);
		color: var(--color-text);
	}

	.empty-search {
		padding: var(--space-3);
		text-align: center;
		color: var(--color-text-muted);
		font-size: var(--font-size-sm);
		font-style: italic;
	}
</style>

