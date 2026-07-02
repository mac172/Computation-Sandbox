import type { NodeDefinition } from '../types';

export const addNode: NodeDefinition = {
  id: 'add',
  name: 'Add',
  category: 'Math',
  inputs: [
    { id: 'a', type: 'number' },
    { id: 'b', type: 'number' },
  ],
  outputs: [{ id: 'sum', type: 'number' }],
  parameters: [],
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async execute(inputs, _context) {
    const a = (inputs.a as number) ?? 0;
    const b = (inputs.b as number) ?? 0;
    return { sum: a + b };
  }
};