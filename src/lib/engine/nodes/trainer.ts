import type { NodeDefinition } from "../types";

import { BasicTrainer } from "../ml/core/basicTrainer";
import { SGD } from "../ml/optimizer/SGD";
import { MSELoss } from "../ml/loss/MSELoss";

export const trainerNode: NodeDefinition = {

    id: "ml_trainer",

    name: "Trainer",

    category: "ML",

    inputs: [
        {
            id: "dataset",
            type: "dataset"
        },

        {
            id: "model",
            type: "model"
        }
    ],

    outputs: [
        {
            id: "model",
            type: "model"
        }
    ],

    parameters: [

        {
            id: "epochs",
            type: "number",
            label: "Epochs",
            default: 100
        },

        {
            id: "learningRate",
            type: "number",
            label: "Learning Rate",
            default: 0.01
        }

    ],

    async execute(inputs, context) {

        const dataset = inputs.dataset as any;

        const model = inputs.model as any;

        const trainer =
            new BasicTrainer(
                new SGD(
                  "SGD",
                    Number(
                        context.parameters?.learningRate ?? 0.01
                    )
                ),
                new MSELoss()
            );

        trainer.train(

            model,

            dataset,

            {
                parameters: {
                    epochs:
                        Number(
                            context.parameters?.epochs ?? 100
                        )
                }

            }

        );

        return {
            model
        };

    }

};


