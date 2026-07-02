import type { Layer, Model } from "../contract"; 

/**
 * SequentialModel
 * ============================================================================
 *
 * A model composed of an ordered list of layers.
 *
 * Layers execute in the same order they appear.
 * ============================================================================
 */
export class SequentialModel implements Model {

    constructor(

        public readonly id: string,

        public readonly name: string,

        public readonly layers: readonly Layer[]

    ) {}

}


