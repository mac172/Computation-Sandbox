// src/lib/engine/nodes/tensor.ts

import type { NodeDefinition } from '../types';
import { createTensor, add, multiply, matMul, reshape, relu, tensorToString } from '../tensorOps';
import type { Tensor } from '../tensorOps';

// ─── Tensor Constant ──────────────────────────────────────
export const tensorConstantNode: NodeDefinition = {
  id: 'tensor_constant',
  name: 'Tensor Constant',
  category: 'Tensor',
  inputs: [],
  outputs: [{ id: 'tensor', type: 'tensor' }],
  parameters: [
    { id: 'values', type: 'json', label: 'Values (JSON array)', default: [1, 2, 3, 4] },
    { id: 'shape', type: 'json', label: 'Shape (JSON array)', default: [2, 2] }
  ],
  execute(_inputs, context) {
    let values: number[] = [];
    let shape: number[] = [1];

    const rawValues = context.parameters?.values;
    if (typeof rawValues === 'string') {
      try { values = JSON.parse(rawValues); } catch { values = [0]; }
    } else if (Array.isArray(rawValues)) {
      values = rawValues;
    }

    const rawShape = context.parameters?.shape;
    if (typeof rawShape === 'string') {
      try { shape = JSON.parse(rawShape); } catch { shape = [values.length]; }
    } else if (Array.isArray(rawShape)) {
      shape = rawShape;
    }

    const tensor = createTensor(values, shape);
    return { tensor };
  }
};

// ─── Tensor Add ────────────────────────────────────────────
export const tensorAddNode: NodeDefinition = {
  id: 'tensor_add',
  name: 'Tensor Add',
  category: 'Tensor',
  inputs: [
    { id: 'a', type: 'tensor' },
    { id: 'b', type: 'tensor' }
  ],
  outputs: [{ id: 'result', type: 'tensor' }],
  parameters: [],
  execute(inputs) {
    const a = inputs.a as Tensor;
    const b = inputs.b as Tensor;
    return { result: add(a, b) };
  }
};

// ─── Tensor Multiply ──────────────────────────────────────
export const tensorMultiplyNode: NodeDefinition = {
  id: 'tensor_multiply',
  name: 'Tensor Multiply',
  category: 'Tensor',
  inputs: [
    { id: 'a', type: 'tensor' },
    { id: 'b', type: 'tensor' }
  ],
  outputs: [{ id: 'result', type: 'tensor' }],
  parameters: [],
  execute(inputs) {
    const a = inputs.a as Tensor;
    const b = inputs.b as Tensor;
    return { result: multiply(a, b) };
  }
};

// ─── MatMul ────────────────────────────────────────────────
export const tensorMatMulNode: NodeDefinition = {
  id: 'tensor_matmul',
  name: 'MatMul',
  category: 'Tensor',
  inputs: [
    { id: 'a', type: 'tensor' },
    { id: 'b', type: 'tensor' }
  ],
  outputs: [{ id: 'result', type: 'tensor' }],
  parameters: [],
  execute(inputs) {
    const a = inputs.a as Tensor;
    const b = inputs.b as Tensor;
    return { result: matMul(a, b) };
  }
};

// ─── Reshape ───────────────────────────────────────────────
export const tensorReshapeNode: NodeDefinition = {
  id: 'tensor_reshape',
  name: 'Reshape',
  category: 'Tensor',
  inputs: [{ id: 'tensor', type: 'tensor' }],
  outputs: [{ id: 'result', type: 'tensor' }],
  parameters: [
    { id: 'new_shape', type: 'json', label: 'New Shape (JSON array)', default: [4] }
  ],
  execute(inputs, context) {
    const tensor = inputs.tensor as Tensor;
    let newShape: number[] = [1];
    const raw = context.parameters?.new_shape;
    if (typeof raw === 'string') {
      try { newShape = JSON.parse(raw); } catch { newShape = [tensor.data.length]; }
    } else if (Array.isArray(raw)) {
      newShape = raw;
    }
    return { result: reshape(tensor, newShape) };
  }
};

// ─── ReLU ──────────────────────────────────────────────────
export const tensorReluNode: NodeDefinition = {
  id: 'tensor_relu',
  name: 'ReLU',
  category: 'Tensor',
  inputs: [{ id: 'tensor', type: 'tensor' }],
  outputs: [{ id: 'result', type: 'tensor' }],
  parameters: [],
  execute(inputs) {
    const tensor = inputs.tensor as Tensor;
    return { result: relu(tensor) };
  }
};

// ─── Tensor Print (debug) ─────────────────────────────────
export const tensorPrintNode: NodeDefinition = {
  id: 'tensor_print',
  name: 'Print Tensor',
  category: 'Tensor',
  inputs: [{ id: 'tensor', type: 'tensor' }],
  outputs: [{ id: 'text', type: 'string' }], // so it can be displayed
  parameters: [],
  execute(inputs) {
    const tensor = inputs.tensor as Tensor;
    const text = tensorToString(tensor);
    console.log('Tensor:', text);
    return { text };
  }
};

// ─── Scalar → Tensor (0‑D) ────────────────────────────────
export const scalarToTensorNode: NodeDefinition = {
  id: 'scalar_to_tensor',
  name: 'Scalar → Tensor',
  category: 'Tensor',
  inputs: [{ id: 'scalar', type: 'number' }],
  outputs: [{ id: 'tensor', type: 'tensor' }],
  parameters: [],
  execute(inputs) {
    const val = inputs.scalar as number;
    return { tensor: createTensor([val], [1]) }; // shape [1]
  }
};

// ─── Tensor → Scalar (extract from 0‑D) ──────────────────
export const tensorToScalarNode: NodeDefinition = {
  id: 'tensor_to_scalar',
  name: 'Tensor → Scalar',
  category: 'Tensor',
  inputs: [{ id: 'tensor', type: 'tensor' }],
  outputs: [{ id: 'scalar', type: 'number' }],
  parameters: [],
  execute(inputs) {
    const tensor = inputs.tensor as Tensor;
    if (tensor.data.length !== 1) {
      throw new Error('Tensor must have exactly one element to convert to scalar');
    }
    return { scalar: tensor.data[0] };
  }
};

// Aggregate array for the registry
export const tensorNodes: NodeDefinition[] = [
  tensorConstantNode,
  tensorAddNode,
  tensorMultiplyNode,
  tensorMatMulNode,
  tensorReshapeNode,
  tensorReluNode,
  tensorPrintNode,
  scalarToTensorNode,
  tensorToScalarNode
];



