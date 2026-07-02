// src/lib/engine/tensorOps.ts

export interface Tensor {
  data: Float64Array;   // flat values, row-major
  shape: number[];
}

/** Create a tensor from a flat array and shape */
export function createTensor(data: number[] | Float64Array, shape: number[]): Tensor {
  const length = shape.reduce((a, b) => a * b, 1);
  if (data.length !== length) {
    throw new Error(`Shape ${shape} requires ${length} elements, got ${data.length}`);
  }
  return {
    data: data instanceof Float64Array ? data : new Float64Array(data),
    shape: [...shape]
  };
}

/** Element-wise addition */
export function add(a: Tensor, b: Tensor): Tensor {
  if (a.shape.join(',') !== b.shape.join(',')) {
    throw new Error(`Shape mismatch: ${a.shape} vs ${b.shape}`);
  }
  const result = new Float64Array(a.data.length);
  for (let i = 0; i < result.length; i++) {
    result[i] = a.data[i] + b.data[i];
  }
  return { data: result, shape: [...a.shape] };
}

/** Element-wise multiplication */
export function multiply(a: Tensor, b: Tensor): Tensor {
  if (a.shape.join(',') !== b.shape.join(',')) {
    throw new Error(`Shape mismatch: ${a.shape} vs ${b.shape}`);
  }
  const result = new Float64Array(a.data.length);
  for (let i = 0; i < result.length; i++) {
    result[i] = a.data[i] * b.data[i];
  }
  return { data: result, shape: [...a.shape] };
}

/** Matrix multiplication (2D) */
export function matMul(a: Tensor, b: Tensor): Tensor {
  if (a.shape.length !== 2 || b.shape.length !== 2) {
    throw new Error('matMul requires 2D tensors');
  }
  const [aRows, aCols] = a.shape;
  const [bRows, bCols] = b.shape;
  if (aCols !== bRows) {
    throw new Error(`matMul shape mismatch: ${a.shape} and ${b.shape}`);
  }
  const result = new Float64Array(aRows * bCols);
  for (let i = 0; i < aRows; i++) {
    for (let j = 0; j < bCols; j++) {
      let sum = 0;
      for (let k = 0; k < aCols; k++) {
        sum += a.data[i * aCols + k] * b.data[k * bCols + j];
      }
      result[i * bCols + j] = sum;
    }
  }
  return { data: result, shape: [aRows, bCols] };
}

/** Reshape a tensor (total elements must match) */
export function reshape(tensor: Tensor, newShape: number[]): Tensor {
  const total = newShape.reduce((a, b) => a * b, 1);
  if (total !== tensor.data.length) {
    throw new Error(`Cannot reshape ${tensor.shape} to ${newShape}: total elements mismatch`);
  }
  return { data: tensor.data, shape: [...newShape] };
}

/** Convert tensor to a readable string (first few values + shape) */
export function tensorToString(tensor: Tensor, maxElements = 12): string {
  const preview = Array.from(tensor.data.slice(0, maxElements))
    .map(v => v.toFixed(4))
    .join(', ');
  const suffix = tensor.data.length > maxElements ? '…' : '';
  return `Tensor shape: [${tensor.shape}]  [${preview}${suffix}]`;
}

/**
 * Returns the transpose of a 2D tensor.
 */
export function transpose(tensor: Tensor): Tensor {

    if (tensor.shape.length !== 2) {
        throw new Error("transpose requires a 2D tensor");
    }

    const [rows, cols] = tensor.shape;

    const result = new Float64Array(rows * cols);

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            result[c * rows + r] =
                tensor.data[r * cols + c];
        }
    }

    return {

        data: result,

        shape: [cols, rows]

    };

}


/**
 * Creates a deep copy of a tensor.
 */
export function clone(tensor: Tensor): Tensor {

    return {

        data: new Float64Array(tensor.data),

        shape: [...tensor.shape]

    };

}

/**
 * Creates a tensor filled with zeros.
 */
export function zeros(shape: number[]): Tensor {

    const size = shape.reduce((a, b) => a * b, 1);

    return {

        data: new Float64Array(size),

        shape: [...shape]

    };

}


/**
 * Creates a tensor with random values.
 */
export function random(shape: number[]): Tensor {

    const size = shape.reduce((a, b) => a * b, 1);

    const data = new Float64Array(size);

    for (let i = 0; i < size; i++) {

        data[i] = Math.random() * 2 - 1;

    }

    return {

        data,

        shape: [...shape]

    };

}


/**
 * Applies a function to every tensor element.
 */
export function map(

    tensor: Tensor,

    fn: (value: number) => number

): Tensor {

    const result = new Float64Array(tensor.data.length);

    for (let i = 0; i < result.length; i++) {

        result[i] = fn(tensor.data[i]);

    }

    return {

        data: result,

        shape: [...tensor.shape]

    };

}


export function relu(tensor: Tensor): Tensor {

    return map(

        tensor,

        x => Math.max(0, x)

    );

}

/**
 * Adds a bias vector to every row of a matrix.
 *
 * Matrix shape:
 *
 * [batch, features]
 *
 * Bias shape:
 *
 * [features]
 */
export function addBias(

    matrix: Tensor,

    bias: Tensor

): Tensor {

    if (
        matrix.shape.length !== 2 ||
        bias.shape.length !== 1
    ) {
        throw new Error(
            "addBias requires [rows, cols] and [cols]"
        );
    }

    const [rows, cols] = matrix.shape;

    if (bias.shape[0] !== cols) {
        throw new Error(
            "Bias size must equal number of columns."
        );
    }

    const result = new Float64Array(matrix.data.length);

    for (let r = 0; r < rows; r++) {

        for (let c = 0; c < cols; c++) {

            const index = r * cols + c;

            result[index] =
                matrix.data[index] +
                bias.data[c];

        }

    }

    return {

        data: result,

        shape: [...matrix.shape]

    };

}

export function sigmoid(tensor: Tensor): Tensor {

    return map(
        tensor,
        x => 1 / (1 + Math.exp(-x))
    );

}

export function tanh(tensor: Tensor): Tensor {

    return map(
        tensor,
        Math.tanh
    );

}




