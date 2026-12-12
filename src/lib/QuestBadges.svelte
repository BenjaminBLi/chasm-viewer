<script>
	import { assignedTo, severityLabel } from './quest.js';

	/** @type {{ item: Record<string, any> }} */
	let { item } = $props();
</script>

<span class="badges">
	<span class="severity" data-level={item.severity}>
		Severity {item.severity} · {severityLabel(item.severity)}
	</span>
	{#if assignedTo(item)}
		<span class="assigned">Taken · {assignedTo(item)}</span>
	{/if}
</span>

<style>
	.badges {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
	}

	.severity {
		display: inline-block;
		padding: 0.2rem 0.6rem;
		border-radius: 999px;
		font-size: 0.8rem;
		font-weight: 600;
		border: 1px solid currentColor;
		color: var(--muted);
	}

	.severity[data-level='1'] {
		color: #4ade80;
	}
	.severity[data-level='2'] {
		color: #a3e635;
	}
	.severity[data-level='3'] {
		color: #facc15;
	}
	.severity[data-level='4'] {
		color: #fb923c;
	}
	.severity[data-level='5'] {
		color: #f87171;
	}
	.severity[data-level='6'] {
		color: #ef4444;
	}

	/* Plaintext claim marker, e.g. "Taken · Friday group". */
	.assigned {
		display: inline-block;
		padding: 0.2rem 0.6rem;
		border-radius: 999px;
		font-size: 0.8rem;
		font-weight: 600;
		border: 1px solid rgba(251, 191, 36, 0.5);
		background: rgba(251, 191, 36, 0.12);
		color: var(--warn);
	}
</style>
