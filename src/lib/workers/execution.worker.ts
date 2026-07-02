import { createRegistry } from '$lib/engine/nodeRegistry';
import type { ExecutionStep, ExecutionContext } from '$lib/engine/types';
import * as duckdb from '@duckdb/duckdb-wasm';
import DuckDBWorker from '@duckdb/duckdb-wasm/dist/duckdb-browser-eh.worker.js?worker';
import duckdbWasmUrl from '@duckdb/duckdb-wasm/dist/duckdb-eh.wasm?url';

let db: duckdb.AsyncDuckDB | null = null;
let conn: duckdb.AsyncDuckDBConnection | null = null;

async function initDB() {
  if (db) return db;
  const worker = new DuckDBWorker();
  const logger = new duckdb.ConsoleLogger();
  db = new duckdb.AsyncDuckDB(logger, worker);
  await db.instantiate(duckdbWasmUrl);
  await db.open({
    path: '/sandbox.duckdb',
    accessMode: duckdb.DuckDBAccessMode.READ_WRITE
  });
  conn = await db.connect();
  return db;
}

const registry = createRegistry();
const executors = new Map(Array.from(registry.entries()).map(([id, def]) => [id, def.execute]));

async function runPlan(plan: { orderedSteps: ExecutionStep[] }, context: ExecutionContext) {
  const outputs: Record<string, Record<string, unknown>> = {};
  for (const step of plan.orderedSteps) {

    console.log("Executing:", step.nodeId, step.definitionId);

    const execute = executors.get(step.definitionId);
    if (!execute) throw new Error(`No executor for ${step.definitionId}`);
    self.postMessage({ type: 'NodeStarted', nodeId: step.nodeId });
    try {
      const inputs: Record<string, unknown> = {};
      for (const [portId, binding] of Object.entries(step.inputBindings)) {
        const sourceOutputs = outputs[binding.nodeId];
        inputs[portId] = sourceOutputs?.[binding.handle] ?? undefined;
      }
      const nodeContext: ExecutionContext = {
        ...context,
        parameters: step.parameterValues,
        nodeId: step.nodeId
      };
      const result = await execute(inputs, nodeContext);
      outputs[step.nodeId] = result;
      self.postMessage({ type: 'NodeFinished', nodeId: step.nodeId });
    } catch (error) {
      self.postMessage({
        type: 'NodeError',
        nodeId: step.nodeId,
        message: (error as Error).message
      });
      throw error;
    }
  }
  self.postMessage({ type: 'ExecutionCompleted', outputs });
}

self.onmessage = async (e: MessageEvent) => {
  const { plan, files, type, tableId } = e.data;

  // ----------------------------------------------------------
  // NEW: Handle preview requests from the console
  // ----------------------------------------------------------
  if (type === 'PreviewTable') {
    if (!conn) {
      self.postMessage({ type: 'PreviewTableError', message: 'Database not initialised. Run a graph first.' });
      return;
    }
    try {
      const result = await conn.query(`SELECT * FROM "${tableId}" LIMIT 10`);
      const schema = result.schema;
      const headers = schema.fields.map(f => f.name);
      const rows = result.toArray().map(row => headers.map(h => String(row[h] ?? '')));
      self.postMessage({ type: 'PreviewTableResult', tableId, headers, rows });
    } catch (err) {
      self.postMessage({ type: 'PreviewTableError', message: (err as Error).message });
    }
    return;
  }

  // ----------------------------------------------------------
  // Existing graph execution flow
  // ----------------------------------------------------------
  try {
    await initDB();
    const context: ExecutionContext = {
      duckdb: { db: db!, conn: conn! },
      modelStore: new Map(),
      nodeFiles: files
    };

    console.log("Worker received plan:");
    console.log(structuredClone(plan));

    await runPlan(plan, context);
  } catch (error) {
    self.postMessage({
      type: 'ExecutionError',
      message: (error as Error).message
    });
  }
};



// import { createRegistry } from '$lib/engine/nodeRegistry';
// import type { ExecutionStep, ExecutionContext } from '$lib/engine/types';
// import * as duckdb from '@duckdb/duckdb-wasm';

// // Vite worker import – gives us the Worker constructor
// import DuckDBWorker from '@duckdb/duckdb-wasm/dist/duckdb-browser-eh.worker.js?worker';
// // Vite URL import – gives us the string URL to the WASM file
// import duckdbWasmUrl from '@duckdb/duckdb-wasm/dist/duckdb-eh.wasm?url';
// let db: duckdb.AsyncDuckDB | null = null;
// let conn: duckdb.AsyncDuckDBConnection | null = null;

// async function initDB() {
// 	if (db) return db;

