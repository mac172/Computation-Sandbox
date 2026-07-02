import type { Layer } from "./layer";

/**
 * Model
 * ============================================================================
 *
 * Represents a complete machine learning model.
 *
 * A model is simply an ordered collection of layers.
 * ============================================================================
 */

export interface Model {

    /**
     * Unique model identifier.
     */
    readonly id: string;

    /**
     * Display name.
     */
    readonly name: string;

    /**
     * Ordered execution pipeline.
     */
    readonly layers: readonly Layer[];

}

