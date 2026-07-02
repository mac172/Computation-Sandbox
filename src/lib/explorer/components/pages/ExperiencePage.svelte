<script lang="ts">
	import type { ExplorerController } from '../../store/explorer.svelte';
	import ExplorerHeader from '../ExplorerHeader.svelte';

	interface Props {
		controller: ExplorerController;
	}

	const { controller }: Props = $props();

	const experience = $derived(controller.selectedExperience);
</script>

{#if experience}
	<ExplorerHeader entity={experience} />

	<section class="page-section">
		<h2>Launch</h2>

		<button>Open Experience</button>
	</section>
{/if}

<style>
	.page-section {
		margin-top: 2rem;
	}
</style>
