import type { NodeDefinition } from '../types';

export const syntheticDataNode: NodeDefinition = {
  id: 'synthetic_data',
  name: 'Synthetic Data',
  category: 'Data',
  inputs: [],
  outputs: [{ id: 'data', type: 'table' }],
  parameters: [
    { id: 'tableId', type: 'string', label: 'Table ID', default: '' },
    { id: 'num_samples', type: 'number', label: 'Number of Samples', default: 100 },
    {
      id: 'feature_names',
      type: 'json',
      label: 'Feature Names (JSON array)',
      default: ['x']
    },
    {
      id: 'coefficients',
      type: 'json',
      label: 'Coefficients [intercept, f1, f2…]',
      default: [0, 1]
    },
    { id: 'noise_std', type: 'number', label: 'Noise Std Dev', default: 0.1 }
  ],
  async execute(_inputs, context) {
    const tableId = context.parameters?.tableId as string;
    if (!tableId) throw new Error('tableId parameter missing');

    const numSamples = (context.parameters?.num_samples as number) ?? 100;
    const noiseStd = (context.parameters?.noise_std as number) ?? 0.1;

    // Parse feature names
    let featureNames: string[] = ['x'];
    const rawFeatures = context.parameters?.feature_names;
    if (typeof rawFeatures === 'string') {
      try { featureNames = JSON.parse(rawFeatures); } catch { featureNames = ['x']; }
    } else if (Array.isArray(rawFeatures)) {
      featureNames = rawFeatures;
    }

    // Parse coefficients
    let coeffs: number[] = [0, 1];
    const rawCoeffs = context.parameters?.coefficients;
    if (typeof rawCoeffs === 'string') {
      try { coeffs = JSON.parse(rawCoeffs); } catch { coeffs = [0, 1]; }
    } else if (Array.isArray(rawCoeffs)) {
      coeffs = rawCoeffs;
    }

    const intercept = coeffs[0] ?? 0;
    const featureCoeffs = coeffs.slice(1);

    if (featureCoeffs.length !== featureNames.length) {
      throw new Error(
        `Coefficients length mismatch: expected ${featureNames.length + 1} (intercept + ${featureNames.length} features), got ${coeffs.length}`
      );
    }

    const { conn } = context.duckdb!;

    // Generate data in JS
    const rows: number[][] = [];
    for (let i = 0; i < numSamples; i++) {
      const featureVals: number[] = [];
      let target = intercept;
      for (let j = 0; j < featureNames.length; j++) {
        // Uniform(-10, 10) feature values
        const val = (Math.random() - 0.5) * 20;
        featureVals.push(val);
        target += featureCoeffs[j] * val;
      }
      // Add Gaussian noise (Box‑Muller)
      target += gaussianRandom() * noiseStd;
      rows.push([...featureVals, target]);
    }

    // Build SQL: CREATE TABLE + INSERT
    const columnDefs = [
      ...featureNames.map((name) => `"${name}" DOUBLE`),
      '"target" DOUBLE'
    ].join(', ');
    await conn.query(`CREATE OR REPLACE TABLE "${tableId}" (${columnDefs})`);

    // Batch insert (safe for moderate numSamples)
    const valueStrings = rows
      .map((row) => `(${row.map((v) => v.toString()).join(',')})`)
      .join(',\n');
    await conn.query(`INSERT INTO "${tableId}" VALUES ${valueStrings}`);

    return { data: { type: 'table', tableId } };
  }
};

/** Generate a standard normal random number (Box‑Muller) */
function gaussianRandom(): number {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}
