<script lang="ts">
	import type { Lesson } from '$lib/content/types';
	import { inlineHtml } from '$lib/inline';
	import CodeCell from './CodeCell.svelte';
	import StaticCode from './StaticCode.svelte';
	import FlipCard from './FlipCard.svelte';
	import RevealAnswer from './RevealAnswer.svelte';
	import NoiseSlider from './NoiseSlider.svelte';

	let { lesson }: { lesson: Lesson } = $props();

	const toneIcon: Record<string, string> = {
		myth: '⚡', // lightning: the myth-busting reframes
		info: '◈', // diamond
		warn: '⚠', // warning
		tip: '✦' // sparkle
	};
</script>

<div class="lesson-body">
	{#each lesson.blocks as block, i (i)}
		{#if block.kind === 'p'}
			<!-- eslint-disable-next-line svelte/no-at-html-tags -->
			<p class="prose">{@html inlineHtml(block.text)}</p>
		{:else if block.kind === 'h'}
			<h3 class="sub">{block.text}</h3>
		{:else if block.kind === 'list'}
			{#if block.ordered}
				<ol class="list ordered">
					{#each block.items as item, j (j)}
						<!-- eslint-disable-next-line svelte/no-at-html-tags -->
						<li>{@html inlineHtml(item)}</li>
					{/each}
				</ol>
			{:else}
				<ul class="list">
					{#each block.items as item, j (j)}
						<!-- eslint-disable-next-line svelte/no-at-html-tags -->
						<li>{@html inlineHtml(item)}</li>
					{/each}
				</ul>
			{/if}
		{:else if block.kind === 'callout'}
			<aside class="callout {block.tone}">
				<span class="ic" aria-hidden="true">{toneIcon[block.tone]}</span>
				<div>
					{#if block.title}<div class="ct">{block.title}</div>{/if}
					<!-- eslint-disable-next-line svelte/no-at-html-tags -->
					<p>{@html inlineHtml(block.text)}</p>
				</div>
			</aside>
		{:else if block.kind === 'bridge'}
			<FlipCard title={block.title} js={block.js} py={block.py} note={block.note} />
		{:else if block.kind === 'code'}
			{#if block.run}
				<CodeCell
					id={`${lesson.id}#${i}`}
					code={block.code}
					lang={block.lang}
					caption={block.caption}
				/>
			{:else}
				<StaticCode
					code={block.code}
					lang={block.lang}
					mac={block.mac}
					caption={block.caption}
				/>
			{/if}
		{:else if block.kind === 'check'}
			<RevealAnswer q={block.q} a={block.a} />
		{:else if block.kind === 'noise'}
			<NoiseSlider caption={block.caption} />
		{/if}
	{/each}
</div>

<style>
	.lesson-body {
		max-width: 44rem;
	}
	.prose {
		font-size: 1.02rem;
		line-height: 1.72;
		color: #ded4f0;
		margin: 0 0 1.15rem;
	}
	.prose :global(.inline-code) {
		font-family: var(--font-mono);
		font-size: 0.86em;
		background: color-mix(in oklab, var(--color-violet-glow) 24%, transparent);
		color: #ffd9f6;
		padding: 0.08em 0.4em;
		border-radius: 5px;
		white-space: nowrap;
	}
	.prose :global(strong) {
		color: #fff;
		font-weight: 700;
	}
	.sub {
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1.35rem;
		color: #fbefff;
		margin: 1.8rem 0 0.8rem;
	}
	.list {
		margin: 0 0 1.2rem;
		padding-left: 1.3rem;
		color: #ded4f0;
		line-height: 1.7;
	}
	.list li {
		margin-bottom: 0.5rem;
	}
	.list :global(.inline-code) {
		font-family: var(--font-mono);
		font-size: 0.86em;
		background: color-mix(in oklab, var(--color-violet-glow) 24%, transparent);
		color: #ffd9f6;
		padding: 0.08em 0.4em;
		border-radius: 5px;
	}
	.list :global(strong) {
		color: #fff;
	}
	ol.ordered {
		list-style: decimal;
	}
	ol.ordered li::marker {
		color: var(--color-cyan-pop);
		font-family: var(--font-mono);
		font-weight: 700;
	}
	ul.list li::marker {
		color: var(--color-hotpink);
	}

	.callout {
		display: flex;
		gap: 0.8rem;
		margin: 0 0 1.4rem;
		padding: 0.95rem 1.1rem;
		border-radius: 12px;
		border: 1px solid transparent;
		background: color-mix(in oklab, var(--color-plum) 55%, transparent);
	}
	.callout .ic {
		font-size: 1.1rem;
		line-height: 1.6;
		flex-shrink: 0;
	}
	.callout p {
		margin: 0;
		line-height: 1.6;
		color: #e4dcf3;
		font-size: 0.96rem;
	}
	.callout :global(.inline-code) {
		font-family: var(--font-mono);
		font-size: 0.86em;
		color: #ffd9f6;
	}
	.callout :global(strong) {
		color: #fff;
	}
	.ct {
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 0.98rem;
		margin-bottom: 0.25rem;
		color: #fff;
	}
	.callout.myth {
		border-color: color-mix(in oklab, var(--color-lime-pop) 55%, transparent);
		background: color-mix(in oklab, var(--color-lime-pop) 12%, var(--color-ink));
	}
	.callout.myth .ic {
		color: var(--color-lime-pop);
	}
	.callout.info {
		border-color: color-mix(in oklab, var(--color-cyan-pop) 45%, transparent);
		background: color-mix(in oklab, var(--color-cyan-pop) 10%, var(--color-ink));
	}
	.callout.info .ic {
		color: var(--color-cyan-pop);
	}
	.callout.warn {
		border-color: color-mix(in oklab, #f59e0b 55%, transparent);
		background: color-mix(in oklab, #f59e0b 10%, var(--color-ink));
	}
	.callout.warn .ic {
		color: #fbbf24;
	}
	.callout.tip {
		border-color: color-mix(in oklab, var(--color-hotpink) 50%, transparent);
		background: color-mix(in oklab, var(--color-hotpink) 10%, var(--color-ink));
	}
	.callout.tip .ic {
		color: var(--color-hotpink);
	}
</style>
