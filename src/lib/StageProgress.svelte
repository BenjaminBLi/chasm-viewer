<script>
	import TileBar from './TileBar.svelte';
	import { stageOf } from './quest.js';

	/**
	 * Stage progress for one quest: a label, a count, then the shared tile bar.
	 * `size` grows the bar for the detail dialog, `padded` adds the room the
	 * dialog needs around it.
	 * @type {{
	 *   item: Record<string, any>;
	 *   size?: 'sm' | 'md';
	 *   padded?: boolean;
	 * }}
	 */
	let { item, size = 'sm', padded = false } = $props();

	/** @type {{ current: number; max: number; complete: boolean; tiles: Array<{ key: number; active: boolean }>} */
	let progress = $derived(stageOf(item));
</script>

{#if progress.max > 0}
	<span class="stage" class:padded>
		<span class="stage-head">
			<span class="stage-label">Stage</span>
			<span class="stage-count" class:complete={progress.complete}>
				{progress.current} / {progress.max}
			</span>
		</span>
		<TileBar {size} label="Stage {progress.current} of {progress.max}" tiles={progress.tiles} />
	</span>
{/if}

<style>
	.stage {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		width: 100%;
		margin-top: 0.1rem;
	}

	.stage.padded {
		margin: 0 0 1.5rem;
		max-width: 420px;
	}

	.stage-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.75rem;
	}

	.stage-label {
		font-size: 0.75rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--faint);
	}

	.stage-count {
		font-size: 0.8rem;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		color: var(--muted);
	}

	.stage-count.complete {
		color: var(--ok);
	}
</style>
