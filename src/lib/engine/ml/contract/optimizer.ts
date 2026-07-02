import type { Parameter } from "./parameter";

/**
 * Optimizer
 * ============================================================================
 *
 * Updates trainable parameters.
 * ============================================================================
 */

export interface Optimizer {

    readonly id: string;

    readonly name: string;

    step(

        parameters: readonly Parameter[]

    ): void;

}


