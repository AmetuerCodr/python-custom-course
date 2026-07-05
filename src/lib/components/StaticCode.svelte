<script lang="ts">
	import Highlight from './Highlight.svelte';

	let {
		code,
		lang = 'python',
		mac = false,
		caption
	}: { code: string; lang?: string; mac?: boolean; caption?: string } = $props();

	let copied = $state(false);

	async function copy() {
		try {
			await navigator.clipboard.writeText(code);
			copied = true;
			setTimeout(() => (copied = false), 1400);
		} catch {
			// no-op
		}
	}
</script>

<figure class="cell" class:mac>
	<div class="bar">
		<div class="dots" aria-hidden="true"><span></span><span></span><span></span></div>
		{#if mac}
			<span class="badge" title="This code needs PyTorch, which runs on your Mac, not in the browser">
				&#63743; Run this on your Mac
			</span>
		{:else}
			<span class="tag">{lang}</span>
		{/if}
		<div class="spacer"></div>
		<button class="ghost" onclick={copy} type="button">{copied ? 'copied' : 'copy'}</button>
	</div>

	<div class="code">
		<Highlight {code} {lang} />
	</div>

	{#if caption}
		<figcaption>{caption}</figcaption>
	{/if}
</figure>

<style>
	.cell {
		margin: 0 0 1.25rem;
		border-radius: 14px;
		overflow: hidden;
		background: linear-gradient(180deg, #140826 0%, #0e0620 100%);
		border: 1px solid color-mix(in oklab, var(--color-violet-glow) 32%, transparent);
		box-shadow: 0 18px 50px -26px rgba(124, 58, 237, 0.6);
	}
	.cell.mac {
		border-color: color-mix(in oklab, var(--color-hotpink) 45%, transparent);
	}
	.bar {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.55rem 0.7rem;
		background: color-mix(in oklab, var(--color-plum) 80%, black);
		border-bottom: 1px solid color-mix(in oklab, var(--color-violet-glow) 25%, transparent);
	}
	.dots {
		display: flex;
		gap: 0.35rem;
		padding-right: 0.3rem;
	}
	.dots span {
		width: 11px;
		height: 11px;
		border-radius: 50%;
		background: #3a2a55;
	}
	.dots span:first-child {
		background: var(--color-hotpink);
	}
	.dots span:nth-child(2) {
		background: #c9a227;
	}
	.dots span:nth-child(3) {
		background: var(--color-lime-pop);
	}
	.tag {
		font-family: var(--font-mono);
		font-size: 0.68rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: #a78bce;
	}
	.badge {
		font-family: var(--font-mono);
		font-size: 0.72rem;
		font-weight: 700;
		color: #fff;
		background: linear-gradient(120deg, var(--color-magenta), var(--color-hotpink));
		padding: 0.25rem 0.6rem;
		border-radius: 999px;
		box-shadow: 0 4px 16px -6px var(--color-hotpink);
	}
	.spacer {
		flex: 1;
	}
	.ghost {
		font-family: var(--font-mono);
		font-size: 0.72rem;
		color: #b9a7d6;
		background: transparent;
		border: 1px solid transparent;
		padding: 0.28rem 0.5rem;
		border-radius: 7px;
		cursor: pointer;
	}
	.ghost:hover {
		color: white;
		background: color-mix(in oklab, white 8%, transparent);
	}
	.code {
		padding: 1rem 1.1rem;
		overflow-x: auto;
	}
	figcaption {
		padding: 0 1.1rem 0.85rem;
		font-size: 0.78rem;
		color: #9a86bd;
		font-style: italic;
	}
</style>
