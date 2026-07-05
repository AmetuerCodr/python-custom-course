<script lang="ts">
	import { paintScene, mixNoise } from '$lib/scene';

	let { caption }: { caption?: string } = $props();

	// 0 = pure noise (left), 1 = clean image (right).
	let value = $state(0.5);

	let canvas: HTMLCanvasElement | null = $state(null);
	let wrap: HTMLDivElement | null = $state(null);

	let ctx: CanvasRenderingContext2D | null = null;
	let base: ImageData | null = null;
	let out: ImageData | null = null;

	function draw() {
		if (!ctx || !base || !out) return;
		mixNoise(base, out, 1 - value);
		ctx.putImageData(out, 0, 0);
	}

	$effect(() => {
		if (!canvas || !wrap) return;
		ctx = canvas.getContext('2d', { willReadFrequently: true });
		if (!ctx) return;

		const setup = () => {
			const rect = wrap!.getBoundingClientRect();
			const bw = Math.max(160, Math.min(520, Math.round(rect.width)));
			const bh = Math.round(bw * 0.6);
			canvas!.width = bw;
			canvas!.height = bh;
			paintScene(ctx!, bw, bh);
			base = ctx!.getImageData(0, 0, bw, bh);
			out = ctx!.createImageData(bw, bh);
			draw();
		};

		setup();
		const ro = new ResizeObserver(setup);
		ro.observe(wrap);
		return () => ro.disconnect();
	});

	// Redraw whenever the learner scrubs.
	$effect(() => {
		value;
		draw();
	});

	const label = $derived(
		value < 0.2
			? 'pure noise (the forward process end)'
			: value > 0.85
				? 'clean image (the reverse process end)'
				: 'mid-denoise, a partially formed image'
	);
</script>

<figure class="slider-cell">
	<div class="frame" bind:this={wrap}>
		<canvas bind:this={canvas}></canvas>
		<div class="readout" aria-hidden="true">t = {Math.round((1 - value) * 1000)}</div>
	</div>

	<div class="control">
		<span class="end left">noise</span>
		<input
			type="range"
			min="0"
			max="1"
			step="0.01"
			bind:value
			aria-label="Denoising amount, drag left for noise and right for a clean image"
			style="--pct: {value * 100}%"
		/>
		<span class="end right">clean</span>
	</div>
	<p class="state">{label}</p>

	{#if caption}
		<figcaption>{caption}</figcaption>
	{/if}
</figure>

<style>
	.slider-cell {
		margin: 0 0 1.5rem;
	}
	.frame {
		position: relative;
		border-radius: 16px;
		overflow: hidden;
		border: 1px solid color-mix(in oklab, var(--color-hotpink) 45%, transparent);
		box-shadow: 0 24px 60px -30px var(--color-magenta);
		line-height: 0;
	}
	canvas {
		width: 100%;
		height: auto;
		display: block;
	}
	.readout {
		position: absolute;
		top: 0.6rem;
		right: 0.7rem;
		font-family: var(--font-mono);
		font-size: 0.72rem;
		color: #fff;
		background: rgba(12, 4, 23, 0.6);
		padding: 0.15rem 0.5rem;
		border-radius: 999px;
		backdrop-filter: blur(4px);
	}
	.control {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-top: 0.9rem;
	}
	.end {
		font-family: var(--font-mono);
		font-size: 0.72rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: #a78bce;
		flex-shrink: 0;
	}
	input[type='range'] {
		-webkit-appearance: none;
		appearance: none;
		flex: 1;
		height: 14px;
		border-radius: 999px;
		background: linear-gradient(
			90deg,
			var(--color-cyan-pop) 0%,
			var(--color-hotpink) var(--pct),
			#2a1740 var(--pct),
			#2a1740 100%
		);
		cursor: grab;
		outline-offset: 4px;
	}
	input[type='range']:active {
		cursor: grabbing;
	}
	input[type='range']::-webkit-slider-thumb {
		-webkit-appearance: none;
		width: 30px;
		height: 30px;
		border-radius: 50%;
		background: radial-gradient(circle at 35% 30%, #fff, var(--color-lime-pop));
		border: 3px solid #0c0417;
		box-shadow: 0 4px 18px -4px var(--color-lime-pop);
		cursor: grab;
	}
	input[type='range']::-moz-range-thumb {
		width: 30px;
		height: 30px;
		border-radius: 50%;
		background: radial-gradient(circle at 35% 30%, #fff, var(--color-lime-pop));
		border: 3px solid #0c0417;
		box-shadow: 0 4px 18px -4px var(--color-lime-pop);
		cursor: grab;
	}
	.state {
		margin: 0.6rem 0 0;
		font-size: 0.82rem;
		color: #c5b4e2;
		text-align: center;
		font-family: var(--font-mono);
	}
	figcaption {
		margin-top: 0.5rem;
		font-size: 0.78rem;
		color: #9a86bd;
		font-style: italic;
		text-align: center;
	}
</style>
