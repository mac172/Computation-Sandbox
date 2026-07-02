import type { NodeDefinition } from '../types';

function generateId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

// ── Filter Rows (SQL free‑text condition) ──
// Still uses a raw SQL string; no column dropdown needed.
export const filterRowsNode: NodeDefinition = {
  id: 'filter_rows',
  name: 'Filter Rows',
  category: 'Data',
  inputs: [{ id: 'data', type: 'table' }],
  outputs: [{ id: 'filtered', type: 'table' }],
  parameters: [
    { id: 'condition', type: 'string', label: 'Condition (SQL)', default: '', editor: 'column-filter', sourcePort: 'data'  },
    { id: 'output_table', type: 'string', label: 'Output Table ID', default: '' }
  ],
  async execute(inputs, context) {
    const inRef = inputs.data as { type: string; tableId: string };
    const condition = (context.parameters?.condition as string)?.trim();
    if (!condition) throw new Error('Condition is required');
    const outTable = (context.parameters?.output_table as string) || generateId('filtered');
    const { conn } = context.duckdb!;
    await conn.query(
      `CREATE OR REPLACE TABLE "${outTable}" AS SELECT * FROM "${inRef.tableId}" WHERE ${condition}`
    );
    return { filtered: { type: 'table', tableId: outTable } };
  }
};

// ── Select Columns ──
export const selectColumnsNode: NodeDefinition = {
  id: 'select_columns',
  name: 'Select Columns',
  category: 'Data',
  inputs: [{ id: 'data', type: 'table' }],
  outputs: [{ id: 'selected', type: 'table' }],
  parameters: [
    { id: 'columns', type: 'json', label: 'Columns (JSON array)', default: [] },
    { id: 'output_table', type: 'string', label: 'Output Table ID', default: '' }
  ],
  async execute(inputs, context) {
    const inRef = inputs.data as { type: string; tableId: string };
    let columns: string[] = [];
    const raw = context.parameters?.columns;
    if (typeof raw === 'string') {
      try { columns = JSON.parse(raw); } catch { columns = []; }
    } else if (Array.isArray(raw)) {
      columns = raw;
    }
    if (columns.length === 0) throw new Error('At least one column required');
    const outTable = (context.parameters?.output_table as string) || generateId('selected');
    const { conn } = context.duckdb!;
    const colList = columns.map(c => `"${c}"`).join(', ');
    await conn.query(
      `CREATE OR REPLACE TABLE "${outTable}" AS SELECT ${colList} FROM "${inRef.tableId}"`
    );
    return { selected: { type: 'table', tableId: outTable } };
  }
};

// ── Formula Column ──
export const formulaColumnNode: NodeDefinition = {
  id: 'formula_column',
  name: 'Formula Column',
  category: 'Data',
  inputs: [{ id: 'data', type: 'table' }],
  outputs: [{ id: 'enriched', type: 'table' }],
  parameters: [
    { id: 'new_column', type: 'string', label: 'New Column Name', default: '' },
    { id: 'expression', type: 'string', label: 'SQL Expression', default: '' },
    { id: 'output_table', type: 'string', label: 'Output Table ID', default: '' }
  ],
  async execute(inputs, context) {
    const inRef = inputs.data as { type: string; tableId: string };
    const newCol = context.parameters?.new_column as string;
    const expr = context.parameters?.expression as string;
    if (!newCol || !expr) throw new Error('New column name and expression required');
    const outTable = (context.parameters?.output_table as string) || generateId('enriched');
    const { conn } = context.duckdb!;
    await conn.query(
      `CREATE OR REPLACE TABLE "${outTable}" AS SELECT *, (${expr}) AS "${newCol}" FROM "${inRef.tableId}"`
    );
    return { enriched: { type: 'table', tableId: outTable } };
  }
};

