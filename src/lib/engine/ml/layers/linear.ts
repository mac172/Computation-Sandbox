import type { Layer } from "../contract";
import { BasicParameter } from "../core/basicParameter";
import type { Tensor } from "$lib/engine/tensorOps";
import { matMul,add } from "$lib/engine/tensorOps";

/**
 * LinearLayer
 * ============================================================================
 *
 * Computes
 *
 *      y = Wx + b
 *
 * Responsibilities
 * ----------------
 * ✓ Matrix multiplication
 * ✓ Bias addition
 *
 * Non-responsibilities
 * --------------------
 * ✗ Training
 * ✗ Gradient computation
 * ✗ Optimization
 * ============================================================================
 */
export class LinearLayer implements Layer {

    readonly id = crypto.randomUUID();

    readonly name = "Linear";

    readonly weight: BasicParameter;

    readonly bias: BasicParameter;

    constructor(

        weight: Tensor,

        bias: Tensor

    ) {

        this.weight = new BasicParameter(

            `${this.id}-weight`,

            "Weight",

            weight

        );

        this.bias = new BasicParameter(

            `${this.id}-bias`,

            "Bias",

            bias

        );

    }

    forward(input: Tensor): Tensor {

        const output = matMul(input, this.weight.value);

        return add(output, this.bias.value);

    }

    parameters() {

        return [

            this.weight,

            this.bias

        ];

    }

}


