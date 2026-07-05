<script lang="ts">
	import { onMount } from 'svelte';
	import CodeEditor from './CodeEditor.svelte';
	import { runPython } from '$lib/pyodide';
	import { progress, saveCode } from '$lib/progress.svelte';

	let {
		id,
		code,
		lang = 'python',
		caption
	}: { id: string; code: string; lang?: string; caption?: string } = $props();

	// Seed the editable buffer from the initial prop. The content is static, so
	// capturing only the initial value is exactly what we want here.
	// svelte-ignore state_referenced_locally
	let value = $state(code);
	let ready = false;

	let output = $state('');
	let status = $state('');
	let running = $state(false);
	let hasError = $state(false);
	let ran = $state(false);
	let copied = $state(false);

	onMount(() => {
		// Restore the learner's edited code so experiments survive a refresh.
		const saved = progress.code[id];
		if (typeof saved === 'string') value = saved;
		ready = true;
	});

	let saveTimer: ReturnType<typeof setTimeout>;
	$effect(() => {
		const current = value; // track edits
		if (!ready) return;
		clearTimeout(saveTimer);
		saveTimer = setTimeout(() => saveCode(id, current), 500);
	});

	async function run() {
		running = true;
		hasError = false;
		status = 'Warming up Python (this happens once)';
		output = '';
		try {
			const result = await runPython(
				value,
				(chunk) => (output = chunk),
				(s) => (status = s)
			);
			hasError = result.error;
			if (!output) output = result.error ? '' : '(no output)';
		} catch (err) {
			output = err instanceof Error ? err.message : String(err);
			hasError = true;
		} finally {
			running = false;
			status = '';
			ran = true;
			if (ready) saveCode(id, value);
		}
	}

	function reset() {
		value = code;
		output = '';
		ran = false;
		hasError = false;
	}

	async function copy() {
		try {
			await navigator.clipboard.writeText(value);
			copied = true;
			setTimeout(() => (copied = false), 1400);
		} catch {
			// Clipboard blocked: no-op, the code is right there to select.
		}
	}
</script>

<figure class="cell">
	<div class="bar">
		<div class="dots" aria-hidden="true"><span></span><span></span><span></span></div>
		<span class="tag">live python</span>
		<div class="spacer"></div>
		<button class="ghost" onclick={copy} type="button">{copied ? 'copied' : 'copy'}</button>
		<button class="ghost" onclick={reset} type="button">reset</button>
		<button class="run" onclick={run} disabled={running} type="button">
			{#if running}
				<span class="spin" aria-hidden="true"></span> running
			{:else}
				&#9654; Run
			{/if}
		</button>
	</div>

	<CodeEditor bind:value {lang} />

	{#if running || ran}
		<div class="out" class:err={hasError} aria-live="polite">
			{#if status}
				<div class="status"><span class="spin" aria-hidden="true"></span> {status}</div>
			{/if}
			{#if output}
				<pre>{output}</pre>
			{/if}
		</div>
	{/if}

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
		border: 1px solid color-mix(in oklab, var(--color-violet-glow) 40%, transparent);
		box-shadow: 0 18px 50px -24px rgba(124, 58, 237, 0.7);
	}
	.bar {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.55rem 0.7rem;
		background: color-mix(in oklab, var(--color-plum) 80%, black);
		border-bottom: 1px solid color-mix(in oklab, var(--color-violet-glow) 30%, transparent);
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
	.run {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		font-family: var(--font-mono);
		font-size: 0.8rem;
		font-weight: 700;
		color: #05121a;
		background: linear-gradient(120deg, var(--color-cyan-pop), var(--color-lime-pop));
		border: 0;
		padding: 0.4rem 0.85rem;
		border-radius: 8px;
		cursor: pointer;
		box-shadow: 0 6px 20px -6px var(--color-cyan-pop);
	}
	.run:disabled {
		opacity: 0.7;
		cursor: progress;
	}
	.out {
		border-top: 1px dashed color-mix(in oklab, var(--color-violet-glow) 35%, transparent);
		padding: 0.75rem 1.1rem;
		background: #080413;
	}
	.out.err pre {
		color: #ff9db2;
	}
	.status {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-family: var(--font-mono);
		font-size: 0.78rem;
		color: var(--color-cyan-pop);
		margin-bottom: 0.4rem;
	}
	.out pre {
		margin: 0;
		font-family: var(--font-mono);
		font-size: 0.82rem;
		line-height: 1.5;
		color: #d4f8e8;
		white-space: pre-wrap;
		word-break: break-word;
	}
	figcaption {
		padding: 0.55rem 1.1rem 0.8rem;
		font-size: 0.78rem;
		color: #9a86bd;
		font-style: italic;
	}
	.spin {
		width: 12px;
		height: 12px;
		border-radius: 50%;
		border: 2px solid currentColor;
		border-top-color: transparent;
		display: inline-block;
		animation: spin 0.7s linear infinite;
	}
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
</style>
