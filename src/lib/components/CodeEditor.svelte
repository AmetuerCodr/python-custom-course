<script lang="ts">
	import { highlight } from '$lib/highlight';

	let {
		value = $bindable(''),
		lang = 'python'
	}: { value: string; lang?: string } = $props();

	let html = $state('');
	let ta: HTMLTextAreaElement | null = $state(null);
	let layer: HTMLDivElement | null = $state(null);

	let timer: ReturnType<typeof setTimeout>;

	function rehighlight(code: string) {
		clearTimeout(timer);
		timer = setTimeout(() => {
			highlight(code, lang).then((result) => (html = result));
		}, 90);
	}

	function grow() {
		if (!ta) return;
		ta.style.height = 'auto';
		ta.style.height = ta.scrollHeight + 'px';
	}

	function syncScroll() {
		if (!ta || !layer) return;
		layer.scrollLeft = ta.scrollLeft;
		layer.scrollTop = ta.scrollTop;
	}

	// Re-highlight and re-measure whenever the source changes, including when it
	// is hydrated from localStorage by the parent.
	$effect(() => {
		rehighlight(value);
		grow();
	});

	function onKeydown(e: KeyboardEvent) {
		if (e.key === 'Tab' && ta) {
			// Insert four spaces instead of moving focus, so indentation feels native.
			e.preventDefault();
			const start = ta.selectionStart;
			const end = ta.selectionEnd;
			value = value.slice(0, start) + '    ' + value.slice(end);
			queueMicrotask(() => {
				if (!ta) return;
				ta.selectionStart = ta.selectionEnd = start + 4;
			});
		}
	}
</script>

<div class="editor">
	<div class="layer" bind:this={layer} aria-hidden="true">
		{#if html}
			<!-- eslint-disable-next-line svelte/no-at-html-tags -->
			{@html html}
		{:else}
			<pre class="shiki"><code>{value}</code></pre>
		{/if}
	</div>
	<textarea
		bind:this={ta}
		bind:value
		onkeydown={onKeydown}
		onscroll={syncScroll}
		spellcheck="false"
		autocapitalize="off"
		autocomplete="off"
		wrap="off"
		aria-label="Editable Python code, press Run to execute"
	></textarea>
</div>

<style>
	.editor {
		position: relative;
		width: 100%;
	}

	/* Both layers must share EXACT metrics for the caret to land on the glyphs. */
	.layer,
	.editor textarea {
		margin: 0;
		padding: 1rem 1.1rem;
		font-family: var(--font-mono);
		font-size: 0.875rem;
		line-height: 1.65;
		letter-spacing: 0;
		tab-size: 4;
		white-space: pre;
		word-wrap: normal;
		border: 0;
		box-sizing: border-box;
	}

	.layer {
		position: absolute;
		inset: 0;
		overflow: hidden;
		pointer-events: none;
		color: #c7cad9;
	}
	.layer :global(pre.shiki) {
		margin: 0;
		padding: 0;
		background: transparent !important;
	}

	.editor textarea {
		position: relative;
		display: block;
		width: 100%;
		min-height: 3rem;
		overflow-x: auto;
		overflow-y: hidden;
		resize: none;
		background: transparent;
		color: transparent;
		caret-color: var(--color-cyan-pop);
		outline: none;
	}
	.editor textarea::selection {
		background: color-mix(in oklab, var(--color-cyan-pop) 35%, transparent);
	}
</style>
