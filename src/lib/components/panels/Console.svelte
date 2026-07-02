<script lang="ts">
	import {
		executionOutputs,
		executionError,
		datasetPreviews,
		executionTablePreviews
	} from '$lib/stores/graph';
	import { workerStore, getWorker } from '$lib/services/executionService';

	let showRaw = $state(false);
	let plotCanvas: HTMLCanvasElement | undefined = $state();

	// Extract all outputs into a flat list of items for the card view
	let outputItems = $derived(collectOutputItems($executionOutputs));
	let metrics = $derived(extractMetrics($executionOutputs));
	let hasOutputs = $derived(
		$executionOutputs !== null && Object.keys($executionOutputs ?? {}).length > 0
	);
	let hasPreviews = $derived(Object.keys($datasetPreviews).length > 0);

	let showOutputs = $derived(hasOutputs);
	let showPreviews = $derived(!hasOutputs && hasPreviews);

	let plotData = $derived(extractPlotData($executionOutputs));

	// ----- Output type detection & helpers -----

	interface OutputItem {
		nodeId: string;
		portId: string;
		type: 'metrics' | 'tensor' | 'number' | 'string' | 'table' | 'other';
		data: any;
	}

	function isTensor(value: unknown): value is { data: Float64Array; shape: number[] } {
		if (typeof value !== 'object' || value === null) return false;
		const v = value as any;
		return v.data instanceof Float64Array && Array.isArray(v.shape);
	}

	function collectOutputItems(
		outputs: Record<string, Record<string, unknown>> | null
	): OutputItem[] {
		if (!outputs) return [];
		const items: OutputItem[] = [];
		for (const [nodeId, nodeOutputs] of Object.entries(outputs)) {
			for (const [portId, value] of Object.entries(nodeOutputs)) {
				if (value === undefined || value === null) continue;

				if (isTensor(value)) {
					items.push({ nodeId, portId, type: 'tensor', data: value });
				} else if (typeof value === 'number') {
					items.push({ nodeId, portId, type: 'number', data: value });
				} else if (typeof value === 'string') {
					items.push({ nodeId, portId, type: 'string', data: value });
				} else if (typeof value === 'object' && 'type' in value && value.type === 'table') {
					items.push({ nodeId, portId, type: 'table', data: value });
				} else if (typeof value === 'object' && 'type' in value && value.type === 'model') {
					items.push({ nodeId, portId, type: 'other', data: value });
				} else {
					items.push({ nodeId, portId, type: 'other', data: value });
				}
			}
		}
		return items;
	}

	// ---- Tensor rendering helpers ----
	function tensorPreview(tensor: { data: Float64Array; shape: number[] }): string {
		const maxPreview = 12;
		const preview = Array.from(tensor.data.slice(0, maxPreview))
			.map((v) => v.toFixed(4))
			.join(', ');
		return tensor.data.length > maxPreview ? preview + '…' : preview;
	}

	function tensorGrid(tensor: { data: Float64Array; shape: number[] }): string[][] | null {
		if (tensor.shape.length !== 2) return null;
		const [rows, cols] = tensor.shape;
		const grid: string[][] = [];
		for (let i = 0; i < Math.min(rows, 20); i++) {
			const row: string[] = [];
			for (let j = 0; j < Math.min(cols, 20); j++) {
				const val = tensor.data[i * cols + j];
				row.push(val.toFixed(4));
			}
			grid.push(row);
		}
		return grid;
	}

	// ---- Existing plot & metrics extraction (unchanged) ----
	function extractPlotData(outputs: Record<string, Record<string, unknown>> | null) {
		if (!outputs) return null;
		for (const nodeOutputs of Object.values(outputs)) {
			const plot = nodeOutputs?.plot;
			if (plot && typeof plot === 'object' && (plot as any).type === 'scatter') {
				return plot as {
					type: 'scatter';
					data: { x: number; y: number }[];
					xLabel: string;
					yLabel: string;
				};
			}
		}
		return null;
	}

	$effect(() => {
		if (plotCanvas && plotData) {
			drawScatter(plotCanvas, plotData);
		}
	});

	function drawScatter(canvas: HTMLCanvasElement, plot: NonNullable<typeof plotData>) {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		const { data, xLabel, yLabel } = plot;
		const width = canvas.width;
		const height = canvas.height;
		const padding = 30;

		ctx.clearRect(0, 0, width, height);

		if (data.length === 0) return;

		const xs = data.map((d) => d.x);
		const ys = data.map((d) => d.y);
		const minX = Math.min(...xs);
		const maxX = Math.max(...xs);
		const minY = Math.min(...ys);
		const maxY = Math.max(...ys);

		const xRange = maxX - minX || 1;
		const yRange = maxY - minY || 1;

		const scaleX = (x: number) => padding + ((x - minX) / xRange) * (width - 2 * padding);
		const scaleY = (y: number) => height - padding - ((y - minY) / yRange) * (height - 2 * padding);

		ctx.strokeStyle = '#475569';
		ctx.lineWidth = 1;
		ctx.beginPath();
		ctx.moveTo(padding, padding);
		ctx.lineTo(padding, height - padding);
		ctx.lineTo(width - padding, height - padding);
		ctx.stroke();

		ctx.fillStyle = '#38bdf8';
		for (const point of data) {
			ctx.beginPath();
			ctx.arc(scaleX(point.x), scaleY(point.y), 3, 0, Math.PI * 2);
			ctx.fill();
		}

		ctx.fillStyle = '#94a3b8';
		ctx.font = '10px Inter, system-ui, sans-serif';
		ctx.fillText(xLabel, width / 2, height - 4);
		ctx.save();
		ctx.translate(10, height / 2);
		ctx.rotate(-Math.PI / 2);
		ctx.fillText(yLabel, 0, 0);
		ctx.restore();
	}

	function extractMetrics(outputs: Record<string, Record<string, unknown>> | null) {
		if (!outputs) return null;
		for (const nodeOutputs of Object.values(outputs)) {
			if (nodeOutputs?.metrics && typeof nodeOutputs.metrics === 'object') {
				return nodeOutputs.metrics as Record<string, number>;
			}
		}
		return null;
	}

	function requestTablePreview(tableId: string) {
		const worker = getWorker();
		if (!worker) {
			console.error('Worker not available');
			return;
		}
		worker.postMessage({ type: 'PreviewTable', tableId });
	}

	// Listen for worker preview responses – now reactive
	$effect(() => {
		const currentWorker = $workerStore; // re‑runs when the worker is created
		if (!currentWorker) return;

		const handler = (e: MessageEvent) => {
			if (e.data.type === 'PreviewTableResult') {
				executionTablePreviews.update((prev: any) => ({
					...prev,
					[e.data.tableId]: {
						headers: e.data.headers,
						rows: e.data.rows
					}
				}));
			}
		};

		currentWorker.addEventListener('message', handler);
		return () => currentWorker.removeEventListener('message', handler);
	});

	function formatMetricValue(key: string, value: number): string {
		if (['r2', 'rmse', 'mae'].includes(key)) {
			return value.toFixed(4);
		}
		return String(value);
	}

	function metricLabel(key: string): string {
		const labels: Record<string, string> = {
			rmse: 'Root Mean Squared Error',
			mae: 'Mean Absolute Error',
			r2: 'R² Score'
		};
		return labels[key] ?? key;
	}

	function metricColor(key: string, value: number): string {
		if (key === 'r2') {
			if (value >= 0.9) return 'var(--color-success)';
			if (value >= 0.7) return 'var(--color-warning)';
			return 'var(--color-error)';
		}
		if (key === 'rmse' || key === 'mae') {
			return 'var(--color-primary)';
		}
		return 'var(--color-text)';
	}
