import type { ExecutionPlan, ExecutionContext, NodeDefinition } from './types';

export class ExecutionEngine {
  private definitions: Map<string, NodeDefinition>;

  constructor(definitions: Map<string, NodeDefinition>) {
    this.definitions = definitions;
  }

  async execute(
    plan: ExecutionPlan,
    baseContext: ExecutionContext = {}
  ): Promise<Record<string, Record<string, unknown>>> {
    const outputs: Record<string, Record<string, unknown>> = {};

    for (const step of plan.orderedSteps) {
      const def = this.definitions.get(step.definitionId);
      if (!def) throw new Error(`Node definition ${step.definitionId} not found`);

      // Resolve inputs from previous outputs
      const inputs: Record<string, unknown> = {};
      for (const [portId, binding] of Object.entries(step.inputBindings)) {
        const sourceOutputs = outputs[binding.nodeId];
        inputs[portId] = sourceOutputs?.[binding.handle] ?? undefined;
      }

      // Build a per-node context with its parameters + nodeId
      const nodeContext: ExecutionContext = {
        ...baseContext,
        parameters: step.parameterValues,
         nodeId: step.nodeId   // <-- generic identity, no domain knowledge
      };

      const result = await def.execute(inputs, nodeContext);
      outputs[step.nodeId] = result;
    }

    return outputs;
  }
}
