import type { MLTrainer } from "./trainer";

/**
 * ============================================================================
 * MLRegistry
 * ============================================================================
 *
 * Stores all registered machine learning algorithms.
 *
 * Responsibilities
 * ----------------
 * ✓ Register trainers
 * ✓ Lookup trainers
 * ✓ Enumerate available algorithms
 *
 * Non-responsibilities
 * --------------------
 * ✗ Training
 * ✗ Prediction
 * ✗ Evaluation
 *
 * ============================================================================
 */
export class MLRegistry {

    /**
     * Registered trainers.
     */
    private readonly trainers = new Map<string, MLTrainer>();

    /**
     * Register a trainer.
     */
    register(
        trainer: MLTrainer
    ): void {

        this.trainers.set(
            trainer.id,
            trainer
        );

    }

    /**
     * Find a trainer.
     */
    get(
        id: string
    ): MLTrainer | undefined {

        return this.trainers.get(id);

    }

    /**
     * Returns all trainers.
     */
    list(): readonly MLTrainer[] {

        return [...this.trainers.values()];

    }

}


