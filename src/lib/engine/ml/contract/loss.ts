
/**
 * Loss
 * ============================================================================
 *
 * Measures prediction error.
 * ============================================================================
 */

import type { Tensor } from "$lib/engine/tensorOps";

export interface Loss {

    readonly id: string;

    readonly name: string;

    compute(

        prediction: Tensor,

        target: Tensor

    ): number;

}


