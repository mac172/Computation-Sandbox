
/**
 * Parameter
 * ============================================================================
 *
 * Represents a trainable value within a model.
 *
 * Examples
 * --------
 * • Weight matrix
 * • Bias vector
 * • Embedding matrix
 *
 * Responsibilities
 * ----------------
 * ✓ Store tensor values
 * ✓ Identify trainable parameters
 *
 * Non-responsibilities
 * --------------------
 * ✗ Compute gradients
 * ✗ Update values
 * ✗ Perform optimization
 * ============================================================================
 */

import type { Tensor } from "$lib/engine/tensorOps";

export interface Parameter {

    /**
     * Unique parameter identifier.
     */
    readonly id: string;

    /**
     * Human-readable name.
     */
    readonly name: string;

    /**
     * Current parameter value.
     */
    value: Tensor;

    /**
     * Whether this parameter should be optimized.
     */
    readonly trainable: boolean;

}


