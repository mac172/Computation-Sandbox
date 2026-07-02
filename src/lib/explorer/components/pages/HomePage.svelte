<script lang="ts">
	import type { ExplorerController } from '../../store/explorer.svelte';

	interface Props {
		controller: ExplorerController;
	}

	const { controller }: Props = $props();
</script>

<section class="hero">
	<h1>Explorer</h1>

	<p>Discover concepts, explore relationships, and launch interactive experiences.</p>
</section>

<section class="section">
	<h2>Explore</h2>

	<p>Search for a concept from the sidebar or browse one of the available spaces.</p>
</section>

<section class="section">
	<h2>Getting Started</h2>

	<ul>
		<li>Search for "Linear Regression".</li>
		<li>Open the Data Science space.</li>
		<li>Launch an interactive experience.</li>
	</ul>
</section>

<style>
	.hero {
		margin-bottom: 2rem;
	}

	h1 {
		margin: 0;
		font-size: 2rem;
	}

	p {
		line-height: 1.6;
	}

	.section {
		margin-top: 2rem;
	}
</style>
