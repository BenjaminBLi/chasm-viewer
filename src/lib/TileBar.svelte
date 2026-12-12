<script>
	/**
	 * A discrete progress bar: one tile per step, filled up to the active ones.
	 * Quests use it for stages, enhancements for breakpoints. The root is a span
	 * so the bar can sit inside a card button. The text beside the bar already
	 * states the progress, so the bar itself is a single labelled image.
	 * @type {{
	 *   tiles: Array<{ key: string | number; active: boolean; title?: string }>;
	 *   label: string;
	 *   size?: 'sm' | 'md' | 'lg';
	 * }}
	 */
	let { tiles, label, size = 'sm' } = $props();
</script>

<span class="bar" class:md={size === 'md'} class:lg={size === 'lg'} role="img" aria-label={label}>
	{#each tiles as tile (tile.key)}
		<span class="tile" class:active={tile.active} title={tile.title}></span>
	{/each}
</span>

<style>
	.bar {
		display: flex;
		gap: 4px;
		width: 100%;
	}

	.tile {
		flex: 1 1 0;
		height: 0.6rem;
		border: 1px solid var(--line);
		border-radius: 3px;
		background: var(--panel);
		transition:
			background 0.15s ease,
			border-color 0.15s ease,
			box-shadow 0.15s ease;
	}

	.tile.active {
		border-color: var(--accent);
		background: var(--accent);
		box-shadow: 0 0 12px -2px rgba(56, 189, 248, 0.6);
	}

	.bar.md .tile {
		height: 0.9rem;
		border-radius: 4px;
	}

	.bar.lg .tile {
		height: 1.5rem;
		border-radius: 4px;
	}
</style>
