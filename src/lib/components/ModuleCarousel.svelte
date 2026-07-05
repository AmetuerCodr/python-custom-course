<script lang="ts">
	import { modules } from '$lib/content/course';
	import { progress } from '$lib/progress.svelte';

	let track: HTMLDivElement | null = $state(null);

	let down = false;
	let startX = 0;
	let startScroll = 0;
	let moved = 0;

	function pointerDown(e: PointerEvent) {
		if (!track) return;
		down = true;
		moved = 0;
		startX = e.clientX;
		startScroll = track.scrollLeft;
	}
	function pointerMove(e: PointerEvent) {
		if (!down || !track) return;
		const dx = e.clientX - startX;
		moved = Math.max(moved, Math.abs(dx));
		track.scrollLeft = startScroll - dx;
	}
	function pointerUp() {
		down = false;
	}
	function onClickCapture(e: MouseEvent) {
		// Suppress navigation if the pointer was dragging the carousel.
		if (moved > 8) {
			e.preventDefault();
			e.stopPropagation();
		}
	}

	function nudge(dir: number) {
		track?.scrollBy({ left: dir * 320, behavior: 'smooth' });
	}

	function completedIn(id: string): number {
		const mod = modules.find((m) => m.id === id);
		if (!mod) return 0;
		return mod.lessons.filter((l) => progress.completed[l.id]).length;
	}
</script>

<div class="carousel">
	<div class="rail-head">
		<h2 class="rail-title">The modules</h2>
		<div class="arrows">
			<button onclick={() => nudge(-1)} aria-label="Scroll modules left" type="button">‹</button>
			<button onclick={() => nudge(1)} aria-label="Scroll modules right" type="button">›</button>
		</div>
	</div>

	<div
		class="track"
		bind:this={track}
		role="group"
		aria-label="Course modules, drag or scroll to browse"
		onpointerdown={pointerDown}
		onpointermove={pointerMove}
		onpointerup={pointerUp}
		onpointercancel={pointerUp}
		onpointerleave={pointerUp}
		onclickcapture={onClickCapture}
	>
		{#each modules as mod, i (mod.id)}
			{@const done = completedIn(mod.id)}
			{@const total = mod.lessons.length}
			{@const complete = done === total && total > 0}
			<a
				class="card"
				class:complete
				href={`/module/${mod.id}/`}
				style="--hue: {i * 26}"
			>
				<div class="top">
					<span class="num">{mod.number}</span>
					<span class="tag">{mod.tag}</span>
				</div>
				<h3 class="title">{mod.title}</h3>
				<p class="blurb">{mod.blurb}</p>
				<div class="foot">
					<div class="mini">
						<div class="mini-fill" style="width: {total ? (done / total) * 100 : 0}%"></div>
					</div>
					<span class="count">
						{#if complete}
							&#10003; done
						{:else}
							{done}/{total}
						{/if}
					</span>
				</div>
			</a>
		{/each}
	</div>
</div>

<style>
	.carousel {
		margin: 0;
	}
	.rail-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 1.1rem;
	}
	.rail-title {
		font-family: var(--font-display);
		font-weight: 800;
		font-size: clamp(1.5rem, 4vw, 2.2rem);
		color: #fbefff;
	}
	.arrows {
		display: flex;
		gap: 0.5rem;
	}
	.arrows button {
		width: 42px;
		height: 42px;
		border-radius: 50%;
		border: 1px solid color-mix(in oklab, var(--color-violet-glow) 50%, transparent);
		background: color-mix(in oklab, var(--color-plum) 70%, transparent);
		color: #fff;
		font-size: 1.4rem;
		line-height: 1;
		cursor: pointer;
		transition: transform 0.15s ease, background 0.15s ease;
	}
	.arrows button:hover {
		background: var(--color-violet-glow);
		transform: translateY(-2px);
	}

	.track {
		display: flex;
		gap: 1.1rem;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		padding: 0.4rem 0.2rem 1.5rem;
		cursor: grab;
		scrollbar-width: none;
	}
	.track::-webkit-scrollbar {
		display: none;
	}
	.track:active {
		cursor: grabbing;
	}

	.card {
		scroll-snap-align: start;
		flex: 0 0 300px;
		display: flex;
		flex-direction: column;
		min-height: 260px;
		padding: 1.3rem;
		border-radius: 20px;
		text-decoration: none;
		background:
			linear-gradient(
				165deg,
				hsl(calc(280 + var(--hue) * 1) 70% 20%) 0%,
				hsl(calc(315 + var(--hue) * 1) 65% 14%) 100%
			);
		border: 1px solid color-mix(in oklab, var(--color-hotpink) 30%, transparent);
		box-shadow: 0 22px 50px -30px rgba(0, 0, 0, 0.9);
		transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
		user-select: none;
	}
	.card:hover {
		transform: translateY(-6px);
		border-color: var(--color-hotpink);
		box-shadow: 0 30px 60px -28px var(--color-magenta);
	}
	.card.complete {
		border-color: color-mix(in oklab, var(--color-lime-pop) 60%, transparent);
	}
	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 0.6rem;
	}
	.num {
		font-family: var(--font-display);
		font-weight: 800;
		font-size: 3rem;
		line-height: 1;
		color: transparent;
		background: linear-gradient(120deg, #fff, var(--color-fuchsia-glow));
		-webkit-background-clip: text;
		background-clip: text;
		opacity: 0.95;
	}
	.tag {
		font-family: var(--font-mono);
		font-size: 0.62rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: #fff;
		background: rgba(255, 255, 255, 0.14);
		padding: 0.2rem 0.55rem;
		border-radius: 999px;
	}
	.title {
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1.25rem;
		line-height: 1.15;
		color: #fff;
		margin-bottom: 0.5rem;
	}
	.blurb {
		font-size: 0.86rem;
		line-height: 1.5;
		color: #e7d9f7;
		opacity: 0.85;
		flex: 1;
	}
	.foot {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		margin-top: 1rem;
	}
	.mini {
		flex: 1;
		height: 6px;
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.16);
		overflow: hidden;
	}
	.mini-fill {
		height: 100%;
		border-radius: 999px;
		background: linear-gradient(90deg, var(--color-cyan-pop), var(--color-lime-pop));
		transition: width 0.4s ease;
	}
	.count {
		font-family: var(--font-mono);
		font-size: 0.74rem;
		color: #d9c9f2;
		min-width: 3rem;
		text-align: right;
	}
</style>
