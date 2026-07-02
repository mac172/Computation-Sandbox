import type { AsyncDuckDB, AsyncDuckDBConnection } from "@duckdb/duckdb-wasm";

// Port definition on a node definition
export interface PortDefinition {
  id: string;
  type: string;          // "number", "any", etc.
  label?: string;
}

export interface ParameterDefinition {
  id: string;
  type: string;          // "string", "number", "select", etc.
  label: string;
  default?: unknown;     // replaced any with unknown
  sourcePort?: string;   // for 'column' type, which input port to look at for column list
  editor?: string;       // optional: "sql" | "column-filter" | "formula" | "multi-column" | "expression"
  options?: { label: string; value: string }[];  // for 'select' type
}

// Blueprint for a node type
export interface NodeDefinition {
  id: string;
  name: string;
  category: string;
  inputs: PortDefinition[];
  outputs: PortDefinition[];
  parameters: ParameterDefinition[];
  execute: (inputs: Record<string, unknown>, context: ExecutionContext) => Promise<Record<string, unknown>>;
}

// A concrete node in a graph
export interface NodeInstance {
  id: string;
  definitionId: string;
  parameters: Record<string, unknown>;
  position?: {x: number; y: number}; // UI only
}

export interface Edge {
  id: string;
  sourceNodeId: string;
  sourceHandle: string;  // output port id
  targetNodeId: string;
  targetHandle: string;  // input port id
}

export interface Graph {
  id: string;
  name: string;
  nodes: Record<string, NodeInstance>;
  edges: Record<string, Edge>;
}

// Execution plan step
export interface ExecutionStep {
  nodeId: string;
  definitionId: string;
  inputBindings: Record<string, { nodeId: string; handle: string }>; // input port id → source
  parameterValues: Record<string, unknown>;
}

export interface ExecutionPlan {
  orderedSteps: ExecutionStep[];
}

// Context passed to node execute()
export interface ExecutionContext {
  parameters?: Record<string, unknown>;
  tableStore?: Map<string, Record<string, unknown>[]>;   
  modelStore?: Map<string, unknown>;
  duckdb?: {                                               
    db: AsyncDuckDB;
    conn: AsyncDuckDBConnection;
  };
    // file buffers keyed by node id, available to all nodes
  nodeFiles?: Record<string, Uint8Array>;
   // identity of the currently executing node
  nodeId?: string;
}

// testing
