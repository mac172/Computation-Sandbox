import type { NodeDefinition } from './types';
import { generateNumberNode } from './nodes/generateNumber';
import { addNode } from './nodes/add';
import { multiplyNode } from './nodes/multiply';
import { displayNode } from './nodes/display';
import { mlNodes } from './nodes/ml';
import { dataNodes } from './nodes/data';
import { vizNodes } from './nodes/visualization';
import { tensorNodes } from './nodes/tensor';
import { syntheticDataNode } from './nodes/syntheticData';
import { datasetNode } from './nodes/dataset';
import { modelNode } from './nodes/model';
import { trainerNode } from './nodes/trainer';

export function createRegistry(): Map<string, NodeDefinition> {
  const registry = new Map<string, NodeDefinition>();
  const allNodes = [
    generateNumberNode,
    addNode,
    multiplyNode,
    displayNode,
    datasetNode,
    modelNode,
    trainerNode,
    syntheticDataNode,
    ...mlNodes,
    ...dataNodes,
    ...vizNodes,
    ...tensorNodes
  ];
  allNodes.forEach(def => registry.set(def.id, def));
  return registry;
}

