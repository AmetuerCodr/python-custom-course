<script lang="ts">
	let { q, a }: { q: string; a: string } = $props();

	let revealed = $state(false);
	let canvas: HTMLCanvasElement | null = $state(null);
	let box: HTMLDivElement | null = $state(null);
	let scratching = false;
	let moves = 0;

	function fillCover(ctx: CanvasRenderingContext2D, w: number, h: number) {
		const g = ctx.createLinearGradient(0, 0, w, h);
		g.addColorStop(0, '#3a1258');
		g.addColorStop(1, '#5a1063');
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, w, h);
		ctx.fillStyle = 'rgba(255,255,255,0.72)';
		ctx.font = '600 13px "JetBrains Mono", monospace';
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillText('scratch to reveal the answer', w / 2, h / 2);
	}

	$effect(() => {
		if (!canvas || !box || revealed) return;
		const ctx = canvas.getContext('2d', { willReadFrequently: true });
		if (!ctx) return;

		const setup = () => {
			const rect = box!.getBoundingClientRect();
			canvas!.width = Math.max(1, Math.round(rect.width));
			canvas!.height = Math.max(1, Math.round(rect.height));
			fillCover(ctx, canvas!.width, canvas!.height);
		};
		setup();
		const ro = new ResizeObserver(setup);
		ro.observe(box);
		return () => ro.disconnect();
	});

	function eraseAt(e: PointerEvent) {
		if (!canvas) return;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		const rect = canvas.getBoundingClientRect();
		const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
		const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
		ctx.globalCompositeOperation = 'destination-out';
		ctx.beginPath();
		ctx.arc(x, y, 20, 0, Math.PI * 2);
		ctx.fill();
		ctx.globalCompositeOperation = 'source-over';

		if (++moves % 6 === 0 && erasedFraction(ctx) > 0.5) revealed = true;
	}

	function erasedFraction(ctx: CanvasRenderingContext2D): number {
		if (!canvas) return 0;
		const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
		let clear = 0;
		// Sample every 40th pixel's alpha for speed.
		for (let i = 3; i < data.length; i += 160) {
			if (data[i] === 0) clear++;
		}
		const sampled = Math.ceil(data.length / 160);
		return clear / sampled;
	}

	function down(e: PointerEvent) {
		scratching = true;
		(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
		eraseAt(e);
	}
	function move(e: PointerEvent) {
		if (scratching) eraseAt(e);
	}
	function up() {
		scratching = false;
	}
</script>

<div class="check">
	<div class="q"><span class="lbl">check</span>{q}</div>

	<div class="answer-box" bind:this={box}>
		<div class="answer" class:revealed>{a}</div>
		{#if !revealed}
			<canvas
				bind:this={canvas}
				onpointerdown={down}
				onpointermove={move}
				onpointerup={up}
				onpointercancel={up}
			></canvas>
			<button class="reveal-btn" onclick={() => (revealed = true)} type="button">
				reveal
			</button>
		{/if}
	</div>
</div>

<style>
	.check {
		margin: 0 0 1.4rem;
		border-radius: 14px;
		padding: 1rem 1.1rem;
		background: color-mix(in oklab, var(--color-plum) 55%, transparent);
		border: 1px solid color-mix(in oklab, var(--color-violet-glow) 30%, transparent);
	}
	.q {
		font-weight: 600;
		color: #f2ecff;
		margin-bottom: 0.7rem;
		line-height: 1.5;
	}
	.lbl {
		display: inline-block;
		font-family: var(--font-mono);
		font-size: 0.6rem;
		letter-spacing: 0.15em;
		text-transform: uppercase;
		color: #06121a;
		background: var(--color-cyan-pop);
		padding: 0.12rem 0.45rem;
		border-radius: 999px;
		margin-right: 0.6rem;
		vertical-align: middle;
		font-weight: 700;
	}
	.answer-box {
		position: relative;
		border-radius: 10px;
		overflow: hidden;
	}
	.answer {
		padding: 0.85rem 0.95rem;
		font-size: 0.92rem;
		line-height: 1.55;
		color: #d8f7ea;
		background: #0b0518;
		border-radius: 10px;
	}
	.answer.revealed {
		animation: pop 0.35s ease;
	}
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		cursor: crosshair;
		touch-action: none;
		border-radius: 10px;
	}
	.reveal-btn {
		position: absolute;
		right: 0.5rem;
		bottom: 0.5rem;
		font-family: var(--font-mono);
		font-size: 0.7rem;
		color: #06121a;
		background: var(--color-lime-pop);
		border: 0;
		padding: 0.25rem 0.6rem;
		border-radius: 7px;
		cursor: pointer;
		font-weight: 700;
	}
	@keyframes pop {
		from {
			transform: scale(0.98);
			opacity: 0.4;
		}
		to {
			transform: scale(1);
			opacity: 1;
		}
	}
</style>
