<script lang="ts">
	import { highlight } from '$lib/highlight';

	let { code, lang = 'python' }: { code: string; lang?: string } = $props();

	let html = $state('');

	// Highlight on the client. Before Shiki resolves (and during prerender) we
	// render plain preformatted text, so code is always readable.
	$effect(() => {
		let cancelled = false;
		highlight(code, lang).then((result) => {
			if (!cancelled) html = result;
		});
		return () => {
			cancelled = true;
		};
	});
</script>

{#if html}
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	<div class="hl">{@html html}</div>
{:else}
	<pre class="hl-fallback"><code>{code}</code></pre>
{/if}

<style>
	.hl :global(pre.shiki) {
		overflow-x: auto;
		padding: 0;
	}
	.hl-fallback {
		margin: 0;
		font-family: var(--font-mono);
		font-size: 0.875rem;
		line-height: 1.65;
		color: #c7cad9;
		overflow-x: auto;
		white-space: pre;
	}
</style>
