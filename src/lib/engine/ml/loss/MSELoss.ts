import type { Tensor } from "$lib/engine/tensorOps";
import { map } from "$lib/engine/tensorOps";

export class MSELoss {

    loss(
        prediction: Tensor,
        target: Tensor
    ): number {

        if (prediction.data.length !== target.data.length) {
            throw new Error("Prediction and target size mismatch.");
        }

        let sum = 0;

        for (let i = 0; i < prediction.data.length; i++) {

            const error =
                prediction.data[i] -
                target.data[i];

            sum += error * error;

        }

        return sum / prediction.data.length;

    }

}


