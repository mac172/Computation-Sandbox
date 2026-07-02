<script lang="ts">
	import type { ExplorerEntity } from '../types';

	interface Props {
		entity: ExplorerEntity;
	}

	const { entity }: Props = $props();
</script>

<!--
============================================================================

ExplorerHeader
============================================================================

Displays the primary information for an Explorer entity.

Responsibilities
----------------
✓ Display the entity title
✓ Display the entity description
✓ Display tags
✓ Display aliases

Non-responsibilities
--------------------
✗ Navigation
✗ Search
✗ Relationships
✗ Launch experiences
✗ Render page-specific content

This component represents the common header shared by every
Explorer page.

============================================================================
-->

<header class="explorer-header">
	<h1>{entity.title}</h1>

	<p class="description">
		{entity.description}
	</p>

	{#if entity.tags.length > 0}
		<section class="group">
			<h2>Tags</h2>

			<div class="tags">
				{#each entity.tags as tag}
					<span class="tag">
						{tag}
					</span>
				{/each}
			</div>
		</section>
	{/if}

	{#if entity.aliases.length > 0}
		<section class="group">
			<h2>Aliases</h2>

			<ul>
				{#each entity.aliases as alias}
					<li>{alias}</li>
				{/each}
			</ul>
		</section>
	{/if}
</header>

<style>
	.explorer-header {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	h1 {
		margin: 0;
		font-size: 2rem;
	}

	.description {
		margin: 0;
		line-height: 1.6;
	}

	.group {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.group h2 {
		margin: 0;
		font-size: 1rem;
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.tag {
		padding: 0.35rem 0.8rem;
		border-radius: 999px;
		background: var(--color-surface-2, #eee);
		font-size: 0.875rem;
	}

	ul {
		margin: 0;
		padding-left: 1.25rem;
	}
</style>
