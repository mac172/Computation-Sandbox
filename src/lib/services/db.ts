import Dexie, { type EntityTable } from 'dexie';
import type { Graph } from '$lib/engine/types';

export interface ProjectRecord {
  id: string;        // same as graph.id
  name: string;
  graph: Graph;      // serialized graph object
  updatedAt: number; // timestamp
}

export class AppDatabase extends Dexie {
  projects!: EntityTable<ProjectRecord, 'id'>;

  constructor() {
    super('SandboxDB');
    this.version(1).stores({
      projects: 'id, name, updatedAt'
    });
  }
}

export const db = new AppDatabase();