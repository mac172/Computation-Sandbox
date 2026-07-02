import type { Model } from "../contract/model";
import type { Dataset } from "../contract/dataset";
import type { TrainOptions } from "../types";

import type { Optimizer } from "../contract/optimizer";
import type { MSELoss } from "../loss/MSELoss";

export class BasicTrainer {

    constructor(

        readonly optimizer: Optimizer,

        readonly loss: MSELoss

    ) {}

    train(

        model: Model,

        dataset: Dataset,

        options?: TrainOptions

    ): void {

        console.log("Training...");

        console.log(model);

        console.log(dataset);

        console.log(options);

        // Gradient descent comes later.

    }

}



