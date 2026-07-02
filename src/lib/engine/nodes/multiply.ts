import type { NodeDefinition } from '../types';

export const multiplyNode: NodeDefinition = {
  id: 'multiply',
  name: 'Multiply',
  category: 'Math',
  inputs: [
    { id: 'a', type: 'number' },
    { id: 'b', type: 'number' },
  ],
  outputs: [{ id: 'product', type: 'number' }],
  parameters: [],
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async execute(inputs, _context) {
    const a = (inputs.a as number) ?? 1;
    const b = (inputs.b as number) ?? 1;
    return { product: a * b };
  }
};