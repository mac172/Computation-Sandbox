<script lang="ts">
	import { Handle, Position } from '@xyflow/svelte';
	import type { NodeDefinition } from '$lib/engine/types';

	// eslint-disable-next-line svelte/no-unused-props
	let {
		data
	}: {
		data: {
			definition: NodeDefinition;
			parameters: Record<string, unknown>;
			label?: string;
			status?: string; // 'idle' | 'running' | 'success' | 'error'
		};
	} = $props();

	const statusInfo: Record<string, { bg: string; icon: string; pulse: boolean }> = {
		idle: { bg: 'var(--node-idle-bg)', icon: '', pulse: false },
		running: { bg: 'var(--node-running-bg)', icon: '⏳', pulse: true },
		success: { bg: 'var(--node-success-bg)', icon: '✅', pulse: false },
		error: { bg: 'var(--node-error-bg)', icon: '❌', pulse: false }
	};

	let current = $derived(statusInfo[data.status || 'idle'] || statusInfo.idle);
	let nodeStyle = $derived(`background-color: ${current.bg}; --node-status-color: ${current.bg};`);
</script>

<div class="base-node" style={nodeStyle} class:running={current.pulse}>
	<div class="node-header">
		{#if current.icon}
			<span class="status-icon">{current.icon}</span>
		{/if}
		<span class="node-title">{data.label || data.definition.name}</span>
	</div>

	<div class="node-ports">
		<!-- Inputs -->
		<div class="ports-column ports-input">
			{#each data.definition.inputs as port (port.id)}
				<div class="port-row">
					<Handle type="target" position={Position.Left} id={port.id} />
					<span class="port-label">{port.label || port.id}</span>
				</div>
			{/each}
		</div>

		<!-- Outputs -->
		<div class="ports-column ports-output">
			{#each data.definition.outputs as port (port.id)}
				<div class="port-row port-row-right">
					<span class="port-label">{port.label || port.id}</span>
					<Handle type="source" position={Position.Right} id={port.id} />
				</div>
			{/each}
		</div>
	</div>
</div>

<style>
	.base-node {
		border: 2px solid var(--color-border);
		border-radius: var(--radius-md);
		min-width: 180px;
		background: var(--node-idle-bg);
		box-shadow: var(--shadow-sm);
		transition:
			box-shadow var(--transition-fast),
			border-color var(--transition-fast);
		font-family: var(--font-family);
		font-size: var(--font-size-base);
		color: var(--color-text);
		position: relative;
	}

	.base-node:hover {
		box-shadow: var(--shadow-md);
		border-color: var(--color-primary);
	}

	/* Pulsing animation when running */
	.base-node.running {
		animation: pulse-border 1.5s ease-in-out infinite;
	}

	@keyframes pulse-border {
		0%,
		100% {
			border-color: var(--color-running);
			box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4);
		}
		50% {
			border-color: var(--color-primary);
			box-shadow: 0 0 0 6px rgba(59, 130, 246, 0);
		}
	}

	.node-header {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-1);
		padding: var(--space-2) var(--space-3);
		background: rgba(0, 0, 0, 0.03);
		border-bottom: 1px solid var(--color-border);
		border-radius: var(--radius-md) var(--radius-md) 0 0;
		font-weight: var(--font-weight-semibold);
		font-size: var(--font-size-md);
		color: var(--color-text);
	}

	.status-icon {
		font-size: var(--font-size-md);
		line-height: 1;
	}

	.node-ports {
		display: flex;
		justify-content: space-between;
		padding: var(--space-2) 0;
	}

	.ports-column {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
	}

	.port-row {
		display: flex;
		align-items: center;
		gap: var(--space-1);
		padding: 2px var(--space-2);
		position: relative;
	}

	.port-row-right {
		flex-direction: row-reverse;
		text-align: right;
	}

	.port-label {
		font-size: var(--font-size-sm);
		color: var(--color-text-muted);
		user-select: none;
		white-space: nowrap;
	}

	/* Handle styling (global override) */
	:global(.svelte-flow__handle) {
		width: 10px !important;
		height: 10px !important;
		border: 2px solid var(--color-border) !important;
		background: var(--color-surface) !important;
		border-radius: 50% !important;
		cursor: crosshair !important;
		transition:
			background var(--transition-fast),
			border-color var(--transition-fast);
	}

	:global(.svelte-flow__handle:hover) {
		background: var(--color-primary) !important;
		border-color: var(--color-primary) !important;
	}

	:global(.svelte-flow__handle-connecting) {
		background: var(--color-warning) !important;
		border-color: var(--color-warning) !important;
	}

	:global(.svelte-flow__handle-valid) {
		background: var(--color-success) !important;
		border-color: var(--color-success) !important;
	}
</style>
