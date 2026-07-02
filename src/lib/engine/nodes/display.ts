import type { NodeDefinition } from '../types';

export const displayNode: NodeDefinition = {
  id: 'display',
  name: 'Display',
  category: 'Output',
  inputs: [{ id: 'value', type: 'any' }],
  outputs: [],
  parameters: [],
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async execute(inputs, _context) {
    console.log('Display:', inputs.value);
    return {};
  }
};