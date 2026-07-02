import type { Optimizer } from "../contract/optimizer";
import type { Parameter } from "../contract/parameter";

/**
 * ============================================================================
 * SGD
 * ============================================================================
 *
 * Stochastic Gradient Descent optimizer.
 *
 * Updates trainable parameters using:
 *
 *      parameter = parameter - learningRate × gradient
 *
 * Responsibilities
 * ----------------
 * ✓ Own optimization hyperparameters
 * ✓ Update trainable parameters
 *
 * Non-responsibilities
 * --------------------
 * ✗ Compute gradients
 * ✗ Compute loss
 * ✗ Train models
 * ✗ Own parameters
 *
 * ============================================================================
 */
export class SGD implements Optimizer {

    /**
     * Display name.
     */
    readonly name = "Stochastic Gradient Descent";

    constructor(

        /**
         * Step size.
         */
        readonly id: string = "SGD",
        readonly learningRate: number = 0.01

    ) {}

    /**
     * Updates every trainable parameter.
     *
     * NOTE
     * ----
     * Gradients are not implemented yet, so this method
     * currently performs no updates.
     */
    step(parameters: readonly Parameter[]): void {

        for (const parameter of parameters) {

            if (!parameter.trainable) {
                continue;
            }

            //
            // Future implementation:
            //
            // parameter.value -= learningRate * parameter.gradient
            //

        }

    }

    /**
     * Clears accumulated gradients.
     *
     * Placeholder until gradients exist.
     */
    zeroGrad(parameters: readonly Parameter[]): void {

        for (const parameter of parameters) {

            if (!parameter.trainable) {
                continue;
            }

            //
            // Future:
            //
            // parameter.gradient.fill(0);
            //

        }

    }

}


