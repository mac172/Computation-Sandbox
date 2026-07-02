
/**
 * Dataset
 * ============================================================================
 *
 * Represents numerical data used by machine learning.
 *
 * Usually produced from DuckDB tables.
 * ============================================================================
 */

import type { Tensor } from "$lib/engine/tensorOps";

export interface Dataset {

    /**
     * Dataset identifier.
     */
    readonly id: string;

    /**
     * Feature matrix.
     */
    readonly features: Tensor;

    /**
     * Target values.
     */
    readonly labels?: Tensor;

}



