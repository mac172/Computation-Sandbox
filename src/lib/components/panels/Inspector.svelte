<script lang="ts">
	import {
		currentGraph,
		pendingFiles,
		plotOutputs,
		datasetPreviews,
		columnMetadata
	} from '$lib/stores/graph';
	import { createRegistry } from '$lib/engine/nodeRegistry';
	import { plotRenderers } from '$lib/engine/plotRenderers';

	const registry = createRegistry();

	let { selectedNodeId = null }: { selectedNodeId?: string | null } = $props();

	let activeTab = $state<'inspector' | 'viz'>('inspector');
	let canvases: Record<string, HTMLCanvasElement> = {};

	let node = $derived(selectedNodeId ? $currentGraph.nodes[selectedNodeId] : null);
	let def = $derived(node ? registry.get(node.definitionId) : null);
	let fileName = $derived(node ? ($pendingFiles[node.id]?.name ?? null) : null);

	// Switch to viz tab when new plots arrive
	$effect(() => {
		if ($plotOutputs.length > 0) {
			activeTab = 'viz';
		}
	});

	// Redraw all plots whenever outputs or canvases change
	$effect(() => {
		for (let i = 0; i < $plotOutputs.length; i++) {
			const canvas = canvases[`plot-${i}`];
			if (!canvas) continue;
			const plot = $plotOutputs[i];
			const renderer = plotRenderers[plot.type];
			if (renderer) {
				renderer(canvas, plot);
			}
		}
	});

	// Inspector functions
	function updateParam(paramId: string, value: unknown) {
		if (!node) return;
		currentGraph.update((g) => {
			const n = g.nodes[node.id];
			if (!n) return g;
			return {
				...g,
				nodes: {
					...g.nodes,
					[node.id]: {
						...n,
						parameters: { ...n.parameters, [paramId]: value }
					}
				}
			};
		});
	}

	function handleTextChange(e: Event, paramId: string, type: string) {
		const input = e.currentTarget as HTMLInputElement;
		updateParam(paramId, type === 'number' ? Number(input.value) : input.value);
	}

	function handleFileChange(e: Event, nodeId: string) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (file) {
			pendingFiles.update((f) => ({ ...f, [nodeId]: file }));
			// Read preview for dataset preview
			const reader = new FileReader();
			reader.onload = () => {
				const text = reader.result as string;
				const lines = text.trim().split('\n');
				if (lines.length === 0) return;
				const headers = lines[0].split(',').map((h) => h.trim());
				const rows = lines.slice(1, 11).map((line) => line.split(',').map((c) => c.trim()));
				datasetPreviews.update((d) => ({ ...d, [nodeId]: { headers, rows } }));
			};
			reader.readAsText(file);
		}
	}

	function clearFile(nodeId: string) {
		pendingFiles.update((f) => {
			const next = { ...f };
			delete next[nodeId];
			return next;
		});
		datasetPreviews.update((d) => {
			const next = { ...d };
			delete next[nodeId];
			return next;
		});
	}

	// Helper: resolve columns for a given parameter of type 'column'
	function getColumnOptions(nodeId: string, paramId: string): string[] {
		const graph = $currentGraph;
		const node = graph.nodes[nodeId];
		if (!node) return [];
		const def = registry.get(node.definitionId);
		if (!def) return [];

		// Find the parameter definition to get possible sourcePort
		const paramDef = def.parameters.find((p) => p.id === paramId);

		// Determine which input port to look at
		let targetInputId: string | undefined;
		if (paramDef && (paramDef as any).sourcePort) {
			targetInputId = (paramDef as any).sourcePort;
		} else {
			// Fallback: first input port of type 'table'
			const tableInput = def.inputs.find((p) => p.type === 'table');
			targetInputId = tableInput?.id;
		}
		if (!targetInputId) return [];

		// Find the edge that feeds this specific input port
		const edge = Object.values(graph.edges).find(
			(e) => e.targetNodeId === nodeId && e.targetHandle === targetInputId
		);
		if (!edge) return [];

		const sourceNodeId = edge.sourceNodeId;

		// Look up columns
		if ($columnMetadata[sourceNodeId]) {
			return $columnMetadata[sourceNodeId];
		}

		const preview = $datasetPreviews[sourceNodeId];
		if (preview?.headers) return preview.headers;

		return [];
	}

	// Helper: rebuild condition for column-filter editor
	function rebuildCondition(paramId: string) {
		if (!node) return;
		const col = node.parameters['__col_' + paramId] || '';
		const op = node.parameters['__op_' + paramId] || '=';
		const val = node.parameters['__val_' + paramId] || '';
		if (col && val !== '') {
			const escaped = (val as string).replace(/'/g, "''");
			const condition = `"${col}" ${op} '${escaped}'`;
			updateParam(paramId, condition);
		}
	}
</script>

<div class="right-panel">
	<div class="tab-bar">
		<button class:active={activeTab === 'inspector'} onclick={() => (activeTab = 'inspector')}>
			Properties
		</button>
		<button class:active={activeTab === 'viz'} onclick={() => (activeTab = 'viz')}>
			Visualization
		</button>
	</div>

	<div class="panel-content">
		{#if activeTab === 'inspector'}
			<div class="inspector-body">
				{#if node && def}
					<div class="node-identity">
						<span class="node-category">{def.category}</span>
						<h4 class="node-name">{def.name}</h4>
						<span class="node-id">ID: {node.id.slice(0, 8)}…</span>
					</div>
					<div class="section-divider"></div>
					{#if def.parameters.length > 0}
						<div class="section-label">Parameters</div>
						{#each def.parameters as param (param.id)}
							<div class="param-row">
								<label class="param-label" for="param-{node.id}-{param.id}">
									{param.label || param.id}
								</label>
								{#if param.type === 'file'}
									<div class="file-input-group">
										{#if fileName}
											<div class="file-chosen">
												<span class="file-name">{fileName}</span>
												<button class="file-clear" onclick={() => clearFile(node.id)}>✕</button>
											</div>
										{:else}
											<label class="file-button" for="param-{node.id}-{param.id}">
												Choose CSV…
											</label>
										{/if}
										<input
											id="param-{node.id}-{param.id}"
											type="file"
											accept=".csv"
											class="file-hidden"
											onchange={(e) => handleFileChange(e, node.id)}
										/>
									</div>
								{:else if param.type === 'column'}
									{@const columns = getColumnOptions(node.id, param.id)}
									{#if columns.length > 0}
										<select
											id="param-{node.id}-{param.id}"
											class="param-input"
											value={node.parameters[param.id] ?? ''}
											onchange={(e) => updateParam(param.id, (e.target as HTMLSelectElement).value)}
										>
											<option value="">-- Select column --</option>
											{#each columns as col (col)}
												<option value={col}>{col}</option>
											{/each}
										</select>
									{:else}
										<input
											id="param-{node.id}-{param.id}"
											class="param-input"
											type="text"
											value={node.parameters[param.id] ?? param.default ?? ''}
											placeholder={String(param.default ?? '')}
											onchange={(e) => handleTextChange(e, param.id, 'text')}
										/>
										<span class="param-hint">column name</span>
									{/if}
								{:else if param.editor === 'column-filter'}
									{@const columns = getColumnOptions(node.id, param.id)}
									{@const useSimple = node.parameters['__simple_' + param.id] !== false}
									<div class="editor-toggle">
										<button
											class="toggle-btn"
											class:active={useSimple}
											onclick={() => updateParam('__simple_' + param.id, true)}>Simple</button
										>
										<button
											class="toggle-btn"
											class:active={!useSimple}
											onclick={() => updateParam('__simple_' + param.id, false)}>SQL</button
										>
									</div>
									{#if useSimple}
										<div class="simple-filter">
											<select
												class="param-input"
												value={node.parameters['__col_' + param.id] ?? ''}
												onchange={(e) => {
													const col = (e.target as HTMLSelectElement).value;
													updateParam('__col_' + param.id, col);
													rebuildCondition(param.id);
												}}
											>
												<option value="">-- Column --</option>
												{#each columns as col (col)}
													<option value={col}>{col}</option>
												{/each}
											</select>
											<select
												class="param-input"
												value={node.parameters['__op_' + param.id] ?? '='}
												onchange={(e) => {
													updateParam('__op_' + param.id, (e.target as HTMLSelectElement).value);
													rebuildCondition(param.id);
												}}
											>
												<option value="=">=</option>
												<option value="!=">≠</option>
												<option value="<">&lt;</option>
												<option value=">">&gt;</option>
												<option value="<=">≤</option>
												<option value=">=">≥</option>
												<option value="LIKE">LIKE</option>
											</select>
											<input
												class="param-input"
												type="text"
												placeholder="Value"
												value={node.parameters['__val_' + param.id] ?? ''}
												oninput={(e) => {
													updateParam('__val_' + param.id, (e.target as HTMLInputElement).value);
													rebuildCondition(param.id);
												}}
											/>
										</div>
									{:else}
										<textarea
											id="param-{node.id}-{param.id}"
											class="param-textarea"
											rows="3"
											value={node.parameters[param.id] ?? param.default ?? ''}
											onchange={(e) => updateParam(param.id, e.currentTarget.value)}
											placeholder="e.g. &quot;age&quot; > 30"></textarea>
									{/if}
								{:else if param.type === 'select' && param.options}
									<select
										id="param-{node.id}-{param.id}"
										class="param-input"
										value={node.parameters[param.id] ?? param.default ?? ''}
										onchange={(e) => updateParam(param.id, (e.target as HTMLSelectElement).value)}
									>
										{#each param.options as opt (opt.value)}
											<option value={opt.value}>{opt.label}</option>
										{/each}
									</select>
								{:else if param.type === 'json'}
									<textarea
										id="param-{node.id}-{param.id}"
										class="param-textarea"
										rows="4"
										value={typeof node.parameters[param.id] === 'string'
											? (node.parameters[param.id] as string)
											: JSON.stringify(node.parameters[param.id] ?? param.default ?? '', null, 2)}
										onchange={(e) => updateParam(param.id, e.currentTarget.value)}
										placeholder="Enter JSON…"></textarea>
								{:else}
									<input
										id="param-{node.id}-{param.id}"
										class="param-input"
										type={param.type === 'number' ? 'number' : 'text'}
										value={node.parameters[param.id] ?? param.default ?? ''}
										placeholder={String(param.default ?? '')}
										step={param.type === 'number' ? 'any' : undefined}
										onchange={(e) => handleTextChange(e, param.id, param.type)}
									/>
								{/if}
								{#if param.type !== 'file' && param.editor !== 'column-filter'}
									<span class="param-hint">
										{param.type === 'number'
											? 'number'
											: param.type === 'json'
												? 'JSON array'
												: param.type === 'column'
													? 'column name'
													: 'text'}
									</span>
								{/if}
							</div>
						{/each}
					{:else}
						<p class="no-params">No parameters to edit.</p>
					{/if}
				{:else}
					<div class="empty-state">
						<p>Select a node to edit its properties.</p>
					</div>
				{/if}
			</div>
		{:else}
			<div class="viz-body">
				{#if $plotOutputs.length > 0}
					{#each $plotOutputs as plot, i (i)}
						<div class="plot-wrapper">
							<canvas bind:this={canvases[`plot-${i}`]} width={220} height={180}></canvas>
							<div class="plot-label">{plot.type} plot</div>
						</div>
					{/each}
				{:else}
					<div class="empty-state">
						<p>No visualizations yet. Add a Scatter Plot node and run the graph.</p>
					</div>
				{/if}
			</div>
		{/if}
	</div>
</div>

<style>
	.right-panel {
		width: 260px;
		background: var(--color-surface);
		border-left: 1px solid var(--color-border);
		display: flex;
		flex-direction: column;
		font-family: var(--font-family);
		flex-shrink: 0;
	}

	.tab-bar {
		display: flex;
		border-bottom: 1px solid var(--color-border);
	}

	.tab-bar button {
		flex: 1;
		padding: var(--space-1) var(--space-2);
		background: transparent;
		border: none;
		color: var(--color-text-muted);
		font-size: var(--font-size-sm);
		cursor: pointer;
		transition:
			color var(--transition-fast),
			border-color var(--transition-fast);
		border-bottom: 2px solid transparent;
	}

	.tab-bar button.active {
		color: var(--color-primary);
		border-bottom-color: var(--color-primary);
	}

	.panel-content {
		flex: 1;
		overflow-y: auto;
	}

	/* Inspector styles */
	.inspector-body {
		padding: var(--space-3);
	}

	.node-identity {
		margin-bottom: var(--space-3);
	}

	.node-category {
		display: inline-block;
		font-size: var(--font-size-sm);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--color-primary);
		font-weight: var(--font-weight-medium);
		margin-bottom: var(--space-1);
	}

	.node-name {
		margin: 0 0 var(--space-1) 0;
		font-size: var(--font-size-md);
		font-weight: var(--font-weight-semibold);
	}

	.node-id {
		font-size: var(--font-size-sm);
		color: var(--color-text-muted);
		font-family: monospace;
	}

	.section-divider {
		height: 1px;
		background: var(--color-border);
		margin: var(--space-3) 0;
	}

	.section-label {
		font-size: var(--font-size-sm);
		font-weight: var(--font-weight-semibold);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--color-text-muted);
		margin-bottom: var(--space-2);
	}

	.param-row {
		margin-bottom: var(--space-3);
	}

	.param-label {
		display: block;
		font-size: var(--font-size-sm);
		font-weight: var(--font-weight-medium);
		margin-bottom: var(--space-1);
		color: var(--color-text);
	}

	.param-input,
	.param-textarea {
		width: 100%;
		padding: var(--space-1) var(--space-2);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
		font-size: var(--font-size-base);
		font-family: var(--font-family);
		background: var(--color-bg);
		color: var(--color-text);
		box-sizing: border-box;
		transition: border-color var(--transition-fast);
	}

	.param-input:focus,
	.param-textarea:focus {
		outline: none;
		border-color: var(--color-primary);
		box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.15);
	}

	.param-textarea {
		resize: vertical;
		font-family: monospace;
		font-size: var(--font-size-sm);
	}

	.param-hint {
		display: block;
		font-size: var(--font-size-sm);
		color: var(--color-text-muted);
		margin-top: 2px;
	}

	/* File input */
	.file-input-group {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
	}

	.file-hidden {
		display: none;
	}

	.file-button {
		display: inline-block;
		padding: var(--space-1) var(--space-3);
		background: var(--color-primary);
		color: white;
		border-radius: var(--radius-sm);
		cursor: pointer;
		font-size: var(--font-size-sm);
		font-weight: var(--font-weight-medium);
		text-align: center;
		transition: background var(--transition-fast);
	}

	.file-button:hover {
		background: #2563eb;
	}

	.file-chosen {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: var(--space-1) var(--space-2);
		background: var(--color-bg);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
	}

	.file-name {
		font-size: var(--font-size-sm);
		color: var(--color-text);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		flex: 1;
	}

	.file-clear {
		background: none;
		border: none;
		color: var(--color-text-muted);
		cursor: pointer;
		font-size: var(--font-size-sm);
		padding: 0 var(--space-1);
	}

	.file-clear:hover {
		color: var(--color-error);
	}

	.no-params {
		color: var(--color-text-muted);
		font-size: var(--font-size-sm);
		font-style: italic;
	}

	/* Visualization tab */
	.viz-body {
		padding: var(--space-3);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-3);
	}

	.plot-wrapper {
		width: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.plot-label {
		font-size: var(--font-size-sm);
		color: var(--color-text-muted);
		text-align: center;
		margin-top: var(--space-1);
		text-transform: capitalize;
	}

	canvas {
		background: rgba(255, 255, 255, 0.03);
		border: 1px solid rgba(255, 255, 255, 0.08);
		border-radius: var(--radius-sm);
	}

	/* Empty state (shared) */
	.empty-state {
		padding: var(--space-4);
		text-align: center;
		color: var(--color-text-muted);
		font-size: var(--font-size-sm);
	}

	/* Column-filter editor toggle */
	.editor-toggle {
		display: flex;
		gap: var(--space-1);
		margin-bottom: var(--space-2);
	}

	.toggle-btn {
		flex: 1;
		padding: var(--space-1) var(--space-2);
		background: rgba(255, 255, 255, 0.05);
		border: 1px solid var(--color-border);
		color: var(--color-text-muted);
		border-radius: var(--radius-sm);
		font-size: var(--font-size-sm);
		cursor: pointer;
	}

	.toggle-btn.active {
		background: var(--color-primary);
		color: white;
		border-color: var(--color-primary);
	}

	.simple-filter {
		display: flex;
		gap: var(--space-2);
		align-items: center;
	}
</style>
