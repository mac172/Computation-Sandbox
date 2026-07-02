import type { Tensor } from "$lib/engine/tensorOps";
import type { Model } from "./model";

/**
 * Predictor
 * ============================================================================
 *
 * Executes inference using a model.
 * ============================================================================
 */

export interface Predictor {

    predict(

        model: Model,

        input: Tensor

    ): Tensor;

}


