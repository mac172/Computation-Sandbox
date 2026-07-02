import type { NodeDefinition } from '../types';

export const scatterPlotNode: NodeDefinition = {
  id: 'scatter_plot',
  name: 'Scatter Plot',
  category: 'Visualization',
  inputs: [{ id: 'data', type: 'table' }],
  outputs: [{ id: 'plot', type: 'any' }],
  parameters: [
    { id: 'x_column', type: 'string', label: 'X Column', default: '' },
    { id: 'y_column', type: 'string', label: 'Y Column', default: '' }
  ],
  async execute(inputs, context) {
    const inRef = inputs.data as { type: string; tableId: string };
    const xCol = context.parameters?.x_column as string;
    const yCol = context.parameters?.y_column as string;
    if (!xCol || !yCol) throw new Error('X and Y columns required');
    const { conn } = context.duckdb!;
    const result = await conn.query(`SELECT "${xCol}", "${yCol}" FROM "${inRef.tableId}"`);
    const rows = result.toArray();
    const points = rows.map(row => ({
      x: typeof row[xCol] === 'bigint' ? Number(row[xCol]) : (row[xCol] as number),
      y: typeof row[yCol] === 'bigint' ? Number(row[yCol]) : (row[yCol] as number)
    }));
    return { plot: { type: 'scatter', data: points, xLabel: xCol, yLabel: yCol } };
  }
};

export const vizNodes: NodeDefinition[] = [scatterPlotNode];
