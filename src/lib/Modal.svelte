<script>
	/**
	 * Full-screen detail dialog with a backdrop and a close button. Escape is
	 * left to the page, because each page decides what closing means.
	 * @type {{
	 *   label: string;
	 *   onclose: () => void;
	 *   children: import('svelte').Snippet;
	 * }}
	 */
	let { label, onclose, children } = $props();
</script>

<div class="overlay" role="dialog" aria-modal="true" aria-label={label}>
	<!-- Full-screen button behind the panel; clicking it closes the view -->
	<button class="backdrop" aria-label="Close" onclick={onclose}></button>
	<div class="panel">
		<button class="close" onclick={onclose} aria-label="Close">×</button>
		{@render children()}
	</div>
</div>

<style>
	.overlay {
		position: fixed;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 1.5rem;
		z-index: 10;
		animation: fade 0.15s ease;
	}

	.backdrop {
		position: fixed;
		inset: 0;
		border: none;
		padding: 0;
		background: rgba(2, 6, 23, 0.8);
		backdrop-filter: blur(4px);
		cursor: pointer;
	}

	.panel {
		position: relative;
		z-index: 1;
		width: min(900px, 100%);
		max-height: 90vh;
		overflow-y: auto;
		background: var(--panel);
		border: 1px solid var(--line);
		border-radius: 18px;
		padding: 3rem clamp(1.5rem, 5vw, 3.5rem);
		box-shadow: 0 25px 60px -15px rgba(0, 0, 0, 0.6);
		animation: pop 0.15s ease;
	}

	.close {
		position: absolute;
		top: 1rem;
		right: 1rem;
		width: 2.5rem;
		height: 2.5rem;
		border: none;
		border-radius: 50%;
		background: var(--line);
		color: var(--text);
		font-size: 1.5rem;
		line-height: 1;
		cursor: pointer;
		transition: background 0.15s ease;
	}

	.close:hover {
		background: var(--line-strong);
	}

	@keyframes fade {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	@keyframes pop {
		from {
			opacity: 0;
			transform: scale(0.96);
		}
		to {
			opacity: 1;
			transform: scale(1);
		}
	}
</style>
