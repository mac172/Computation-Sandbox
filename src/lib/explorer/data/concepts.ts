import type { ExplorerConcept } from "../types";

export const concepts: readonly ExplorerConcept[] = [
  {
    id: "dataset",
    kind: "concept",

    title: "Dataset",

    description:
      "A collection of examples used to train and evaluate models.",

    tags: [
      "table",
      "csv"
    ],

    aliases: [
      "data"
    ]
  },

  {
    id: "train-test-split",
    kind: "concept",

    title: "Train/Test Split",

    description:
      "Split data into training and testing sets.",

    tags: [
      "validation"
    ],

    aliases: [
      "split"
    ]
  },

  {
    id: "linear-regression",
    kind: "concept",

    title: "Linear Regression",

    description:
      "Predict a numeric value using a linear model.",

    tags: [
      "prediction"
    ],

    aliases: [
      "regression"
    ]
  },

  {
    id: "evaluation",
    kind: "concept",

    title: "Model Evaluation",

    description:
      "Measure how well a trained model performs.",

    tags: [
      "metrics"
    ],

    aliases: [
      "evaluate"
    ]
  }
];


