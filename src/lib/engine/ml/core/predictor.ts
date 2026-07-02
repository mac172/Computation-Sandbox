import type { Predictor, Model } from "../contract";

import type {Tensor} from "$lib/engine/tensorOps";

/**
 * BasicPredictor
 * ============================================================================
 *
 * Executes forward inference through a model.
 *
 * Responsibilities
 * ----------------
 * ✓ Execute model layers in order
 * ✓ Produce predictions
 *
 * Non-responsibilities
 * --------------------
 * ✗ Train models
 * ✗ Compute loss
 * ✗ Update parameters
 * ============================================================================
 */
export class BasicPredictor implements Predictor {

    predict(

        model: Model,

        input: Tensor

    ): Tensor {

        let output = input;

        for (const layer of model.layers) {
            output = layer.forward(output);
        }

        return output;
    }

}


