/**
 * ============================================================================
 * Explorer Type System
 * ============================================================================
 *
 * The Explorer is a knowledge layer that sits beside the computation engine.
 *
 * It knows nothing about:
 *
 * - Nodes
 * - Graphs
 * - Workers
 * - Execution
 * - Rendering
 * - UI
 *
 * Its only responsibility is to describe an explorable world.
 * ============================================================================
 */

/**
 * Unique identifier for anything stored in the Explorer.
 */
export type ExplorerId = string;

/**
 * Base properties shared by every explorer entity.
 */
export interface ExplorerEntity {
	id: ExplorerId;

	title: string;

	description: string;

	tags: readonly string[];

	aliases: readonly string[];
}

/**
 * A world the user can enter.
 *
 * Examples:
 * - Physics
 * - Mathematics
 * - Programming
 */
export interface ExplorerSpace extends ExplorerEntity {
	kind: 'space';
}

/**
 * A single idea within a space.
 *
 * Examples:
 * - Tensor
 * - Matrix
 * - Gradient
 * - Linear Regression
 */
export interface ExplorerConcept extends ExplorerEntity {
	kind: 'concept';
}

/**
 * An interactive activity.
 *
 * The Explorer does not know how this is launched.
 * It only stores an identifier.
 */
export interface ExplorerExperience extends ExplorerEntity {
	kind: 'experience';

	entry: string;
}

/**
 * Every entity that can exist in the Explorer.
 */
export type ExplorerItem =
	| ExplorerSpace
	| ExplorerConcept
	| ExplorerExperience;

/**
 * Relationship semantics between entities.
 */
export type ExplorerRelationshipType =
	| 'contains'
	| 'requires'
	| 'related';

/**
 * A directed relationship between two entities.
 */
export interface ExplorerRelationship {
	source: ExplorerId;

	target: ExplorerId;

	type: ExplorerRelationshipType;
}

/**
 * Complete explorer dataset.
 *
 * This is the format consumed by the ExplorerLoader.
 */
export interface ExplorerData {
	spaces: readonly ExplorerSpace[];

	concepts: readonly ExplorerConcept[];

	experiences: readonly ExplorerExperience[];

	relationships: readonly ExplorerRelationship[];
}

export interface ExplorerSearchOptions {
	/**
	 * Maximum number of results to return.
	 */
	limit?: number;

	/**
	 * Ignore character casing.
	 */
	caseSensitive?: boolean;

  /**
  * Score value for search matched text
  */ 
	minScore?: number;
}

/**
 * Identifies which part of an Explorer entity
 * matched a search query.
 *
 * This allows the search engine to explain
 * why a result was returned without exposing
 * how the score was calculated.
 *
 * Examples:
 *
 * - "title"
 * - "description"
 * - "tag"
 * - "alias"
 */
export type ExplorerMatch =
	| 'title'
	| 'alias'
	| 'tag'
	| 'description';

	
/**
 * A single search result.
 *
 * The score allows results to be ranked while
 * keeping the search engine independent from the UI.
 */
export interface ExplorerSearchResult {
	/**
	 * Matching explorer entity.
	 */
	item: ExplorerItem;

	/**
	 * Higher means a better match.
	 */
	score: number;

	matches: readonly ExplorerMatch[];
}

export type ExplorerView =
    | "home"
    | "search"
    | "space"
    | "concept"
    | "experience";
