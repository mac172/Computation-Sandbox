import type { Dataset } from "./dataset";
import type { Loss } from "./loss";
import type { Model } from "./model";
import type { Optimizer } from "./optimizer";

/**
 * Trainer
 * ============================================================================
 *
 * Coordinates the training process.
 *
 * Responsibilities
 * ----------------
 * ✓ Forward passes
 * ✓ Loss computation
 * ✓ Optimizer execution
 *
 * Non-responsibilities
 * --------------------
 * ✗ Define models
 * ✗ Implement layers
 * ✗ Store datasets
 * ============================================================================
 */

export interface Trainer {

    train(

        model: Model,

        dataset: Dataset,

        loss: Loss,

        optimizer: Optimizer

    ): void;

}

