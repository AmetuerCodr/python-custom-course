<script lang="ts">
	import Highlight from './Highlight.svelte';

	let {
		title,
		js,
		py,
		note
	}: { title?: string; js: string; py: string; note?: string } = $props();

	let flipped = $state(false);
	let dragging = $state(false);
	let startX = 0;
	let dx = $state(0);

	function down(e: PointerEvent) {
		dragging = true;
		startX = e.clientX;
		dx = 0;
		(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
	}
	function move(e: PointerEvent) {
		if (dragging) dx = e.clientX - startX;
	}
	function up() {
		if (!dragging) return;
		dragging = false;
		const moved = Math.abs(dx);
		// A tap or a decisive drag flips; a half-hearted drag snaps back.
		if (moved < 6 || moved > 55) flipped = !flipped;
		dx = 0;
	}
	function key(e: KeyboardEvent) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			flipped = !flipped;
		}
	}

	const rotation = $derived((flipped ? 180 : 0) + (dragging ? dx * 0.35 : 0));
</script>

<div class="bridge">
	<div class="head">
		<span class="pill">bridge</span>
		<span class="title">{title ?? 'JavaScript to Python'}</span>
		<span class="hint" aria-hidden="true">click or drag to flip</span>
	</div>

	<div
		class="scene"
		role="button"
		tabindex="0"
		aria-pressed={flipped}
		aria-label={flipped ? 'Showing Python. Activate to show JavaScript.' : 'Showing JavaScript. Activate to show Python.'}
		onpointerdown={down}
		onpointermove={move}
		onpointerup={up}
		onpointercancel={up}
		onkeydown={key}
	>
		<div class="card" class:dragging style="transform: rotateY({rotation}deg)">
			<div class="face front">
				<div class="lang js">JavaScript / TypeScript</div>
				<div class="code"><Highlight code={js} lang="js" /></div>
			</div>
			<div class="face back">
				<div class="lang py">Python</div>
				<div class="code"><Highlight code={py} lang="python" /></div>
			</div>
		</div>
	</div>

	{#if note}
		<p class="note">{note}</p>
	{/if}
</div>

<style>
	.bridge {
		margin: 0 0 1.4rem;
	}
	.head {
		display: flex;
		align-items: baseline;
		gap: 0.6rem;
		margin-bottom: 0.6rem;
		flex-wrap: wrap;
	}
	.pill {
		font-family: var(--font-mono);
		font-size: 0.62rem;
		letter-spacing: 0.15em;
		text-transform: uppercase;
		color: #06121a;
		background: var(--color-lime-pop);
		padding: 0.15rem 0.5rem;
		border-radius: 999px;
		font-weight: 700;
	}
	.title {
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1.05rem;
		color: #f3ecff;
	}
	.hint {
		margin-left: auto;
		font-size: 0.72rem;
		color: #8f7bb4;
	}

	.scene {
		perspective: 1400px;
		cursor: grab;
		display: block;
		outline-offset: 4px;
	}
	.scene:active {
		cursor: grabbing;
	}

	.card {
		position: relative;
		display: grid;
		transform-style: preserve-3d;
		transition: transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
		will-change: transform;
	}
	.card.dragging {
		transition: none;
	}

	.face {
		grid-area: 1 / 1;
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
		border-radius: 14px;
		overflow: hidden;
		border: 1px solid color-mix(in oklab, var(--color-violet-glow) 40%, transparent);
	}
	.front {
		background: linear-gradient(160deg, #171033 0%, #0e0a22 100%);
	}
	.back {
		transform: rotateY(180deg);
		background: linear-gradient(160deg, #2a0f3d 0%, #150a26 100%);
		border-color: color-mix(in oklab, var(--color-hotpink) 45%, transparent);
	}
	.lang {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		padding: 0.5rem 1rem;
		border-bottom: 1px solid color-mix(in oklab, white 8%, transparent);
	}
	.lang.js {
		color: #f7df1e;
	}
	.lang.py {
		color: var(--color-cyan-pop);
	}
	.code {
		padding: 1rem 1.1rem;
		overflow-x: auto;
		min-height: 2rem;
	}
	.note {
		margin: 0.7rem 0 0;
		font-size: 0.86rem;
		line-height: 1.5;
		color: #b6a6d4;
		border-left: 2px solid var(--color-hotpink);
		padding-left: 0.8rem;
	}
</style>
