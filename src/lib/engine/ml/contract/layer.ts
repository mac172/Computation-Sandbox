import type { Tensor } from "$lib/engine/tensorOps";
import type { Parameter } from "./parameter";

/**
 * Layer
 * ============================================================================
 *
 * Represents a reusable computational block.
 *
 * A layer transforms one tensor into another.
 *
 * Responsibilities
 * ----------------
 * ✓ Perform forward computation
 * ✓ Own parameters
 *
 * Non-responsibilities
 * --------------------
 * ✗ Train itself
 * ✗ Update parameters
 * ✗ Compute loss
 * ============================================================================
 */

export interface Layer {

    /**
     * Unique identifier.
     */
    readonly id: string;

    /**
     * Display name.
     */
    readonly name: string;

    /**
     * Executes the forward pass.
     */
    forward(input: Tensor): Tensor;

    /**
     * Returns trainable parameters.
     */
    parameters(): readonly Parameter[];

}