// 	// Create the DuckDB web worker from the local bundle
// 	const worker = new DuckDBWorker();
// 	const logger = new duckdb.ConsoleLogger();

// 	db = new duckdb.AsyncDuckDB(logger, worker);
// 	// Pass the URL string to instantiate
// 	await db.instantiate(duckdbWasmUrl);
// 	await db.open({
// 		path: '/sandbox.duckdb',
// 		accessMode: duckdb.DuckDBAccessMode.READ_WRITE
// 	});
// 	conn = await db.connect();
// 	return db;
// }

// // Execution helpers
// async function importCSV(nodeId: string, tableId: string, csvBuffer: Uint8Array) {
// 	await db!.registerFileBuffer(`${tableId}.csv`, csvBuffer);
// 	await conn!.query(
// 		`CREATE OR REPLACE TABLE "${tableId}" AS SELECT * FROM read_csv('${tableId}.csv', auto_detect=true, header=true)`
// 	);
// }

// async function splitTable(
// 	srcTable: string,
// 	trainTable: string,
// 	testTable: string,
// 	testSize: number,
// 	seed: number
// ) {
// 	// Use a deterministic split via ROW_NUMBER and hash
// 	await conn!.query(`
//     CREATE OR REPLACE TABLE "${trainTable}" AS
//     WITH numbered AS (
//       SELECT *, row_number() OVER (ORDER BY hash(rowid + ${seed})) as rn
//       FROM "${srcTable}"
//     )
//     SELECT * EXCLUDE(rn) FROM numbered
//     WHERE rn <= (SELECT CAST(COUNT(*) * (1 - ${testSize}) AS INTEGER) FROM "${srcTable}")
//   `);
// 	await conn!.query(`
//     CREATE OR REPLACE TABLE "${testTable}" AS
//     WITH numbered AS (
//       SELECT *, row_number() OVER (ORDER BY hash(rowid + ${seed})) as rn
//       FROM "${srcTable}"
//     )
//     SELECT * EXCLUDE(rn) FROM numbered
//     WHERE rn > (SELECT CAST(COUNT(*) * (1 - ${testSize}) AS INTEGER) FROM "${srcTable}")
//   `);
// }

// // The registry and executors
// const registry = createRegistry();
// const executors = new Map(Array.from(registry.entries()).map(([id, def]) => [id, def.execute]));

// async function runPlan(plan: { orderedSteps: ExecutionStep[] }, context: ExecutionContext) {
// 	const outputs: Record<string, Record<string, unknown>> = {};

// 	for (const step of plan.orderedSteps) {
// 		const execute = executors.get(step.definitionId);
// 		if (!execute) throw new Error(`No executor for ${step.definitionId}`);

// 		self.postMessage({ type: 'NodeStarted', nodeId: step.nodeId });

// 		try {
// 			const inputs: Record<string, unknown> = {};
// 			for (const [portId, binding] of Object.entries(step.inputBindings)) {
// 				const sourceOutputs = outputs[binding.nodeId];
// 				inputs[portId] = sourceOutputs?.[binding.handle] ?? undefined;
// 			}

// 			const nodeContext: ExecutionContext = {
// 				...context,
// 				parameters: step.parameterValues
// 			};

// 			const result = await execute(inputs, nodeContext);
// 			outputs[step.nodeId] = result;
// 			self.postMessage({ type: 'NodeFinished', nodeId: step.nodeId });
// 		} catch (error) {
// 			self.postMessage({
// 				type: 'NodeError',
// 				nodeId: step.nodeId,
// 				message: (error as Error).message
// 			});
// 			throw error;
// 		}
// 	}

// 	self.postMessage({ type: 'ExecutionCompleted', outputs });
// }

// self.onmessage = async (e: MessageEvent) => {
// 	const { plan, files } = e.data; // files: Record<string, Uint8Array> (nodeId -> CSV buffer)
// 	try {
// 		await initDB();
// 		// Pre-process Dataset nodes: import files into DuckDB
// 		for (const step of plan.orderedSteps) {
// 			if (step.definitionId === 'dataset' && files[step.nodeId]) {
// 				const tableId = step.parameterValues['tableId'] as string;
// 				await importCSV(step.nodeId, tableId, files[step.nodeId]);
// 			}
// 		}

// 		// Run the graph (context with duckdb connection for nodes that need it)
// 		const context: ExecutionContext = {
// 			duckdb: { db: db!, conn: conn! },
// 			tableStore: undefined, // no longer needed
// 			modelStore: new Map()
// 		};
// 		await runPlan(plan, context);
// 	} catch (error) {
// 		self.postMessage({
// 			type: 'ExecutionError',
// 			message: (error as Error).message
// 		});
// 	}
// };
