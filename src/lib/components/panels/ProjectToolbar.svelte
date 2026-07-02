<script lang="ts">
	import { currentGraph, newProject } from '$lib/stores/graph';
	import { saveProject, listProjects, deleteProject } from '$lib/services/projectService';
	import { onMount } from 'svelte';

	let showLoad = $state(false);
	let projects = $state<{ id: string; name: string; updatedAt: number }[]>([]);

	async function refreshList() {
		projects = await listProjects();
	}

	async function handleSave() {
		await saveProject($currentGraph);
	}

	async function handleLoad(id: string) {
		const { loadProjectIntoStore } = await import('$lib/stores/graph');
		await loadProjectIntoStore(id);
		showLoad = false;
	}

	async function handleDelete(id: string) {
		await deleteProject(id);
		await refreshList();
	}

	function handleNew() {
		newProject();
	}

	function toggleLoad() {
		showLoad = !showLoad;
		if (showLoad) refreshList();
	}

	onMount(() => {});
</script>

<div class="project-toolbar">
	<div class="toolbar-group">
		<button class="toolbar-btn" onclick={handleNew}>
			<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
			New
		</button>
		<button class="toolbar-btn" onclick={handleSave}>
			<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
			Save
		</button>
		<button class="toolbar-btn" onclick={toggleLoad}>
			<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
			Load
		</button>
	</div>

	{#if showLoad}
		<div class="load-dropdown">
			{#each projects as p (p.id)}
				<div class="project-item">
					<div class="project-info">
						<span class="project-name">{p.name}</span>
						<span class="project-date">{new Date(p.updatedAt).toLocaleString()}</span>
					</div>
					<div class="project-actions">
						<button class="action-btn open" onclick={() => handleLoad(p.id)}>
							<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
						</button>
						<button class="action-btn delete" onclick={() => handleDelete(p.id)}>
							<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
						</button>
					</div>
				</div>
			{/each}
			{#if projects.length === 0}
				<div class="empty-state">No saved projects</div>
			{/if}
		</div>
	{/if}
</div>

<style>
	.project-toolbar {
		position: relative;
		display: flex;
		align-items: center;
		padding: var(--space-2) var(--space-3);
		background: var(--color-surface);
		border-bottom: 1px solid var(--color-border);
		z-index: 20;
	}

	.toolbar-group {
		display: flex;
		gap: var(--space-1);
	}

	.toolbar-btn {
		display: flex;
		align-items: center;
		gap: var(--space-1);
		padding: var(--space-1) var(--space-3);
		background: transparent;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
		color: var(--color-text);
		font-size: var(--font-size-sm);
		font-family: var(--font-family);
		cursor: pointer;
		transition: background var(--transition-fast), border-color var(--transition-fast);
	}

	.toolbar-btn:hover {
		background: var(--color-surface-hover);
		border-color: var(--color-primary);
	}

	.toolbar-btn svg {
		flex-shrink: 0;
	}

	/* Dropdown */
	.load-dropdown {
		position: absolute;
		top: calc(100% + 4px);
		left: var(--space-3);
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-md);
		min-width: 280px;
		z-index: 1000;
		box-shadow: var(--shadow-lg);
		max-height: 240px;
		overflow-y: auto;
		padding: var(--space-1) 0;
	}

	.project-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: var(--space-2) var(--space-3);
		border-bottom: 1px solid var(--color-border);
		transition: background var(--transition-fast);
	}

	.project-item:last-child {
		border-bottom: none;
	}

	.project-item:hover {
		background: var(--color-surface-hover);
	}

	.project-info {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}

	.project-name {
		font-size: var(--font-size-base);
		font-weight: var(--font-weight-medium);
		color: var(--color-text);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.project-date {
		font-size: var(--font-size-sm);
		color: var(--color-text-muted);
	}

	.project-actions {
		display: flex;
		gap: var(--space-1);
		flex-shrink: 0;
		margin-left: var(--space-2);
	}

	.action-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 28px;
		height: 28px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
		background: transparent;
		color: var(--color-text-muted);
		cursor: pointer;
		transition: all var(--transition-fast);
	}

	.action-btn:hover {
		border-color: var(--color-primary);
		color: var(--color-primary);
		background: rgba(56, 189, 248, 0.1);
	}

	.action-btn.delete:hover {
		border-color: var(--color-error);
		color: var(--color-error);
		background: rgba(248, 113, 113, 0.1);
	}

	.empty-state {
		padding: var(--space-4);
		text-align: center;
		color: var(--color-text-muted);
		font-size: var(--font-size-sm);
	}
</style>

