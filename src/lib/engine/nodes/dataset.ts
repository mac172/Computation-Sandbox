import type { NodeDefinition } from '../types';

export const datasetNode: NodeDefinition = {
  id: 'dataset',
  name: 'Dataset',
  category: 'Data',
  inputs: [],
  outputs: [{ id: 'data', type: 'table' }],
  parameters: [
    { id: 'tableId', type: 'string', label: 'Table ID', default: '' },
    { id: 'file', type: 'file', label: 'CSV File', default: null }
  ],
  async execute(_inputs, context) {
    const tableId = context.parameters?.tableId as string;
    if (!tableId) throw new Error('tableId parameter missing');

    const nodeId = context.nodeId;
    const fileBuffer = context.nodeFiles?.[nodeId!];
    if (!fileBuffer) throw new Error('No CSV file uploaded for this node');

    // Register the file buffer with DuckDB and create table
    const db = context.duckdb!.db;
    const conn = context.duckdb!.conn;

    await db.registerFileBuffer(`${tableId}.csv`, fileBuffer);
    await conn.query(
      `CREATE OR REPLACE TABLE "${tableId}" AS SELECT * FROM read_csv('${tableId}.csv', auto_detect=true, header=true)`
    );

    return { data: { type: 'table', tableId } };
  }
};
