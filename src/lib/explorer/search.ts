import { ExplorerRegistry } from './registry';

import type {
  ExplorerItem,
  ExplorerMatch,
  ExplorerSearchOptions,
  ExplorerSearchResult
} from './types';

/**
 * ExplorerSearch
 * ============================================================================
 *
 * The search engine for the Explorer.
 *
 * Responsibilities
 * ----------------
 * ✓ Search explorer entities
 * ✓ Rank search results
 * ✓ Apply search options
 *
 * Non-responsibilities
 * --------------------
 * ✗ Store data
 * ✗ Load files
 * ✗ Execute experiences
 * ✗ Render UI
 * ✗ Understand natural language
 *
 * The search engine simply answers:
 *
 *     "Given some text, what explorer entities best match it?"
 *
 * This implementation intentionally uses a very simple scoring
 * algorithm. It can later be replaced by fuzzy search,
 * BM25, embeddings, or even an LLM without changing the
 * Explorer architecture.
 * ============================================================================
 */
export class ExplorerSearch {
  /**
   * Search scoring policy.
   *
   * These values are intentionally centralized so the
   * ranking behaviour can evolve without modifying the
   * search algorithm itself.
   */
  private static readonly EXACT_TITLE_SCORE = 100;

  private static readonly TITLE_MATCH_SCORE = 60;

  private static readonly ALIAS_MATCH_SCORE = 25;

  private static readonly DESCRIPTION_MATCH_SCORE = 20;

  private static readonly TAG_MATCH_SCORE = 15;

  constructor(
    private readonly registry: ExplorerRegistry
  ) { }

  /**
   * Searches the Explorer.
   *
   * Results are automatically ranked from the highest
   * scoring match to the lowest.
   */
  search(
    query: string,
    options: ExplorerSearchOptions = {}
  ): readonly ExplorerSearchResult[] {
    const caseSensitive =
      options.caseSensitive ?? false;

    const normalizedQuery = this.normalize(
      query,
      caseSensitive
    );

    if (normalizedQuery.length === 0) {
      return [];
    }

    const results: ExplorerSearchResult[] = [];

    const minimumScore = options.minScore ?? 1;


    for (const item of this.registry.all()) {
      const score = this.score(
        item,
        normalizedQuery,
        caseSensitive
      );

      if (!score || score.score < minimumScore) {
        continue;
      }

      results.push(score);
    }

    results.sort(
      (left, right) => right.score - left.score
    );

    const limit = options.limit ?? results.length;

    return results.slice(0, limit);
  }

  /**
   * Calculates how well an entity matches a query.
   *
   * Larger score = better match.
   */
  private score(
    item: ExplorerItem,
    query: string,
    caseSensitive: boolean
  ): ExplorerSearchResult | undefined {

    const matches: ExplorerMatch[] = [];
    let score = 0;

    const title = this.normalize(
      item.title,
      caseSensitive
    );

    const description = this.normalize(
      item.description,
      caseSensitive
    );

    // Exact title match.
    if (title === query) {
      score += ExplorerSearch.EXACT_TITLE_SCORE;
      matches.push("title");
    }
    // Partial title match.
    else if (title.includes(query)) {
      score += ExplorerSearch.TITLE_MATCH_SCORE;
      matches.push("title");
    }

    // Description match.
    if (description.includes(query)) {
      score +=
        ExplorerSearch.DESCRIPTION_MATCH_SCORE;
      matches.push("description");
    }

    // Tag matches.
    for (const tag of item.tags) {
      const normalizedTag = this.normalize(
        tag,
        caseSensitive
      );

      if (!normalizedTag.includes(query)) {
        continue;
      }

      score += ExplorerSearch.TAG_MATCH_SCORE;

      if (!matches.includes("tag")) {
        matches.push("tag");
      }
    }

    // Alias matches.
    for (const alias of item.aliases) {
      const normalizedAlias = this.normalize(
        alias,
        caseSensitive
      );

      if (!normalizedAlias.includes(query)) {
        continue;
      }

      score += ExplorerSearch.ALIAS_MATCH_SCORE;

      if (!matches.includes("alias")) {
        matches.push("alias");
      }
    }

    if (score === 0) {
      return undefined;
    }

    return {
      item,
      score,
      matches
    }
  }

  /**
   * Normalizes text before comparison.
   *
   * Case sensitivity is handled here so the
   * matching algorithm stays simple.
   */
  private normalize(
    text: string,
    caseSensitive: boolean
  ): string {
    const value = text.trim();

    return caseSensitive
      ? value
      : value.toLowerCase();
  }
}



