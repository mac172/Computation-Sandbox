import type { ExecutionPlan } from '$lib/engine/types';
import { writable } from 'svelte/store';

type WorkerMessage = {
  type:
  | 'NodeStarted'
  | 'NodeFinished'
  | 'NodeError'
  | 'ExecutionCompleted'
  | 'ExecutionError'
  | 'PreviewTableResult'
  | 'PreviewTableError';
  nodeId?: string;
  message?: string;
  outputs?: Record<string, Record<string, unknown>>;
  tableId?: string;
  headers?: string[];
  rows?: string[][];
};

let worker: Worker | null = null;

// Reactive store so UI components can know when the worker is ready
export const workerStore = writable<Worker | null>(null);

export function getWorker(): Worker | null {
  return worker;
}


export function runGraphInWorker(
  plan: ExecutionPlan,
  files?: Record<string, Uint8Array>,
  onProgress?: (msg: WorkerMessage) => void
): Promise<Record<string, Record<string, unknown>>> {
  if (!worker) {
    worker = new Worker(
      new URL('../workers/execution.worker.ts', import.meta.url),
      { type: 'module' }
    );
     workerStore.set(worker); // notify subscribers
  }

  return new Promise((resolve, reject) => {
    worker!.onmessage = (e: MessageEvent<WorkerMessage>) => {
      const msg = e.data;
      onProgress?.(msg);

      if (msg.type === 'ExecutionCompleted') {
        resolve(msg.outputs!);
      } else if (msg.type === 'ExecutionError') {
        reject(new Error(msg.message));
      }
    };

    worker!.onerror = (err) => reject(err);

    worker!.postMessage({ plan, files });
  });
}
