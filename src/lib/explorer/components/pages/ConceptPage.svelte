<script lang="ts">
	import type { ExplorerController } from '../../store/explorer.svelte';

	interface Props {
		controller: ExplorerController;
	}

	const { controller }: Props = $props();

	const concept = $derived(controller.selectedConcept);
</script>

{#if concept}
	<header class="hero">
		<h1>{concept.title}</h1>

		<p>{concept.description}</p>
	</header>

	<section class="section">
		<h2>Tags</h2>

		<div class="tags">
			{#each concept.tags as tag}
				<span class="tag">{tag}</span>
			{/each}
		</div>
	</section>

	{#if concept.aliases.length}
		<section class="section">
			<h2>Aliases</h2>

			<ul>
				{#each concept.aliases as alias}
					<li>{alias}</li>
				{/each}
			</ul>
		</section>
	{/if}

	<section class="section">
		<h2>Related Concepts</h2>

		<p>Coming soon.</p>
	</section>

	<section class="section">
		<h2>Experiences</h2>

		<p>Coming soon.</p>
	</section>
{/if}

<style>
	.hero {
		margin-bottom: 2rem;
	}

	.section {
		margin-top: 2rem;
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.tag {
		padding: 0.25rem 0.75rem;
		border-radius: 999px;
		background: #eee;
		font-size: 0.9rem;
	}
</style>
