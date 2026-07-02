/**
 * ============================================================================
 * Machine Learning Engine Types
 * ============================================================================
 *
 * Shared types used throughout the ML engine.
 *
 * Responsibilities
 * ----------------
 * ✓ Define common ML data structures
 * ✓ Define training options
 * ✓ Define prediction results
 *
 * Non-responsibilities
 * --------------------
 * ✗ Train models
 * ✗ Predict values
 * ✗ Store models
 *
 * ============================================================================
 */

/**
 * A feature matrix.
 *
 * Each row represents one sample.
 * Each column represents one feature.
 */
export type FeatureMatrix = readonly (readonly number[])[];

/**
 * Target values corresponding to each sample.
 */
export type LabelVector = readonly number[];

/**
 * A single feature vector.
 */
export type FeatureVector = readonly number[];

/**
 * Training configuration.
 */
export interface TrainOptions {

    /**
     * Algorithm-specific parameters.
     */
    readonly parameters?: Record<string, unknown>;

}

/**
 * Result returned after prediction.
 */
export interface PredictionResult {

    /**
     * Predicted values.
     */
    readonly predictions: readonly number[];

}


