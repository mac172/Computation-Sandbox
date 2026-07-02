<script lang="ts">
	import { SvelteFlow, type Node, type Connection } from '@xyflow/svelte';
	import BaseNode from './BaseNode.svelte';
	import {
		currentGraph,
		executionOutputs,
		executionError,
		nodeStates,
		pendingFiles,
		plotOutputs
	} from '$lib/stores/graph';
	import { createRegistry } from '$lib/engine/nodeRegistry';
	import { GraphCompiler } from '$lib/engine/graphCompiler';
	import { canConnect } from '$lib/engine/typeValidator';
	import type { NodeInstance, Edge as GraphEdge } from '$lib/engine/types';
	import type { Writable } from 'svelte/store';
	import { runGraphInWorker } from '$lib/services/executionService';

	const registry = createRegistry();

	let { selectedNodeId }: { selectedNodeId: Writable<string | null> } = $props();

	let svelteNodes = $derived(
		Object.values($currentGraph.nodes).map((n) => ({
			id: n.id,
			type: 'base',
			position: n.position || { x: 100, y: 100 },
			data: {
				definition: registry.get(n.definitionId)!,
				parameters: n.parameters,
				label: registry.get(n.definitionId)!.name,
				status: $nodeStates[n.id] || 'idle'
			}
		}))
	);

	let svelteEdges = $derived(
		Object.values($currentGraph.edges).map((e: GraphEdge) => ({
			id: e.id,
			source: e.sourceNodeId,
			target: e.targetNodeId,
			sourceHandle: e.sourceHandle,
			targetHandle: e.targetHandle,
			type: 'default',
			animated: false
		}))
	);

	function onDrop(event: DragEvent) {
		const definitionId = event.dataTransfer?.getData('application/flow-node-definition-id');
		if (!definitionId) return;
		const def = registry.get(definitionId);
		if (!def) return;

		const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
		const position = {
			x: event.clientX - rect.left,
			y: event.clientY - rect.top
		};
		const nodeId = crypto.randomUUID();

		const params: Record<string, unknown> = {};
		for (const p of def.parameters) {
			if (p.id === 'tableId' && def.id === 'dataset') {
				params[p.id] = `dataset_${crypto.randomUUID().slice(0, 8)}`;
			} else if (p.id === 'train_table' && def.id === 'train_test_split') {
				params[p.id] = `train_${crypto.randomUUID().slice(0, 8)}`;
			} else if (p.id === 'test_table' && def.id === 'train_test_split') {
				params[p.id] = `test_${crypto.randomUUID().slice(0, 8)}`;
			} else {
				params[p.id] = p.default;
			}
		}

		const newNode: NodeInstance = {
			id: nodeId,
			definitionId,
			parameters: params,
			position
		};

		currentGraph.update((g: { nodes: any }) => ({
			...g,
			nodes: { ...g.nodes, [nodeId]: newNode }
		}));
	}

	function onConnect(connection: Connection) {
		if (!connection.sourceHandle || !connection.targetHandle) return;

		const sourceNode = $currentGraph.nodes[connection.source];
		const targetNode = $currentGraph.nodes[connection.target];
		if (!sourceNode || !targetNode) return;

		const sourceDef = registry.get(sourceNode.definitionId);
		const targetDef = registry.get(targetNode.definitionId);
		if (!sourceDef || !targetDef) return;

		const sourcePort = sourceDef.outputs.find(
			(p: { id: string | null }) => p.id === connection.sourceHandle
		);
		const targetPort = targetDef.inputs.find(
			(p: { id: string | null }) => p.id === connection.targetHandle
		);
		if (!sourcePort || !targetPort) return;

		if (!canConnect(sourcePort.type, targetPort.type)) {
			alert(`Type mismatch: ${sourcePort.type} → ${targetPort.type}`);
			return;
		}

		const newEdge: GraphEdge = {
			id: crypto.randomUUID(),
			sourceNodeId: connection.source,
			sourceHandle: connection.sourceHandle,
			targetNodeId: connection.target,
			targetHandle: connection.targetHandle
		};

		currentGraph.update((g: { edges: any }) => ({
			...g,
			edges: { ...g.edges, [newEdge.id]: newEdge }
		}));
	}

	function onNodeDragStop({ targetNode }: { targetNode: Node | null }) {
		if (!targetNode) return;
		currentGraph.update((g: { nodes: { [x: string]: any } }) => ({
			...g,
			nodes: {
				...g.nodes,
				[targetNode.id]: {
					...g.nodes[targetNode.id],
					position: targetNode.position
				}
			}
		}));
	}

	function onNodeClick({ node }: { node: Node }) {
		selectedNodeId.set(node.id);
	}

	function onDelete({ nodes, edges }: { nodes: { id: string }[]; edges: { id: string }[] }) {
		console.log('DELETE EVENT');
		console.log(nodes);
		console.log(edges);

		currentGraph.update((g) => {
			const newNodes = { ...g.nodes };
			const newEdges = { ...g.edges };

			// remove deleted nodes
			for (const node of nodes) {
				delete newNodes[node.id];
			}

			// remove deleted edges
			for (const edge of edges) {
				delete newEdges[edge.id];
			}

			// also remove edges connected to deleted nodes
			for (const edgeId in newEdges) {
				const edge = newEdges[edgeId];

				if (nodes.some((n) => n.id === edge.sourceNodeId || n.id === edge.targetNodeId)) {
					delete newEdges[edgeId];
				}
			}

			return {
				...g,
				nodes: newNodes,
				edges: newEdges
			};
		});
	}

	async function runGraph() {
		executionError.set(null);
		executionOutputs.set(null);
		nodeStates.set({});

		try {
			const graph = $currentGraph;

			console.log('RUN GRAPH');
			console.log(structuredClone(graph));

			const compiler = new GraphCompiler(graph, registry);
			const plan = compiler.compile();

			console.log('PLAN');
			console.log(structuredClone(plan));

			const fileBuffers: Record<string, Uint8Array> = {};
			const files = $pendingFiles;
			for (const [nodeId, file] of Object.entries(files)) {
				const buffer = await file.arrayBuffer();
				fileBuffers[nodeId] = new Uint8Array(buffer);
			}

			const outputs = await runGraphInWorker(
				plan,
				fileBuffers,
				(msg: { type: string; nodeId: any }) => {
					if (msg.type === 'NodeStarted' && msg.nodeId) {
						nodeStates.update((s: any) => ({ ...s, [msg.nodeId!]: 'running' }));
					} else if (msg.type === 'NodeFinished' && msg.nodeId) {
						nodeStates.update((s: any) => ({ ...s, [msg.nodeId!]: 'success' }));
					} else if (msg.type === 'NodeError' && msg.nodeId) {
						nodeStates.update((s: any) => ({ ...s, [msg.nodeId!]: 'error' }));
					}
				}
			);

			// Collect all plots from every node output
			const allPlots: Array<{ type: string; data: unknown; [key: string]: unknown }> = [];
			for (const nodeOutputs of Object.values(outputs)) {
				if (nodeOutputs?.plot && typeof nodeOutputs.plot === 'object') {
					allPlots.push(nodeOutputs.plot as any);
				}
			}
			plotOutputs.set(allPlots);

			executionOutputs.set(outputs);
		} catch (err: unknown) {
			const message = err instanceof Error ? err.message : String(err);
			executionError.set(message);
		}
	}
