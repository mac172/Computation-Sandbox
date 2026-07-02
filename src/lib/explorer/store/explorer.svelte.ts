import type { ExplorerRegistry } from "../registry";
import type { ExplorerSearch } from "../search";
import type { ExplorerSearchResult, ExplorerItem, ExplorerView } from "../types";

/**
 * ExplorerController
 * ============================================================================
 *
 * Coordinates Explorer UI state.
 *
 * Responsibilities
 * ----------------
 * ✓ Track the current Explorer view
 * ✓ Execute searches
 * ✓ Store search results
 * ✓ Track the selected explorer entity
 *
 * Non-responsibilities
 * --------------------
 * ✗ Store explorer data
 * ✗ Calculate search scores
 * ✗ Resolve relationships
 * ✗ Render UI
 *
 * The controller acts as the bridge between the
 * Explorer engine and the Svelte UI.
 * ============================================================================
 */
export class ExplorerController {

  /**
   * Current search query.
   */
  query = $state("");

  /**
   * Current search results.
   */
  results = $state<readonly ExplorerSearchResult[]>([]);

  /**
   * Currently selected explorer entity.
   */
  selected = $state<ExplorerItem | undefined>();

  /**
   * Current Explorer view.
   */
  view = $state<ExplorerView>("home");

  /**
   * Configurable search behaviour.
   *
   * These options are forwarded directly to the
   * search engine whenever a search is executed.
   */
  searchOptions = $state({
    limit: 20,
    minScore: 1
  });

  //back(): void

  constructor(
    private readonly registry: ExplorerRegistry,
    private readonly searchEngine: ExplorerSearch
  ) { }

  /**
 * Changes the current Explorer view.
 *
 * Centralizing view changes makes it easier to
 * introduce navigation history, breadcrumbs,
 * analytics, or transition logic later.
 */
  private setView(
    view: ExplorerView
  ): void {
    this.view = view;
  }

  /**
 * Executes a search using the current query.
 *
 * Matching entities are ranked by the search engine
 * before being displayed to the user.
 */
  search(): void {
    this.results = this.searchEngine.search(
      this.query,
      this.searchOptions
    );

    this.setView("search");
  }
  /**
   * Opens an explorer entity.
   */
  open(item: ExplorerItem): void {
    this.selected = item;

    switch (item.kind) {
      case "space":
        this.setView("space");
        break;

      case "concept":
        this.setView("concept");
        break;

      case "experience":
        this.setView("experience");
        break;
    }
  }

  /**
   * Clears the current search.
   */
  clearSearch(): void {
    this.query = "";

    this.results = [];

    this.setView("home");
  }

  /**
   * Returns to the Explorer home page.
   */
  goHome(): void {
    this.selected = undefined;

    this.clearSearch();
  }

  /**
 * Returns whether the current search
 * produced any results.
 */
  get hasResults(): boolean {
    return this.results.length > 0;
  }

  /**
   * Returns whether an explorer entity
   * is currently open.
   */
  get hasSelection(): boolean {
    return this.selected !== undefined;
  }

  /**
   * Closes the currently opened entity and
   * returns to the Explorer home page.
   */
  close(): void {
    this.selected = undefined;

    this.setView("home");
  }

  /**
   * Returns the selected entity only if it
   * represents a Space.
   */
  get selectedSpace() {
    return this.selected?.kind === "space"
      ? this.selected
      : undefined;
  }

  /**
   * Returns the selected entity only if it
   * represents a Concept.
   */
  get selectedConcept() {
    return this.selected?.kind === "concept"
      ? this.selected
      : undefined;
  }

  /**
   * Returns the selected entity only if it
   * represents an Experience.
   */
  get selectedExperience() {
    return this.selected?.kind === "experience"
      ? this.selected
      : undefined;
  }

  /**
   * Helpers functions that returns whether the Explorer is currently.
   */
  get isHome(): boolean {
    return this.view === "home";
  }

  get isSearching() {
    return this.view === "search";
  }

  get isSpace(): boolean {
    return this.view === "space";
  }

  get isConcept(): boolean {
    return this.view === "concept";
  }

  get isExperience(): boolean {
    return this.view === "experience";
  }

}



