import type { NodeDefinition } from "../types";

import { SequentialModel } from "../ml/core/sequentialModel";
import { LinearLayer } from "../ml/layers/LinearLayer";

export const modelNode: NodeDefinition = {

    id: "ml_model",

    name: "Model",

    category: "ML",

    inputs: [],

    outputs: [
        {
            id: "model",
            type: "model"
        }
    ],

    parameters: [

        {
            id: "inputFeatures",
            type: "number",
            label: "Input Features",
            default: 1
        },

        {
            id: "outputFeatures",
            type: "number",
            label: "Output Features",
            default: 1
        }

    ],

    async execute(inputs, context) {

        const inputFeatures =
            Number(
                context.parameters?.inputFeatures ?? 1
            );

        const outputFeatures =
            Number(
                context.parameters?.outputFeatures ?? 1
            );

        const model =
            new SequentialModel(

                "linear_regression",

                "Linear Regression",

                [

                    new LinearLayer(

                        "linear1",

                        inputFeatures,

                        outputFeatures

                    )

                ]

            );

        return {

            model

        };

    }

};


