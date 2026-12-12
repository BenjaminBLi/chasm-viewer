<script>
	import favicon from '$lib/assets/favicon.svg';
	import { base } from '$app/paths';
	import { page } from '$app/state';

	let { children } = $props();

	/** Nav tabs in display order; `href` is also the path the tab is active on. */
	const TABS = [
		{ href: '/', label: 'Quests' },
		{ href: '/mods', label: 'Mods' },
		{ href: '/enhancements', label: 'Enhancements' }
	];

	/** Current path with the deploy base and any trailing slash removed. */
	let path = $derived(page.url.pathname.replace(base, '').replace(/\/+$/, '') || '/');
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<nav class="nav">
	<div class="nav-inner">
		<span class="brand">Chasm Viewer</span>
		<div class="tabs">
			{#each TABS as tab (tab.href)}
				<a class="tab" class:active={path === tab.href} href="{base}{tab.href}">{tab.label}</a>
			{/each}
		</div>
	</div>
</nav>

{@render children()}

<style>
	/* One palette for the whole site. Pages and components read these names, so
	   a colour change happens in one place instead of in every style block. */
	:global(:root) {
		--bg: #0f172a;
		--panel: #0b1424;
		--surface: #111c33;
		--line: #1e293b;
		--line-strong: #334155;
		--text: #e2e8f0;
		--text-soft: #cbd5e1;
		--muted: #94a3b8;
		--faint: #64748b;
		--accent: #38bdf8;
		--ok: #4ade80;
		--warn: #fbbf24;
		--danger: #f87171;
	}

	:global(body) {
		margin: 0;
		background: var(--bg);
		color: var(--text);
		font-family:
			system-ui,
			-apple-system,
			'Segoe UI',
			Roboto,
			sans-serif;
	}

	.nav {
		position: sticky;
		top: 0;
		z-index: 5;
		background: rgba(11, 20, 36, 0.85);
		backdrop-filter: blur(8px);
		border-bottom: 1px solid var(--line);
	}

	.nav-inner {
		max-width: 1100px;
		margin: 0 auto;
		padding: 0.85rem 1.5rem;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}

	.brand {
		font-weight: 600;
		letter-spacing: -0.01em;
		color: var(--text);
	}

	.tabs {
		display: flex;
		gap: 0.5rem;
	}

	.tab {
		padding: 0.45rem 0.9rem;
		border-radius: 9px;
		text-decoration: none;
		color: var(--muted);
		font-size: 0.95rem;
		transition:
			background 0.15s ease,
			color 0.15s ease;
	}

	.tab:hover {
		color: var(--text);
		background: var(--line);
	}

	.tab.active {
		color: var(--bg);
		background: var(--accent);
		font-weight: 600;
	}
</style>
