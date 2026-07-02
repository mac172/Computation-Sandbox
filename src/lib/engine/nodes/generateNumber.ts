import type { NodeDefinition } from '../types';

export const generateNumberNode: NodeDefinition = {
  id: 'generate_number',
  name: 'Generate Number',
  category: 'Test',
  inputs: [],
  outputs: [{ id: 'value', type: 'number' }],
  parameters: [
    { id: 'number', type: 'number', label: 'Number', default: 42 },
  ],
  async execute(inputs, context) {
    const num = context.parameters?.number ?? 42;
    return { value: num };
  }
};