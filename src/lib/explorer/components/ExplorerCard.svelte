<script lang="ts">
	import type { ExplorerItem, ExplorerSearchResult } from '../types';

	interface Props {
		item: ExplorerItem;

		result?: ExplorerSearchResult;

		onclick?: () => void;
	}

	const { item, result, onclick }: Props = $props();
</script>

<!--
============================================================================

ExplorerCard

============================================================================

Displays a single Explorer entity.

Responsibilities
----------------

✓ Display explorer information

✓ Display optional search metadata

✓ Notify when selected

Non-responsibilities
--------------------

✗ Search

✗ Navigation

✗ Relationship resolution

✗ Page rendering

============================================================================
-->

<button class="explorer-card" type="button" {onclick}>
	<header>
		<h3>{item.title}</h3>

		<span class="kind">
			{item.kind}
		</span>
	</header>

	<p>
		{item.description}
	</p>

	{#if item.tags.length}
		<div class="tags">
			{#each item.tags as tag}
				<span class="tag">
					{tag}
				</span>
			{/each}
		</div>
	{/if}

	{#if result}
		<footer>
			<span>
				Score

				{result.score}
			</span>

			{#if result.matches.length}
				<span>
					Matched

					{result.matches.join(', ')}
				</span>
			{/if}
		</footer>
	{/if}
</button>

<style>
	.explorer-card {
		display: flex;

		flex-direction: column;

		gap: 0.75rem;

		width: 100%;

		padding: 1rem;

		border: 1px solid var(--border-color, #ddd);

		border-radius: 0.75rem;

		background: white;

		cursor: pointer;

		text-align: left;
	}

	.explorer-card:hover {
		border-color: #999;
	}

	header {
		display: flex;

		justify-content: space-between;

		align-items: center;
	}

	header h3 {
		margin: 0;

		font-size: 1rem;
	}

	.kind {
		font-size: 0.75rem;

		opacity: 0.6;

		text-transform: capitalize;
	}

	p {
		margin: 0;

		line-height: 1.5;
	}

	.tags {
		display: flex;

		flex-wrap: wrap;

		gap: 0.4rem;
	}

	.tag {
		padding: 0.2rem 0.5rem;

		border-radius: 999px;

		font-size: 0.75rem;

		background: #eee;
	}

	footer {
		display: flex;

		justify-content: space-between;

		font-size: 0.8rem;

		opacity: 0.7;
	}
</style>
