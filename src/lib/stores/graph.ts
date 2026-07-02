import { writable } from 'svelte/store';
import { derived } from 'svelte/store';
import type { Graph } from '$lib/engine/types';
import { loadProject, createNewGraph } from '$lib/services/projectService';
import { createRegistry } from '$lib/engine/nodeRegistry';

const registry = createRegistry();

export const currentGraph = writable<Graph>(createNewGraph());

export const executionOutputs = writable<Record<string, Record<string, unknown>> | null>(null);
export const executionError = writable<string | null>(null);
export const nodeStates = writable<Record<string, string>>({});

// Helper to replace the entire graph (e.g. after loading)
export function setGraph(graph: Graph) {
  currentGraph.set(graph);
}

// Convenience: load a project by ID and update the store
export async function loadProjectIntoStore(id: string): Promise<void> {
  const graph = await loadProject(id);
  if (graph) {
    currentGraph.set(graph);
  } else {
    throw new Error(`Project ${id} not found`);
  }
}

// Reset to a fresh empty graph
export function newProject(name?: string) {
  currentGraph.set(createNewGraph(name));
}

export const pendingFiles = writable<Record<string, File>>({});

export const datasetPreviews = writable<Record<string, { headers: string[]; rows: string[][] }>>({});

// Remove the old plotOutput store, add this array:
export const plotOutputs = writable<
  Array<{
    type: string;               // e.g. "scatter", "line", "bar"
    data: unknown;              // renderer-specific data
    [key: string]: unknown;     // extra metadata
  }>
>([]);

export const columnMetadata = derived(
  [currentGraph, datasetPreviews],
  ([graph, previews]) => {
    const meta: Record<string, string[]> = {};
    for (const node of Object.values(graph.nodes)) {
      const def = registry.get(node.definitionId);
      if (!def) continue;

      // If the node produces a 'table' output, try to infer columns
      if (def.outputs.some(o => o.type === 'table')) {
        if (def.id === 'dataset') {
          // Use CSV preview if available
          const preview = previews[node.id];
          if (preview && preview.headers.length > 0) {
            meta[node.id] = preview.headers;
          }
        } else if (def.id === 'synthetic_data') {
          // Build columns from feature names + 'target'
          let featureNames: string[] = [];
          const raw = node.parameters.feature_names;
          if (typeof raw === 'string') {
            try { featureNames = JSON.parse(raw); } catch { /* */ }
          } else if (Array.isArray(raw)) {
            featureNames = raw;
          }
          meta[node.id] = [...featureNames, 'target'];
        }
        // Future: other table‑producing nodes could be added here
      }
    }
    return meta;
  }
);

// lib/stores/graph.ts
export const executionTablePreviews = writable<Record<string, { headers: string[]; rows: string[][] }>>({});

// ===== DEBUG ONLY =====
currentGraph.subscribe((g) => {
	console.log("========== GRAPH CHANGED ==========");
	console.log("Nodes:", Object.keys(g.nodes));
	console.log("Edges:", Object.keys(g.edges));
	console.log(structuredClone(g));
});
