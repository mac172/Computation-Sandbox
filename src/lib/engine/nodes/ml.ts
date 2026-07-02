import type { NodeDefinition } from '../types';

// --- Helpers (unchanged) ---

function pseudoRandom(seed: number): () => number {
	return () => {
		seed |= 0;
		seed = (seed + 0x6d2b79f5) | 0;
		let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function seededShuffle<T>(arr: T[], seed: number): T[] {
	const result = [...arr];
	const rand = pseudoRandom(seed);
	for (let i = result.length - 1; i > 0; i--) {
		const j = Math.floor(rand() * (i + 1));
		[result[i], result[j]] = [result[j], result[i]];
	}
	return result;
}

function transpose(m: number[][]): number[][] {
	return m[0].map((_, col) => m.map((row) => row[col]));
}

function matrixMultiply(a: number[][], b: number[][]): number[][] {
	const bT = transpose(b);
	return a.map((row) => bT.map((col) => col.reduce((sum, val, j) => sum + row[j] * val, 0)));
}

function matrixInverse2x2(m: number[][]): number[][] {
	const [[a, b], [c, d]] = m;
	const det = a * d - b * c;
	if (Math.abs(det) < 1e-10) throw new Error('Matrix is singular');
	return [
		[d / det, -b / det],
		[-c / det, a / det]
	];
}

function solveOLS(X: number[][], y: number[]): number[] {
	const XT = transpose(X);
	const XTX = matrixMultiply(XT, X);
	const XTy = matrixMultiply(
		XT,
		y.map((v) => [v])
	);
	if (XTX.length === 2) {
		const inv = matrixInverse2x2(XTX);
		return matrixMultiply(inv, XTy).map((row) => row[0]);
	}
	return solveGeneral(XTX, XTy).map((row) => row[0]);
}

function solveGeneral(A: number[][], B: number[][]): number[][] {
	const n = A.length;
	const augmented = A.map((row, i) => [...row, ...B[i]]);
	for (let col = 0; col < n; col++) {
		let maxEl = Math.abs(augmented[col][col]);
		let maxRow = col;
		for (let row = col + 1; row < n; row++) {
			if (Math.abs(augmented[row][col]) > maxEl) {
				maxEl = Math.abs(augmented[row][col]);
				maxRow = row;
			}
		}
		[augmented[col], augmented[maxRow]] = [augmented[maxRow], augmented[col]];
		if (Math.abs(augmented[col][col]) < 1e-10) throw new Error('Matrix singular');
		const pivot = augmented[col][col];
		for (let j = col; j < augmented[0].length; j++) {
			augmented[col][j] /= pivot;
		}
		for (let row = 0; row < n; row++) {
			if (row === col) continue;
			const factor = augmented[row][col];
			for (let j = col; j < augmented[0].length; j++) {
				augmented[row][j] -= factor * augmented[col][j];
			}
		}
	}
	return augmented.map((row) => row.slice(n));
}

// --- Node Definitions ---

export const trainTestSplitNode: NodeDefinition = {
	id: 'train_test_split',
	name: 'Train/Test Split',
	category: 'Data',
	inputs: [{ id: 'data', type: 'table' }],
	outputs: [
		{ id: 'train', type: 'table' },
		{ id: 'test', type: 'table' }
	],
	parameters: [
		{ id: 'test_size', type: 'number', label: 'Test Size', default: 0.2 },
		{ id: 'random_seed', type: 'number', label: 'Random Seed', default: 42 },
		{ id: 'train_table', type: 'string', label: 'Train Table ID', default: '' },
		{ id: 'test_table', type: 'string', label: 'Test Table ID', default: '' }
	],
	async execute(inputs, context) {
		const inRef = inputs.data as { type: string; tableId: string };
		const testSize = (context.parameters?.test_size as number) ?? 0.2;
		const seed = (context.parameters?.random_seed as number) ?? 42;
		const trainId = context.parameters?.train_table as string;
		const testId = context.parameters?.test_table as string;
		if (!trainId || !testId) throw new Error('Train/Test table IDs required');
		const { conn } = context.duckdb!;

		// Deterministic split using DuckDB SQL
		await conn.query(`
      CREATE OR REPLACE TABLE "${trainId}" AS
      WITH numbered AS (
        SELECT *, row_number() OVER (ORDER BY hash(rowid + ${seed})) as rn
        FROM "${inRef.tableId}"
      )
      SELECT * EXCLUDE(rn) FROM numbered
      WHERE rn <= (SELECT CAST(COUNT(*) * (1 - ${testSize}) AS INTEGER) FROM "${inRef.tableId}")
    `);
		await conn.query(`
      CREATE OR REPLACE TABLE "${testId}" AS
      WITH numbered AS (
        SELECT *, row_number() OVER (ORDER BY hash(rowid + ${seed})) as rn
        FROM "${inRef.tableId}"
      )
      SELECT * EXCLUDE(rn) FROM numbered
      WHERE rn > (SELECT CAST(COUNT(*) * (1 - ${testSize}) AS INTEGER) FROM "${inRef.tableId}")
    `);

		return {
			train: { type: 'table', tableId: trainId },
			test: { type: 'table', tableId: testId }
		};
	}
};

export const linearRegressionNode: NodeDefinition = {
	id: 'linear_regression',
	name: 'Linear Regression',
	category: 'ML',
	inputs: [{ id: 'train', type: 'table' }],
	outputs: [{ id: 'model', type: 'model' }],
	parameters: [
		{ id: 'target_column', type: 'string', label: 'Target Column', default: '' },
		{ id: 'feature_columns', type: 'json', label: 'Feature Columns (JSON array)', default: [] }
	],
	async execute(inputs, context) {
		const trainRef = inputs.train as { type: string; tableId: string };
		const targetCol = context.parameters?.target_column as string;
		let featureCols: string[] = [];

		// Parse feature_columns parameter (could be JSON string or array)
		const rawFeatureCols = context.parameters?.feature_columns;
		if (typeof rawFeatureCols === 'string') {
			try {
				featureCols = JSON.parse(rawFeatureCols);
			} catch {
				featureCols = [];
			}
		} else if (Array.isArray(rawFeatureCols)) {
			featureCols = rawFeatureCols;
		}

		const { conn } = context.duckdb!;

		// If not provided, auto-detect all numeric columns except target
		if (featureCols.length === 0) {
			const schema = await conn.query(`DESCRIBE "${trainRef.tableId}"`);
			const allCols = schema.toArray().map((row) => row.column_name);
			featureCols = allCols.filter((c) => c !== targetCol);
		}

		// Fetch training data
		const result = await conn.query(`SELECT * FROM "${trainRef.tableId}"`);
		const rows = result.toArray();
		const X: number[][] = [];
		const y: number[] = [];

		for (const row of rows) {
			X.push(
				featureCols.map((c) => {
					const val = row[c];
					return typeof val === 'bigint' ? Number(val) : (val as number);
				})
			);
			const targetVal = row[targetCol];
			y.push(typeof targetVal === 'bigint' ? Number(targetVal) : (targetVal as number));
		}

		// OLS
		const X_with_ones = X.map((r) => [1, ...r]);
		const beta = solveOLS(X_with_ones, y);
		const modelId = `model_${Math.random().toString(36).slice(2, 10)}`;
		const model = {
			algorithm: 'linear_regression',
			coefficients: beta.slice(1),
			intercept: beta[0],
			featureColumns: featureCols
		};
		context.modelStore?.set(modelId, model);
		return { model: { type: 'model', modelId } };
	}
};

export const evaluateNode: NodeDefinition = {
	id: 'evaluate',
	name: 'Evaluate',
	category: 'ML',
	inputs: [
		{ id: 'model', type: 'model' },
		{ id: 'test', type: 'table' }
	],
	outputs: [{ id: 'metrics', type: 'metrics' }],
	parameters: [{ id: 'target_column', type: 'string', label: 'Target Column', default: '' }],
	async execute(inputs, context) {
		const modelRef = inputs.model as { type: string; modelId: string };
		const testRef = inputs.test as { type: string; tableId: string };
		const model = context.modelStore?.get(modelRef.modelId) as any;
		const targetCol = context.parameters?.target_column as string;
		const { conn } = context.duckdb!;

		const result = await conn.query(`SELECT * FROM "${testRef.tableId}"`);
		const rows = result.toArray();
		const actuals: number[] = [];
		const predictions: number[] = [];

		for (const row of rows) {
			const x = model.featureColumns.map((c: string) => {
				const val = row[c];
				return typeof val === 'bigint' ? Number(val) : (val as number);
			});
			const pred =
				model.intercept +
				x.reduce((sum: number, xi: number, i: number) => sum + xi * model.coefficients[i], 0);

			const targetVal = row[targetCol];
			actuals.push(typeof targetVal === 'bigint' ? Number(targetVal) : (targetVal as number));
			predictions.push(pred);
		}

		const n = actuals.length;
		if (n === 0) return { metrics: {} };
		const rmse = Math.sqrt(actuals.reduce((s, a, i) => s + (a - predictions[i]) ** 2, 0) / n);
		const mae = actuals.reduce((s, a, i) => s + Math.abs(a - predictions[i]), 0) / n;
		const meanActual = actuals.reduce((s, a) => s + a, 0) / n;
		const ssRes = actuals.reduce((s, a, i) => s + (a - predictions[i]) ** 2, 0);
		const ssTot = actuals.reduce((s, a) => s + (a - meanActual) ** 2, 0);
		const r2 = ssTot !== 0 ? 1 - ssRes / ssTot : 0;
		return { metrics: { rmse, mae, r2 } };
	}
};

// Array for registry
export const mlNodes: NodeDefinition[] = [
	trainTestSplitNode,
	linearRegressionNode,
	evaluateNode
];
