import type {
	ExplorerConcept,
	ExplorerExperience,
	ExplorerId,
	ExplorerItem,
	ExplorerRelationship,
	ExplorerSpace
} from './types';

/**
 * ExplorerRegistry
 * ----------------
 *
 * This class is the in-memory database for the Explorer.
 *
 * It owns every registered entity (spaces, concepts,
 * experiences) and every relationship between them.
 *
 * Responsibilities
 * ----------------
 * ✓ Store entities
 * ✓ Store relationships
 * ✓ Validate registrations
 * ✓ Provide read access
 *
 * Non-responsibilities
 * --------------------
 * ✗ Searching
 * ✗ Ranking
 * ✗ Loading files
 * ✗ Rendering UI
 * ✗ Opening experiences
 *
 * Following the Unix philosophy,
 * this class only answers one question:
 *
 * "What knowledge currently exists?"
 */
export class ExplorerRegistry {
	/**
	 * Every explorer entity indexed by its id.
	 */
	private readonly entities = new Map<ExplorerId, ExplorerItem>();

	/**
	 * Relationships between entities.
	 *
	 * Example:
	 *
	 * Linear Regression
	 *        |
	 *     built-from
	 *        |
	 * Least Squares
	 */
	private readonly edges: ExplorerRelationship[] = [];

	/**
	 * Registers any explorer entity.
	 *
	 * Internal helper used by the public registration
	 * methods below.
	 */
	private register(item: ExplorerItem): void {
		if (this.entities.has(item.id)) {
			throw new Error(
				`Explorer entity "${item.id}" is already registered.`
			);
		}

		this.entities.set(item.id, item);
	}

	registerSpace(space: ExplorerSpace): void {
		this.register(space);
	}

	registerConcept(concept: ExplorerConcept): void {
		this.register(concept);
	}

	registerExperience(experience: ExplorerExperience): void {
		this.register(experience);
	}

	/**
	 * Registers a relationship between two entities.
	 *
	 * Validation prevents:
	 *
	 * - unknown ids
	 * - duplicate edges
	 */
	registerRelationship(
		relationship: ExplorerRelationship
	): void {
		if (!this.has(relationship.source)) {
			throw new Error(
				`Unknown source entity "${relationship.source}".`
			);
		}

		if (!this.has(relationship.target)) {
			throw new Error(
				`Unknown target entity "${relationship.target}".`
			);
		}

		const duplicate = this.edges.some(
			(edge) =>
				edge.source === relationship.source &&
				edge.target === relationship.target &&
				edge.type === relationship.type
		);

		if (duplicate) {
			throw new Error(
				`Relationship already exists between "${relationship.source}" and "${relationship.target}".`
			);
		}

		this.edges.push(relationship);
	}

	/**
	 * Returns one entity.
	 */
	get(id: ExplorerId): ExplorerItem | undefined {
		return this.entities.get(id);
	}

	/**
	 * Returns true if the entity exists.
	 */
	has(id: ExplorerId): boolean {
		return this.entities.has(id);
	}

	/**
	 * Returns every registered Space.
	 */
	spaces(): readonly ExplorerSpace[] {
		return [...this.entities.values()].filter(
			(item): item is ExplorerSpace =>
				item.kind === 'space'
		);
	}

	/**
	 * Returns every registered Concept.
	 */
	concepts(): readonly ExplorerConcept[] {
		return [...this.entities.values()].filter(
			(item): item is ExplorerConcept =>
				item.kind === 'concept'
		);
	}

	/**
	 * Returns every registered Experience.
	 */
	experiences(): readonly ExplorerExperience[] {
		return [...this.entities.values()].filter(
			(item): item is ExplorerExperience =>
				item.kind === 'experience'
		);
	}

	/**
	 * Returns every entity.
	 */
	all(): readonly ExplorerItem[] {
		return [...this.entities.values()];
	}

	/**
	 * Returns every relationship.
	 */
	allRelationships(): readonly ExplorerRelationship[] {
		return this.edges;
	}

	/**
	 * Removes everything.
	 *
	 * Mainly useful during development,
	 * tests and hot-reloading.
	 */
	clear(): void {
		this.entities.clear();
		this.edges.length = 0;
	}
}



