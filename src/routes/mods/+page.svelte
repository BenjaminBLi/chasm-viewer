<script>
	import PageShell from '$lib/PageShell.svelte';
	import { jsonResource } from '$lib/jsonResource.svelte.js';
	import { sortCards, toCards } from '$lib/mods.js';
	import { matchesQuery } from '$lib/text.js';

	const data = jsonResource('mods.json');
	let items = $derived(data.items);

	/** @type {string} */
	let query = $state('');
	/**
	 * Accessories are unique, owned items rather than shared stock, so the list
	 * opens on mods (weapons/armor) only; picking another type reveals them.
	 * @type {'All' | 'Mod' | 'Accessory'}
	 */
	let typeFilter = $state('Mod');
	/** @type {string} */
	let subtypeFilter = $state('All');

	// Subcategories come from the data itself, so new kinds show up without code
	// changes. They are scoped to the active type so hidden types don't offer
	// categories that can only ever return nothing.
	let subtypes = $derived.by(() => {
		/** @type {Set<string>} */
		const found = new Set();
		for (const item of items) {
			if (typeFilter !== 'All' && item.type !== typeFilter) continue;
			const subtype = String(item.subtype ?? '');
			if (subtype) found.add(subtype);
		}
		return [...found].sort();
	});

	// Switching type can strip the chosen category from the options above; drop
	// back to All so the select never shows a value it no longer contains.
	$effect(() => {
		if (subtypeFilter !== 'All' && !subtypes.includes(subtypeFilter)) subtypeFilter = 'All';
	});

	// One card model per matching row, sorted once. Grading and bonus reading
	// happen in mods.js, so the sort and the markup reuse a single result.
	let sorted = $derived(
		sortCards(
			toCards(
				items.filter(
					(item) =>
						(typeFilter === 'All' || item.type === typeFilter) &&
						(subtypeFilter === 'All' || item.subtype === subtypeFilter) &&
						matchesQuery(item, ['title', 'subtype', 'owner', 'effect'], query)
				)
			)
		)
	);
</script>

<svelte:head>
	<title>Chasm Viewer — Mods</title>
</svelte:head>

<PageShell
	heading="Mods & Accessories"
	tagline="Gear up before you descend."
	loading={data.loading}
	error={data.error}
	empty={sorted.length === 0}
>
	{#snippet toolbar()}
		<input
			class="control search"
			type="search"
			placeholder="Search title or effect…"
			bind:value={query}
		/>
		<label class="field">
			<span class="field-label">Type</span>
			<select class="control" bind:value={typeFilter}>
				<option value="All">All</option>
				<option value="Mod">Mod</option>
				<option value="Accessory">Accessory</option>
			</select>
		</label>
		<label class="field">
			<span class="field-label">Category</span>
			<select class="control" bind:value={subtypeFilter}>
				<option value="All">All</option>
				{#each subtypes as subtype (subtype)}
					<option value={subtype}>{subtype}</option>
				{/each}
			</select>
		</label>
	{/snippet}

	{#each sorted as item (item.id)}
		<article class="card mod-card" data-rarity={item.rarity.name}>
			<h2 class="card-title">{item.title}</h2>
			<!-- Chips sit on their own row so a long title can never squeeze them, and
			     they wrap inside the card instead of overflowing it. -->
			<div class="tags">
				<!-- `owner` is optional and only meaningful for accessories, which are
				     unique; mods (weapons/armor) are interchangeable and have no owner. -->
				{#if item.type === 'Accessory' && item.owner}
					<span class="type owner">{item.owner}</span>
				{/if}
				{#if item.subtype}
					<span class="type subtype">{item.subtype}</span>
				{/if}
				<!-- Grade is derived from the stat total, so it always matches the
				     numbers shown below rather than a field that can drift. -->
				<span class="type rarity">{item.rarity.name}</span>
				<span class="type" data-type={item.type}>{item.type}</span>
				<!-- Mods aren't unique, so identical ones are stored once with a count. -->
				{#if Number(item.quantity ?? 1) > 1}
					<span class="type count">×{Number(item.quantity)}</span>
				{/if}
			</div>
			{#if item.stats.length > 0}
				<dl class="stats">
					{#each item.stats as stat (stat.key)}
						<div class="stat">
							<dt>{stat.label}</dt>
							<dd>{stat.value}</dd>
						</div>
					{/each}
				</dl>
			{/if}
			{#if item.effect}
				<p class="card-effect">{item.effect}</p>
			{/if}
		</article>
	{/each}
</PageShell>

<style>
	/* Grade colours follow the usual mmo ladder: grey, green, blue, purple,
	   orange. This scale is local to this page because the other pages do not
	   grade anything. Each card exposes its grade as --rarity so the border,
	   title and chip all tint from one value. */
	.mod-card[data-rarity='Common'] {
		--rarity: var(--muted);
	}
	.mod-card[data-rarity='Uncommon'] {
		--rarity: var(--ok);
	}
	.mod-card[data-rarity='Rare'] {
		--rarity: var(--accent);
	}
	.mod-card[data-rarity='Epic'] {
		--rarity: #a78bfa;
	}
	.mod-card[data-rarity='Legendary'] {
		--rarity: #fb923c;
	}

	.mod-card {
		--rarity: var(--muted);
		border-color: color-mix(in srgb, var(--rarity) 45%, transparent);
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.6rem;
		/* The card is a grid item, so cap its content to keep chips inside it. */
		min-width: 0;
	}

	.card-title {
		color: var(--rarity);
	}

	.rarity {
		background: color-mix(in srgb, var(--rarity) 18%, transparent);
		color: var(--rarity);
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
		max-width: 100%;
	}

	.type {
		padding: 0.2rem 0.6rem;
		max-width: 100%;
		overflow-wrap: anywhere;
		border-radius: 999px;
		font-size: 0.75rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		background: var(--line);
		color: var(--muted);
	}

	.type[data-type='Mod'] {
		background: rgba(56, 189, 248, 0.15);
		color: var(--accent);
	}

	.type[data-type='Accessory'] {
		background: rgba(167, 139, 250, 0.15);
		color: #a78bfa;
	}

	.subtype {
		background: var(--line);
		color: var(--text-soft);
		text-transform: none;
		letter-spacing: 0;
		font-weight: 500;
	}

	.count {
		background: rgba(74, 222, 128, 0.15);
		color: var(--ok);
		font-variant-numeric: tabular-nums;
	}

	.owner {
		background: rgba(251, 191, 36, 0.15);
		color: var(--warn);
		text-transform: none;
		letter-spacing: 0;
	}

	/* Stat values from `bonuses`: one bordered cell per stat, wrapping in place. */
	.stats {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		margin: 0;
		max-width: 100%;
	}

	.stat {
		display: flex;
		align-items: baseline;
		gap: 0.35rem;
		padding: 0.2rem 0.55rem;
		border: 1px solid var(--line);
		border-radius: 8px;
		background: var(--panel);
	}

	.stat dt {
		font-size: 0.7rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--faint);
	}

	.stat dd {
		margin: 0;
		font-size: 0.85rem;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		color: var(--text);
	}

	.card-effect {
		margin: 0;
		color: var(--muted);
		line-height: 1.55;
	}
</style>
