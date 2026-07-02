import type { ExplorerRelationship } from "../types";

export const relationships: readonly ExplorerRelationship[] = [
  {
    source: "machine-learning",
    target: "dataset",
    type: "contains"
  },

  {
    source: "machine-learning",
    target: "train-test-split",
    type: "contains"
  },

  {
    source: "machine-learning",
    target: "linear-regression",
    type: "contains"
  },

  {
    source: "machine-learning",
    target: "evaluation",
    type: "contains"
  },

  {
    source: "dataset",
    target: "train-test-split",
    type: "requires"
  },

  {
    source: "train-test-split",
    target: "linear-regression",
    type: "requires"
  },

  {
    source: "linear-regression",
    target: "evaluation",
    type: "requires"
  },

  {
    source: "linear-regression",
    target: "house-price",
    type: "related"
  }
];


