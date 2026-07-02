import type { Tensor } from "../../tensorOps";

import {
  random,
  zeros,
  matMul,
  addBias
} from "../../tensorOps";

import type { Layer } from "../contract/layer";
import type { Parameter } from "../contract/parameter";

/**
 * ============================================================================
 * LinearLayer
 * ============================================================================
 *
 * Dense (fully-connected) neural network layer.
 *
 * Computes:
 *
 *      Y = XW + b
 *
 * Input
 * -----
 * Shape:
 *
 *      [batchSize, inputFeatures]
 *
 * Output
 * ------
 * Shape:
 *
 *      [batchSize, outputFeatures]
 *
 * Responsibilities
 * ----------------
 * ✓ Own trainable parameters
 * ✓ Forward computation
 * ✓ Expose parameters to optimizers
 *
 * Non-responsibilities
 * --------------------
 * ✗ Compute loss
 * ✗ Train itself
 * ✗ Gradient descent
 * ✗ Dataset management
 *
 * ============================================================================
 */
export class LinearLayer implements Layer {

  /**
   * Weight matrix.
   *
   * Shape:
   *
   * [inputFeatures, outputFeatures]
   */

  readonly name = "Linear Layer";

  readonly weights: Tensor;

  /**
   * Bias vector.
   *
   * Shape:
   *
   * [outputFeatures]
   */
  readonly bias: Tensor;

  constructor(

    readonly id: string,

    readonly inputFeatures: number,

    readonly outputFeatures: number

  ) {

    this.weights = random([
      inputFeatures,
      outputFeatures
    ]);

    this.bias = zeros([
      outputFeatures
    ]);

  }

  /**
   * Forward pass.
   *
   * Computes:
   *
   *      XW + b
   */
  forward(input: Tensor): Tensor {

    return addBias(

      matMul(
        input,
        this.weights
      ),

      this.bias

    );

  }

  /**
   * Returns every trainable parameter owned by this layer.
   *
   * Optimizers iterate over this instead of knowing concrete
   * layer implementations.
   */
  parameters(): readonly Parameter[] {

    return [

      {
        id: `${this.id}.weights`,
        name: "Weights",
        value: this.weights,
        trainable: true
      },

      {
        id: `${this.id}.bias`,
        name: "Bias",
        value: this.bias,
        trainable: true
      }

    ];

  }

}


