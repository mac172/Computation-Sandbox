/**
 * ============================================================================
 * Explorer Public API
 * ============================================================================
 *
 * This file defines the public surface of the Explorer module.
 *
 * Consumers should import Explorer functionality from this file instead of
 * individual implementation files.
 *
 * Example:
 *
 *     import {
 *         ExplorerRegistry,
 *         ExplorerLoader,
 *         ExplorerSearch
 *     } from '$lib/explorer';
 *
 * This keeps the Explorer internally composable while presenting a stable
 * interface to the rest of the sandbox.
 *
 * Responsibilities
 * ----------------
 * ✓ Export Explorer modules
 *
 * Non-responsibilities
 * --------------------
 * ✗ Create instances
 * ✗ Load data
 * ✗ Configure services
 * ✗ Execute code
 * ✗ Store state
 * ============================================================================
 */

export * from './types';

export * from './registry';

export * from './loader';

export * from './search';


