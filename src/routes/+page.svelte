<script>
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import PageShell from '$lib/PageShell.svelte';
	import Modal from '$lib/Modal.svelte';
	import QuestBadges from '$lib/QuestBadges.svelte';
	import StageProgress from '$lib/StageProgress.svelte';
	import { jsonResource } from '$lib/jsonResource.svelte.js';
	import { factionOf, sortQuests } from '$lib/quest.js';
	import { matchesQuery, normalize, plural } from '$lib/text.js';

	const data = jsonResource('data.json');

	/** @type {string} */
	let query = $state('');
	/** @type {'sev-desc' | 'sev-asc' | 'planet'} */
	let sort = $state('sev-desc');

	/**
	 * The currently expanded quest, or null when the grid is shown.
	 * @type {Record<string, any> | null}
	 */
	let selected = $state(null);

	/** Quest groups in name order, built from the data on every load. */
	let factions = $derived.by(() => {
		/** @type {Map<string, Array<Record<string, any>>>} */
		const map = new Map();
		for (const item of data.items) {
			const name = factionOf(item);
			const list = map.get(name);
			if (list) list.push(item);
			else map.set(name, [item]);
		}
		return [...map.entries()]
			.map(([name, quests]) => ({ name, quests }))
			.sort((a, b) => a.name.localeCompare(b.name));
	});

	/**
	 * The faction currently being viewed, derived from the URL `?faction=` param.
	 * The URL is the source of truth so the view is linkable and survives refresh.
	 * @type {string | null}
	 */
	let selectedFaction = $derived.by(() => {
		const raw = page.url.searchParams.get('faction');
		if (!raw) return null;
		// Once data is loaded, treat an unknown faction as the grid.
		if (data.items.length > 0 && !factions.some((f) => f.name === raw)) return null;
		return raw;
	});

	/** Factions filtered by the search box (only used on the faction grid). */
	let visibleFactions = $derived(
		factions.filter((faction) => normalize(faction.name).includes(normalize(query)))
	);

	/** Quests within the selected faction, filtered by search and sorted. */
	let factionQuests = $derived.by(() => {
		if (selectedFaction === null) return [];
		const list = data.items.filter(
			(item) =>
				factionOf(item) === selectedFaction &&
				matchesQuery(item, ['planet', 'title', 'assigned_to'], query)
		);
		return sortQuests(list, sort);
	});

	let isEmpty = $derived(
		selectedFaction === null ? visibleFactions.length === 0 : factionQuests.length === 0
	);

	/**
	 * Show one faction, or the faction grid when `name` is null. The URL carries
	 * the choice so links and the back button both work.
	 * @param {string | null} name
	 */
	function setFaction(name) {
		query = '';
		const url = new URL(page.url);
		if (name === null) url.searchParams.delete('faction');
		else url.searchParams.set('faction', name);
		goto(url.pathname + url.search, { replaceState: false, keepFocus: true, noScroll: true });
	}

	/** @param {Record<string, any>} item */
	function open(item) {
		selected = item;
	}

	function close() {
		selected = null;
	}

	/** @param {KeyboardEvent} e */
	function onKeydown(e) {
		if (e.key !== 'Escape') return;
		if (selected) close();
		else if (selectedFaction !== null) setFaction(null);
	}
</script>

<svelte:window onkeydown={onKeydown} />

<svelte:head>
	<title>Chasm Viewer — Quests</title>
</svelte:head>

<PageShell
	heading={selectedFaction ?? 'Factions'}
	tagline={selectedFaction ? 'Quests aligned with this faction' : 'Choose a faction to view its quests'}
	loading={data.loading}
	error={data.error}
	empty={isEmpty}
>
	{#snippet toolbar()}
		{#if selectedFaction !== null}
			<button class="button" onclick={() => setFaction(null)}>← All factions</button>
		{/if}
		<input
			class="control search"
			type="search"
			placeholder={selectedFaction ? 'Search planet or quest…' : 'Search factions…'}
			bind:value={query}
		/>
		{#if selectedFaction !== null}
			<label class="field">
				<span class="field-label">Sort</span>
				<select class="control" bind:value={sort}>
					<option value="sev-desc">Severity (high → low)</option>
					<option value="sev-asc">Severity (low → high)</option>
					<option value="planet">Planet (A–Z)</option>
				</select>
			</label>
		{/if}
	{/snippet}

	{#if selectedFaction === null}
		{#each visibleFactions as faction (faction.name)}
			<button class="card faction-card" onclick={() => setFaction(faction.name)}>
				<h2 class="card-title">{faction.name}</h2>
				<span class="count">{plural(faction.quests.length, 'quest')}</span>
			</button>
		{/each}
	{:else}
		{#each factionQuests as item (item.id)}
			<button class="card quest-card" onclick={() => open(item)}>
				<h2 class="card-title">{item.planet}</h2>
				<p class="card-quest">{item.title}</p>
				<QuestBadges {item} />
				<StageProgress {item} />
			</button>
		{/each}
	{/if}
</PageShell>

{#if selected}
	<Modal label={selected.title} onclose={close}>
		<p class="panel-planet">{selected.planet}</p>
		<h2 class="panel-title">{selected.title}</h2>
		<div class="panel-badges"><QuestBadges item={selected} /></div>
		<StageProgress item={selected} size="md" padded />
		<p class="panel-description">{selected.description}</p>
	</Modal>
{/if}

<style>
	/* Cards are interactive buttons, so extend the shared base card. */
	.quest-card,
	.faction-card {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.6rem;
		text-align: left;
		color: inherit;
		cursor: pointer;
		font: inherit;
		transition:
			transform 0.15s ease,
			border-color 0.15s ease,
			box-shadow 0.15s ease;
	}

	.quest-card:hover,
	.faction-card:hover {
		transform: translateY(-3px);
		border-color: var(--accent);
		box-shadow: 0 10px 30px -12px rgba(56, 189, 248, 0.5);
	}

	.quest-card:focus-visible,
	.faction-card:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.card-quest {
		margin: 0;
		color: var(--text-soft);
		font-size: 1rem;
	}

	.count {
		display: inline-block;
		padding: 0.2rem 0.6rem;
		border-radius: 999px;
		font-size: 0.8rem;
		font-weight: 600;
		border: 1px solid var(--line-strong);
		color: var(--muted);
	}

	.panel-badges {
		margin-bottom: 1.25rem;
	}

	.panel-planet {
		margin: 0 0 0.25rem;
		color: var(--accent);
		font-size: 0.95rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
	}

	.panel-title {
		margin: 0 0 1rem;
		font-size: clamp(1.75rem, 4vw, 2.5rem);
		letter-spacing: -0.02em;
	}

	.panel-description {
		margin: 0;
		font-size: 1.15rem;
		line-height: 1.7;
		color: var(--text-soft);
	}
</style>
