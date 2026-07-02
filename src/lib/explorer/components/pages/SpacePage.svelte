<script lang="ts">
	import type { ExplorerController } from '../../store/explorer.svelte';
	import ExplorerHeader from '../ExplorerHeader.svelte';

	interface Props {
		controller: ExplorerController;
	}

	const { controller }: Props = $props();

	const space = $derived(controller.selectedSpace);
</script>

{#if space}
	<ExplorerHeader entity={space} />

	<section class="page-section">
		<h2>Concepts</h2>

		<p>Coming soon.</p>
	</section>

	<section class="page-section">
		<h2>Experiences</h2>

		<p>Coming soon.</p>
	</section>
{/if}

<style>
	.page-section {
		margin-top: 2rem;
	}
</style>
