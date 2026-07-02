import { db, type ProjectRecord } from './db';
import type { Graph } from '$lib/engine/types';

export async function saveProject(graph: Graph): Promise<void> {
  const record: ProjectRecord = {
    id: graph.id,
    name: graph.name || 'Untitled',
    graph: JSON.parse(JSON.stringify(graph)), // deep clone to avoid store mutation issues
    updatedAt: Date.now()
  };
  await db.projects.put(record);
}

export async function loadProject(id: string): Promise<Graph | undefined> {
  const record = await db.projects.get(id);
  return record?.graph;
}

export async function listProjects(): Promise<{ id: string; name: string; updatedAt: number }[]> {
  const all = await db.projects.orderBy('updatedAt').reverse().toArray();
  return all.map(({ id, name, updatedAt }) => ({ id, name, updatedAt }));
}

export async function deleteProject(id: string): Promise<void> {
  await db.projects.delete(id);
}

export function createNewGraph(name: string = 'Untitled'): Graph {
  return {
    id: crypto.randomUUID(),
    name,
    nodes: {},
    edges: {}
  };
}