import type { Graph, Edge, ExecutionPlan, ExecutionStep, NodeDefinition } from './types';
import { canConnect } from './typeValidator';

export class GraphCompiler {
  private graph: Graph;
  private definitions: Map<string, NodeDefinition>;

  constructor(graph: Graph, definitions: Map<string, NodeDefinition>) {
    this.graph = graph;
    this.definitions = definitions;
  }

  compile(): ExecutionPlan {
    const { nodes, edges } = this.graph;
    const nodeIds = Object.keys(nodes);

    // 1. Validate node definitions exist
    for (const node of Object.values(nodes)) {
      if (!this.definitions.has(node.definitionId)) {
        throw new Error(`Unknown node definition: ${node.definitionId} for node ${node.id}`);
      }
    }

    // 2. Validate edges
    const incomingEdges = new Map<string, Edge[]>(); // targetNodeId -> edges
    const outgoingEdges = new Map<string, Edge[]>(); // sourceNodeId -> edges
    for (const nodeId of nodeIds) {
      incomingEdges.set(nodeId, []);
      outgoingEdges.set(nodeId, []);
    }

    for (const edge of Object.values(edges)) {
      if (!nodes[edge.sourceNodeId]) throw new Error(`Edge source node not found: ${edge.sourceNodeId}`);
      if (!nodes[edge.targetNodeId]) throw new Error(`Edge target node not found: ${edge.targetNodeId}`);

      const sourceDef = this.definitions.get(nodes[edge.sourceNodeId].definitionId)!;
      const targetDef = this.definitions.get(nodes[edge.targetNodeId].definitionId)!;

      const sourcePort = sourceDef.outputs.find(p => p.id === edge.sourceHandle);
      if (!sourcePort) throw new Error(`Output port ${edge.sourceHandle} not found on node ${edge.sourceNodeId}`);
      const targetPort = targetDef.inputs.find(p => p.id === edge.targetHandle);
      if (!targetPort) throw new Error(`Input port ${edge.targetHandle} not found on node ${edge.targetNodeId}`);

      if (!canConnect(sourcePort.type, targetPort.type)) {
        throw new Error(
          `Type mismatch: ${sourcePort.type} -> ${targetPort.type} on edge ${edge.id}`
        );
      }

      incomingEdges.get(edge.targetNodeId)!.push(edge);
      outgoingEdges.get(edge.sourceNodeId)!.push(edge);
    }

    // 3. Topological sort (Kahn's algorithm) with cycle detection
    const inDegree = new Map<string, number>();
    nodeIds.forEach(id => inDegree.set(id, 0));
    for (const edgeList of incomingEdges.values()) {
      for (const edge of edgeList) {
        inDegree.set(edge.targetNodeId, (inDegree.get(edge.targetNodeId) || 0) + 1);
      }
    }

    const queue: string[] = [];
    nodeIds.forEach(id => {
      if (inDegree.get(id) === 0) queue.push(id);
    });

    const sorted: string[] = [];
    while (queue.length > 0) {
      const current = queue.shift()!;
      sorted.push(current);
      for (const edge of (outgoingEdges.get(current) || [])) {
        const newInDegree = (inDegree.get(edge.targetNodeId) || 0) - 1;
        inDegree.set(edge.targetNodeId, newInDegree);
        if (newInDegree === 0) queue.push(edge.targetNodeId);
      }
    }

    if (sorted.length !== nodeIds.length) {
      throw new Error('Graph contains a cycle');
    }

    // 4. Build execution steps
    const steps: ExecutionStep[] = [];
    for (const nodeId of sorted) {
      const node = nodes[nodeId];
      const def = this.definitions.get(node.definitionId)!;

      // Build input bindings: for each input port, find the edge that feeds it
      const inputBindings: Record<string, { nodeId: string; handle: string }> = {};
      for (const inputPort of def.inputs) {
        const incEdges = incomingEdges.get(nodeId) || [];
        const edge = incEdges.find(e => e.targetHandle === inputPort.id);
        if (edge) {
          inputBindings[inputPort.id] = { nodeId: edge.sourceNodeId, handle: edge.sourceHandle };
        } else {
          // If no edge, the input port is unconnected; it will be undefined.
          // The node must handle missing inputs or we could throw an error.
          // For now, leave undefined.
        }
      }

      steps.push({
        nodeId,
        definitionId: node.definitionId,
        inputBindings,
        parameterValues: { ...node.parameters },
      });
    }

    return { orderedSteps: steps };
  }
}
