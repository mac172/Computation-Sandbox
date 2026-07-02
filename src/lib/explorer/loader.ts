import { ExplorerRegistry } from './registry';

import type { ExplorerData } from './types';

/**
 * Populates an ExplorerRegistry from an ExplorerData dataset.
 *
 * ----------------------------------------------------------------------------
 * Responsibility
 * ----------------------------------------------------------------------------
 *
 * The loader acts as a bridge between static explorer data and the in-memory
 * registry.
 *
 * ExplorerData
 *       │
 *       ▼
 * ExplorerRegistry
 *
 * ----------------------------------------------------------------------------
 * What this file DOES
 * ----------------------------------------------------------------------------
 *
 * ✓ Registers spaces
 * ✓ Registers concepts
 * ✓ Registers experiences
 * ✓ Registers relationships
 *
 * ----------------------------------------------------------------------------
 * What this file DOES NOT do
 * ----------------------------------------------------------------------------
 *
 * ✗ Search
 * ✗ Ranking
 * ✗ Filtering
 * ✗ Rendering UI
 * ✗ Opening experiences
 * ✗ Reading JSON files
 * ✗ Reading databases
 * ✗ Knowing anything about the computation engine
 *
 * ----------------------------------------------------------------------------
 * Why can an existing registry be provided?
 * ----------------------------------------------------------------------------
 *
 * By default a new registry is created.
 *
 * Supplying an existing registry allows multiple independent datasets to be
 * composed together into a single explorer.
 *
 * Example:
 *
 * loadExplorer(physicsData, registry);
 * loadExplorer(mathData, registry);
 * loadExplorer(programmingData, registry);
 *
 * This follows the Unix philosophy:
 *
 * "Build small pieces that compose."
 */
export function loadExplorer(
	data: ExplorerData,
	registry?: ExplorerRegistry
): ExplorerRegistry {
	// Use the provided registry, or create a new one.
	const target = registry ?? new ExplorerRegistry();

	// Register spaces first.
	for (const space of data.spaces) {
		target.registerSpace(space);
	}

	// Register concepts.
	for (const concept of data.concepts) {
		target.registerConcept(concept);
	}

	// Register interactive experiences.
	for (const experience of data.experiences) {
		target.registerExperience(experience);
	}

	// Relationships are registered last because they reference
	// entities that must already exist inside the registry.
	for (const relationship of data.relationships) {
		target.registerRelationship(relationship);
	}

	return target;
}



