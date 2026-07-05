/**
 * Procedural "target image" for the denoising visuals plus a noise mixer. No
 * external image assets: we paint an abstract violet-to-magenta scene, then blend
 * each pixel toward random noise by an amount in 0..1. amount 1 is pure static,
 * amount 0 is the clean scene. This backs both the hero (animated grain that
 * clears as you finish lessons) and the drag-the-noise slider.
 */

/** Paint the clean target scene into the given context. */
export function paintScene(ctx: CanvasRenderingContext2D, w: number, h: number) {
	// Sky gradient.
	const sky = ctx.createLinearGradient(0, 0, 0, h);
	sky.addColorStop(0, '#1b0736');
	sky.addColorStop(0.45, '#5a1063');
	sky.addColorStop(0.7, '#c026d3');
	sky.addColorStop(1, '#ec4899');
	ctx.fillStyle = sky;
	ctx.fillRect(0, 0, w, h);

	// Glowing sun/orb sitting near the horizon.
	const cx = w * 0.68;
	const cy = h * 0.52;
	const r = Math.min(w, h) * 0.28;
	const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
	glow.addColorStop(0, 'rgba(255, 246, 224, 0.98)');
	glow.addColorStop(0.35, 'rgba(255, 209, 245, 0.85)');
	glow.addColorStop(1, 'rgba(236, 72, 153, 0)');
	ctx.fillStyle = glow;
	ctx.beginPath();
	ctx.arc(cx, cy, r, 0, Math.PI * 2);
	ctx.fill();

	// Layered hill silhouettes, back to front, darker toward the foreground.
	const layers = [
		{ base: 0.62, amp: 0.05, color: '#3a0f52', freq: 1.4, phase: 0.2 },
		{ base: 0.72, amp: 0.07, color: '#2a0940', freq: 2.1, phase: 1.1 },
		{ base: 0.84, amp: 0.06, color: '#170526', freq: 3.0, phase: 2.4 }
	];
	for (const layer of layers) {
		ctx.fillStyle = layer.color;
		ctx.beginPath();
		ctx.moveTo(0, h);
		for (let x = 0; x <= w; x += 4) {
			const t = x / w;
			const y =
				h * layer.base +
				Math.sin(t * Math.PI * 2 * layer.freq + layer.phase) * h * layer.amp;
			ctx.lineTo(x, y);
		}
		ctx.lineTo(w, h);
		ctx.closePath();
		ctx.fill();
	}
}

/**
 * Blend a clean ImageData toward per-pixel random noise by `amount` (0..1) and
 * write into `out`. Reusing buffers keeps this allocation-free per frame.
 */
export function mixNoise(base: ImageData, out: ImageData, amount: number) {
	const a = Math.max(0, Math.min(1, amount));
	const inv = 1 - a;
	const src = base.data;
	const dst = out.data;
	for (let i = 0; i < src.length; i += 4) {
		// One grayscale random value per pixel reads as film grain rather than
		// rainbow confetti, which looks more like real diffusion noise.
		const n = Math.random() * 255;
		dst[i] = src[i] * inv + n * a;
		dst[i + 1] = src[i + 1] * inv + n * a;
		dst[i + 2] = src[i + 2] * inv + n * a;
		dst[i + 3] = 255;
	}
}