// ── Sort Rows (column selector) ──
export const sortRowsNode: NodeDefinition = {
  id: 'sort_rows',
  name: 'Sort Rows',
  category: 'Data',
  inputs: [{ id: 'data', type: 'table' }],
  outputs: [{ id: 'sorted', type: 'table' }],
  parameters: [
    { id: 'column', type: 'column', label: 'Column', default: '' },        // ← changed to 'column'
    { id: 'direction', type: 'select', label: 'Direction', default: 'ASC' },
    { id: 'output_table', type: 'string', label: 'Output Table ID', default: '' }
  ],
  async execute(inputs, context) {
    const inRef = inputs.data as { type: string; tableId: string };
    const column = context.parameters?.column as string;
    const direction = (context.parameters?.direction as string) === 'DESC' ? 'DESC' : 'ASC';
    if (!column) throw new Error('Column required');
    const outTable = (context.parameters?.output_table as string) || generateId('sorted');
    const { conn } = context.duckdb!;
    await conn.query(
      `CREATE OR REPLACE TABLE "${outTable}" AS SELECT * FROM "${inRef.tableId}" ORDER BY "${column}" ${direction}`
    );
    return { sorted: { type: 'table', tableId: outTable } };
  }
};

// ── Join Tables ──
export const joinTablesNode: NodeDefinition = {
  id: 'join_tables',
  name: 'Join Tables',
  category: 'Data',
  inputs: [
    { id: 'left', type: 'table' },
    { id: 'right', type: 'table' }
  ],
  outputs: [{ id: 'joined', type: 'table' }],
  parameters: [
    { id: 'join_type', type: 'select', label: 'Join Type', default: 'INNER' },
    { id: 'left_key', type: 'column', label: 'Left Key', default: '', sourcePort: 'left' },
    { id: 'right_key', type: 'column', label: 'Right Key', default: '', sourcePort: 'right' },
    { id: 'output_table', type: 'string', label: 'Output Table ID', default: '' }
  ],
  async execute(inputs, context) {
    const leftRef = inputs.left as { type: string; tableId: string };
    const rightRef = inputs.right as { type: string; tableId: string };
    const joinType = ((context.parameters?.join_type as string) || 'INNER').toUpperCase();
    const leftKey = context.parameters?.left_key as string;
    const rightKey = context.parameters?.right_key as string;
    if (!leftKey || !rightKey) throw new Error('Join keys required');
    const outTable = (context.parameters?.output_table as string) || generateId('joined');
    const { conn } = context.duckdb!;
    await conn.query(
      `CREATE OR REPLACE TABLE "${outTable}" AS ` +
      `SELECT * FROM "${leftRef.tableId}" ${joinType} JOIN "${rightRef.tableId}" ` +
      `ON "${leftRef.tableId}"."${leftKey}" = "${rightRef.tableId}"."${rightKey}"`
    );
    return { joined: { type: 'table', tableId: outTable } };
  }
};

// ── Column Mean (column selector) ──
export const columnMeanNode: NodeDefinition = {
  id: 'column_mean',
  name: 'Column Mean',
  category: 'Statistics',
  inputs: [{ id: 'data', type: 'table' }],
  outputs: [{ id: 'mean', type: 'number' }],
  parameters: [
    { id: 'column', type: 'column', label: 'Column', default: '' }   // ← changed to 'column'
  ],
  async execute(inputs, context) {
    const inRef = inputs.data as { type: string; tableId: string };
    const column = context.parameters?.column as string;
    if (!column) throw new Error('Column required');
    const { conn } = context.duckdb!;
    const result = await conn.query(
      `SELECT AVG("${column}") as mean FROM "${inRef.tableId}"`
    );
    const meanVal = result.toArray()[0]?.mean;
    return { mean: typeof meanVal === 'bigint' ? Number(meanVal) : (meanVal as number) };
  }
};

export const dataNodes: NodeDefinition[] = [
  filterRowsNode,
  selectColumnsNode,
  formulaColumnNode,
  sortRowsNode,
  joinTablesNode,
  columnMeanNode
];



