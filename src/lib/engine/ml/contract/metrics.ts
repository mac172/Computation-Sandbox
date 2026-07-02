
/**
 * Metric
 * ============================================================================
 *
 * Evaluates model performance.
 *
 * Unlike a loss function, metrics are not used for optimization.
 * ============================================================================
 */

import type { Tensor } from "$lib/engine/tensorOps";

export interface Metric {

    readonly id: string;

    readonly name: string;

    compute(

        prediction: Tensor,

        target: Tensor

    ): number;

}


