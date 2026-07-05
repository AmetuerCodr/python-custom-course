<script lang="ts">
	import { paintScene, mixNoise } from '$lib/scene';

	let { fraction = 0 }: { fraction?: number } = $props();

	let canvas: HTMLCanvasElement | null = $state(null);
	let wrap: HTMLDivElement | null = $state(null);

	// Live amount of noise, read inside the animation loop. amount 1 = pure
	// static (nothing completed), amount 0 = clean (course finished).
	let amount = $derived(1 - Math.max(0, Math.min(1, fraction)));

	// Re-runs when the elements mount or when `amount` changes (rare, on lesson
	// completion). Within one run `a` is constant; the rAF loop animates grain.
	$effect(() => {
		if (!canvas || !wrap) return;
		const ctx = canvas.getContext('2d', { willReadFrequently: true });
		if (!ctx) return;

		const a = amount; // captured for this run, tracked so the effect re-runs
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		let base: ImageData;
		let out: ImageData;
		let raf = 0;

		const setup = () => {
			const rect = wrap!.getBoundingClientRect();
			// Chunky, pixelated grain: keep the buffer smaller than the display and
			// let CSS scale it up. Cheap to animate, and reads as denoising.
			const bw = Math.max(120, Math.min(440, Math.round(rect.width / 2.2)));
			const bh = Math.max(90, Math.round(bw * (rect.height / rect.width || 0.62)));
			canvas!.width = bw;
			canvas!.height = bh;
			paintScene(ctx, bw, bh);
			base = ctx.getImageData(0, 0, bw, bh);
			out = ctx.createImageData(bw, bh);
		};

		const frame = () => {
			if (a <= 0.004) {
				// Fully denoised: show the clean scene, stop churning pixels.
				ctx.putImageData(base, 0, 0);
				return;
			}
			mixNoise(base, out, a);
			ctx.putImageData(out, 0, 0);
			if (!reduced) raf = requestAnimationFrame(frame);
		};

		setup();
		frame();

		const ro = new ResizeObserver(() => {
			setup();
			cancelAnimationFrame(raf);
			frame();
		});
		ro.observe(wrap);

		return () => {
			cancelAnimationFrame(raf);
			ro.disconnect();
		};
	});
</script>

<div class="hero-canvas" bind:this={wrap}>
	<canvas bind:this={canvas} aria-hidden="true"></canvas>
	<div class="vignette" aria-hidden="true"></div>
</div>

<style>
	.hero-canvas {
		position: absolute;
		inset: 0;
		overflow: hidden;
	}
	canvas {
		width: 100%;
		height: 100%;
		display: block;
		image-rendering: auto;
		filter: saturate(1.1);
	}
	.vignette {
		position: absolute;
		inset: 0;
		background: radial-gradient(120% 90% at 30% 20%, transparent 30%, rgba(12, 4, 23, 0.75) 100%);
		pointer-events: none;
	}
</style>