</script>

<div class="console">
	<div class="console-header">
		<h3>Output</h3>
		<div class="console-actions">
			{#if hasOutputs}
				<button class="toggle-raw" onclick={() => (showRaw = !showRaw)}>
					{showRaw ? 'Card View' : 'Raw JSON'}
				</button>
			{/if}
		</div>
	</div>

	<div class="console-body">
		{#if $executionError}
			<div class="error-banner">
				<span class="error-icon">!</span>
				<div class="error-content">
					<div class="error-title">Execution Failed</div>
					<div class="error-message">{$executionError}</div>
				</div>
			</div>
		{/if}

		{#if showOutputs}
			{#if showRaw}
				<pre class="raw-output">{JSON.stringify($executionOutputs, null, 2)}</pre>
			{:else}
				<!-- Pretty "Card View" -->
				<div class="card-view">
					<!-- Metrics panel (if any) -->
					{#if metrics}
						<div class="metrics-panel">
							<div class="section-label">Model Performance</div>
							<div class="metrics-grid">
								{#each Object.entries(metrics) as [key, value] (key)}
									<div class="metric-card" style="--metric-color: {metricColor(key, value)}">
										<div class="metric-value">{formatMetricValue(key, value)}</div>
										<div class="metric-label">{metricLabel(key)}</div>
									</div>
								{/each}
							</div>
						</div>
					{/if}

					<!-- Output items (tensors, numbers, strings, etc.) -->
					{#each outputItems as item (item.nodeId + item.portId)}
						<div class="output-card">
							<div class="output-card-header">
								<span class="output-node-id">{item.nodeId.slice(0, 8)}…</span>
								<span class="output-port-id">{item.portId}</span>
								<span class="output-type-badge">{item.type}</span>
							</div>
							<div class="output-card-body">
								{#if item.type === 'tensor'}
									<div class="tensor-shape">
										Shape: [{item.data.shape.join(', ')}]
									</div>
									{#if item.data.shape.length === 2}
										<div class="tensor-grid">
											<table>
												{#each tensorGrid(item.data) as row, i}
													<tr>
														{#each row as cell, j}
															<td>{cell}</td>
														{/each}
													</tr>
												{/each}
											</table>
											{#if item.data.shape[0] > 20 || item.data.shape[1] > 20}
												<div class="preview-footer">
													Showing first {Math.min(20, item.data.shape[0])} × {Math.min(
														20,
														item.data.shape[1]
													)}
												</div>
											{/if}
										</div>
									{:else}
										<div class="tensor-values">
											{tensorPreview(item.data)}
										</div>
									{/if}
								{:else if item.type === 'number'}
									<div class="scalar-value">{item.data}</div>
								{:else if item.type === 'string'}
									<div class="string-value">{item.data}</div>
								{:else if item.type === 'table'}
									<div class="table-ref">
										Table ID: {item.data.tableId}
									</div>
									{#if !$executionTablePreviews[item.data.tableId]}
										<button
											class="preview-btn"
											onclick={() => requestTablePreview(item.data.tableId)}
										>
											Show Preview
										</button>
									{:else}
										<div class="table-preview">
											<table>
												<thead>
													<tr>
														{#each $executionTablePreviews[item.data.tableId].headers as h (h)}
															<th>{h}</th>
														{/each}
													</tr>
												</thead>
												<tbody>
													{#each $executionTablePreviews[item.data.tableId].rows as row (row)}
														<tr>
															{#each row as cell (cell)}
																<td>{cell}</td>
															{/each}
														</tr>
													{/each}
												</tbody>
											</table>
										</div>
									{/if}
								{:else}
									<pre class="other-output">{JSON.stringify(item.data, null, 2)}</pre>
								{/if}
							</div>
						</div>
					{/each}
				</div>

				<!-- Scatter plot (if any) -->
				{#if plotData}
					<div class="plot-container">
						<canvas bind:this={plotCanvas} width={400} height={200}></canvas>
					</div>
				{/if}
			{/if}
		{/if}

		{#if showPreviews}
			<div class="previews-section">
				{#each Object.entries($datasetPreviews) as [nodeId, preview] (nodeId)}
					<div class="dataset-preview">
						<div class="preview-header">
							Dataset Preview <span class="table-id">({nodeId})</span>
						</div>
						<div class="table-wrapper">
							<table>
								<thead>
									<tr>
										{#each preview.headers as header (header)}
											<th>{header}</th>
										{/each}
									</tr>
								</thead>
								<tbody>
									{#each preview.rows as row (row)}
										<tr>
											{#each row as cell (cell)}
												<td>{cell}</td>
											{/each}
										</tr>
									{/each}
								</tbody>
							</table>
						</div>
						<div class="preview-footer">
							Showing first {preview.rows.length} rows
						</div>
					</div>
				{/each}
			</div>
		{/if}

		{#if !showOutputs && !showPreviews && !$executionError}
			<div class="console-empty">
				<p class="empty-text">Upload a CSV or run the graph to see output.</p>
			</div>
		{/if}
	</div>
</div>

<style>
	.console {
		height: 200px;
		background: #1a1a2e;
		border-top: 2px solid var(--color-border);
		display: flex;
		flex-direction: column;
		font-family: var(--font-family);
		flex-shrink: 0;
	}

	.console-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: var(--space-1) var(--space-3);
		background: #16213e;
		border-bottom: 1px solid rgba(255, 255, 255, 0.08);
	}

	.console-header h3 {
		margin: 0;
		font-size: var(--font-size-sm);
		font-weight: var(--font-weight-semibold);
		color: #e0e0e0;
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}

	.toggle-raw {
		background: rgba(255, 255, 255, 0.08);
		border: 1px solid rgba(255, 255, 255, 0.12);
		color: #ccc;
		padding: 2px var(--space-2);
		border-radius: var(--radius-sm);
		font-size: var(--font-size-sm);
		cursor: pointer;
	}

	.toggle-raw:hover {
		background: rgba(255, 255, 255, 0.15);
	}

	.console-body {
		flex: 1;
		overflow-y: auto;
		padding: var(--space-2) var(--space-3);
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	.error-banner {
		display: flex;
		gap: var(--space-2);
		padding: var(--space-2) var(--space-3);
		background: rgba(239, 68, 68, 0.12);
		border: 1px solid rgba(239, 68, 68, 0.3);
		border-radius: var(--radius-md);
		margin-bottom: var(--space-2);
	}

	.error-icon {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 20px;
		height: 20px;
		background: #ef4444;
		color: white;
		border-radius: 50%;
		font-weight: bold;
		font-size: var(--font-size-sm);
		flex-shrink: 0;
	}

	.error-content {
		flex: 1;
	}

	.error-title {
		font-weight: var(--font-weight-semibold);
		color: #fca5a5;
		font-size: var(--font-size-sm);
	}

	.error-message {
		color: #fecaca;
		font-size: var(--font-size-sm);
		font-family: monospace;
		margin-top: 2px;
	}

	.metrics-panel {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		margin-bottom: var(--space-2);
	}

	.section-label {
		font-size: var(--font-size-sm);
		color: #aaa;
		font-weight: var(--font-weight-medium);
	}

	.metrics-grid {
		display: flex;
		gap: var(--space-3);
		flex-wrap: wrap;
	}

	.metric-card {
		background: rgba(255, 255, 255, 0.05);
		border: 1px solid rgba(255, 255, 255, 0.08);
		border-left: 3px solid var(--metric-color, var(--color-primary));
		border-radius: var(--radius-sm);
		padding: var(--space-2) var(--space-3);
		min-width: 120px;
		text-align: center;
	}

	.metric-value {
		font-size: 1.4rem;
		font-weight: var(--font-weight-bold);
		color: #fff;
		font-family: monospace;
	}

	.metric-label {
		font-size: var(--font-size-sm);
		color: #aaa;
		margin-top: 2px;
	}

	.raw-output {
		margin: 0;
		color: #a5d6a7;
		font-size: var(--font-size-sm);
		line-height: 1.5;
		white-space: pre-wrap;
		word-break: break-all;
	}

	.plot-container {
		display: flex;
		justify-content: center;
		margin-top: var(--space-2);
	}
	canvas {
		background: rgba(255, 255, 255, 0.03);
		border: 1px solid rgba(255, 255, 255, 0.08);
		border-radius: var(--radius-sm);
	}

	.previews-section {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	.dataset-preview {
		border: 1px solid rgba(255, 255, 255, 0.12);
		border-radius: var(--radius-sm);
		overflow: hidden;
	}

	.preview-header {
		padding: var(--space-1) var(--space-2);
		background: rgba(255, 255, 255, 0.05);
		font-size: var(--font-size-sm);
		font-weight: var(--font-weight-semibold);
		color: #ccc;
	}

	.table-id {
		font-size: var(--font-size-sm);
		color: #888;
		font-weight: normal;
	}

	.table-wrapper {
		overflow-x: auto;
		max-height: 120px;
		overflow-y: auto;
	}

	table {
		width: 100%;
		border-collapse: collapse;
		font-size: var(--font-size-sm);
	}

	th {
		background: rgba(255, 255, 255, 0.08);
		padding: var(--space-1) var(--space-2);
		text-align: left;
		font-weight: var(--font-weight-semibold);
		color: #e0e0e0;
		border-bottom: 1px solid rgba(255, 255, 255, 0.12);
	}

	td {
		padding: var(--space-1) var(--space-2);
		border-bottom: 1px solid rgba(255, 255, 255, 0.05);
		color: #bbb;
	}

	tr:last-child td {
		border-bottom: none;
	}

	.preview-footer {
		padding: var(--space-1) var(--space-2);
		font-size: var(--font-size-sm);
		color: #888;
		background: rgba(255, 255, 255, 0.02);
	}

	.console-empty {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.empty-text {
		color: #888;
		font-size: var(--font-size-sm);
	}

	/* ----- Card view styles ----- */
	.card-view {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.output-card {
		background: rgba(255, 255, 255, 0.03);
		border: 1px solid rgba(255, 255, 255, 0.08);
		border-radius: var(--radius-sm);
		overflow: hidden;
	}

	.output-card-header {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-1) var(--space-2);
		background: rgba(255, 255, 255, 0.05);
		font-size: var(--font-size-sm);
		color: #aaa;
		border-bottom: 1px solid rgba(255, 255, 255, 0.06);
	}

	.output-node-id {
		font-family: monospace;
		color: #7f8ea3;
	}

	.output-port-id {
		color: #b0b8c4;
		font-weight: var(--font-weight-semibold);
	}

	.output-type-badge {
		margin-left: auto;
		background: rgba(56, 189, 248, 0.15);
		color: #38bdf8;
		padding: 0 var(--space-1);
		border-radius: 2px;
		font-size: var(--font-size-sm);
		text-transform: uppercase;
	}

	.output-card-body {
		padding: var(--space-2);
	}

	.tensor-shape {
		font-size: var(--font-size-sm);
		color: #ccc;
		margin-bottom: var(--space-1);
	}

	.tensor-grid {
		overflow: auto;
		max-height: 120px;
	}

	.tensor-grid table {
		border-collapse: collapse;
		width: auto;
		font-size: var(--font-size-sm);
	}

	.tensor-grid td {
		padding: 2px 6px;
		border: 1px solid rgba(255, 255, 255, 0.06);
		color: #bbb;
		font-family: monospace;
		text-align: right;
	}

	.tensor-values {
		font-family: monospace;
		font-size: var(--font-size-sm);
		color: #aaa;
		word-break: break-all;
	}

	.scalar-value {
		font-size: 1.2rem;
		font-weight: var(--font-weight-bold);
		color: #fff;
	}

	.string-value {
		font-family: monospace;
		font-size: var(--font-size-sm);
		color: #a5d6a7;
		white-space: pre-wrap;
		word-break: break-all;
	}

	.table-ref {
		font-family: monospace;
		font-size: var(--font-size-sm);
		color: #c4b5fd;
	}

	.other-output {
		margin: 0;
		font-size: var(--font-size-sm);
		color: #94a3b8;
		white-space: pre-wrap;
		word-break: break-all;
	}

	/* Preview button and table */
	.preview-btn {
		margin-top: var(--space-2);
		padding: var(--space-1) var(--space-2);
		background: var(--color-primary);
		color: white;
		border: none;
		border-radius: var(--radius-sm);
		cursor: pointer;
		font-size: var(--font-size-sm);
	}

	.preview-btn:hover {
		background: #2563eb;
	}

	.table-preview {
		margin-top: var(--space-2);
		max-height: 150px;
		overflow: auto;
	}
</style>