</script>

<div class="canvas-container">
	<div class="toolbar">
		<button class="toolbar-btn run" onclick={runGraph}>
			<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none"
				><polygon points="5 3 19 12 5 21 5 3" /></svg
			>
			Run
		</button>
		<button
			class="toolbar-btn clear"
			onclick={() => {
				executionOutputs.set(null);
				executionError.set(null);
				nodeStates.set({});
			}}
		>
			<svg
				width="16"
				height="16"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line
					x1="9"
					y1="9"
					x2="15"
					y2="15"
				/></svg
			>
			Clear
		</button>
	</div>

	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div class="flow-wrapper" ondragover={(e) => e.preventDefault()} ondrop={onDrop}>
		<SvelteFlow
			nodes={svelteNodes}
			edges={svelteEdges}
			onconnect={onConnect}
			onnodedragstop={onNodeDragStop}
			onnodeclick={onNodeClick}
			ondelete={onDelete}
			nodeTypes={{ base: BaseNode }}
			fitView
			deleteKey={['Delete', 'Backspace']}
		/>
	</div>
</div>

<style>
	.canvas-container {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-height: 0;
		overflow: hidden;
		position: relative;
	}

	/* --- Toolbar --- */
	.toolbar {
		padding: var(--space-2) var(--space-3);
		background: var(--color-surface);
		border-bottom: 1px solid var(--color-border);
		display: flex;
		gap: var(--space-2);
		flex-shrink: 0;
		z-index: 10;
	}

	.toolbar-btn {
		display: flex;
		align-items: center;
		gap: var(--space-1);
		padding: var(--space-1) var(--space-3);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
		background: transparent;
		color: var(--color-text);
		font-size: var(--font-size-sm);
		font-family: var(--font-family);
		font-weight: var(--font-weight-medium);
		cursor: pointer;
		transition: all var(--transition-fast);
	}

	.toolbar-btn:hover {
		background: var(--color-surface-hover);
		border-color: var(--color-primary);
	}

	.toolbar-btn.run {
		border-color: rgba(52, 211, 153, 0.4);
		color: var(--color-success);
	}

	.toolbar-btn.run:hover {
		background: rgba(52, 211, 153, 0.1);
		border-color: var(--color-success);
		box-shadow: 0 0 12px rgba(52, 211, 153, 0.2);
	}

	.toolbar-btn.clear {
		border-color: var(--color-border);
	}

	.toolbar-btn.clear:hover {
		background: rgba(248, 113, 113, 0.1);
		border-color: var(--color-error);
		color: var(--color-error);
	}

	/* --- Canvas Flow Wrapper --- */
	.flow-wrapper {
		flex: 1;
		min-height: 0;
		width: 100%;
		position: relative;
		/* Dot grid background */
		background-color: var(--color-bg);
		background-image: radial-gradient(circle, #334155 1px, transparent 1px);
		background-size: 24px 24px;
	}
</style>
