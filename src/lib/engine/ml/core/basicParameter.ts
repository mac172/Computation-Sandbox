import type { Tensor } from "$lib/engine/tensorOps";
import type { Parameter } from "../contract/parameter";

/**
 * BasicParameter
 * ============================================================================
 *
 * Default implementation of a trainable model parameter.
 *
 * A parameter owns a tensor that may be updated during training.
 *
 * Responsibilities
 * ----------------
 * ✓ Store tensor values
 * ✓ Expose parameter metadata
 *
 * Non-responsibilities
 * --------------------
 * ✗ Compute gradients
 * ✗ Apply optimization
 * ✗ Perform mathematical operations
 * ============================================================================
 */
export class BasicParameter implements Parameter {

    /**
     * Creates a new parameter.
     */
    constructor(

        public readonly id: string,

        public readonly name: string,

        public value: Tensor,

        public readonly trainable = true

    ) {}

}


