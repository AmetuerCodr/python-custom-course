<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { initProgress, overallFraction, resetProgress, completedCount } from '$lib/progress.svelte';
	import { totalLessons } from '$lib/content/course';

	let { children } = $props();

	let mounted = $state(false);
	onMount(() => {
		initProgress();
		mounted = true;
	});

	const pct = $derived(mounted ? Math.round(overallFraction() * 100) : 0);
	const done = $derived(mounted ? completedCount() : 0);

	let confirming = $state(false);
	function doReset() {
		if (confirming) {
			resetProgress();
			confirming = false;
		} else {
			confirming = true;
			setTimeout(() => (confirming = false), 2600);
		}
	}
</script>

<div class="shell">
	<header class="nav">
		<a class="brand" href="/">
			<span class="logo" aria-hidden="true"></span>
			<span class="brand-text">
				<strong>Python</strong> <span>for Image Gen</span>
			</span>
		</a>

		<div class="nav-right">
			<div class="prog" title="{done} of {totalLessons} lessons complete">
				<div class="prog-bar"><div class="prog-fill" style="width: {pct}%"></div></div>
				<span class="prog-num font-mono">{pct}%</span>
			</div>
			<button class="reset" class:confirming onclick={doReset} type="button">
				{confirming ? 'tap to confirm' : 'reset'}
			</button>
		</div>
	</header>

	<main>
		{@render children()}
	</main>

	<footer class="foot">
		<p>
			Built for a JavaScript and Rust developer relearning Python for image generation. Live Python
			runs in your browser via Pyodide. PyTorch code runs on your Mac.
		</p>
		<p class="dim">No account, no server, no tracking. Your progress lives in this browser only.</p>
	</footer>
</div>

<style>
	.shell {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}
	.nav {
		position: sticky;
		top: 0;
		z-index: 50;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.7rem clamp(1rem, 4vw, 2.5rem);
		background: color-mix(in oklab, var(--color-void) 72%, transparent);
		backdrop-filter: blur(14px);
		border-bottom: 1px solid color-mix(in oklab, var(--color-violet-glow) 25%, transparent);
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		text-decoration: none;
		color: #fff;
	}
	.logo {
		width: 28px;
		height: 28px;
		border-radius: 8px;
		background:
			radial-gradient(circle at 30% 30%, #fff, transparent 40%),
			linear-gradient(135deg, var(--color-fuchsia-glow), var(--color-magenta) 45%, var(--color-cyan-pop));
		box-shadow: 0 4px 16px -4px var(--color-magenta);
	}
	.brand-text {
		font-family: var(--font-display);
		font-size: 1.05rem;
		letter-spacing: -0.01em;
	}
	.brand-text strong {
		font-weight: 800;
	}
	.brand-text span {
		color: #c9b6e6;
		font-weight: 600;
	}
	.nav-right {
		display: flex;
		align-items: center;
		gap: 0.9rem;
	}
	.prog {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.prog-bar {
		width: clamp(70px, 18vw, 160px);
		height: 8px;
		border-radius: 999px;
		background: color-mix(in oklab, var(--color-violet-glow) 25%, #1a0b2e);
		overflow: hidden;
	}
	.prog-fill {
		height: 100%;
		border-radius: 999px;
		background: linear-gradient(90deg, var(--color-cyan-pop), var(--color-hotpink), var(--color-fuchsia-glow));
		transition: width 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.prog-num {
		font-size: 0.8rem;
		color: #d9c9f2;
		min-width: 2.6rem;
		text-align: right;
	}
	.reset {
		font-family: var(--font-mono);
		font-size: 0.72rem;
		color: #b9a7d6;
		background: transparent;
		border: 1px solid color-mix(in oklab, var(--color-violet-glow) 40%, transparent);
		padding: 0.35rem 0.65rem;
		border-radius: 8px;
		cursor: pointer;
		white-space: nowrap;
	}
	.reset:hover {
		color: #fff;
		border-color: var(--color-hotpink);
	}
	.reset.confirming {
		color: #06121a;
		background: var(--color-lime-pop);
		border-color: var(--color-lime-pop);
	}
	main {
		flex: 1;
	}
	.foot {
		padding: 2.5rem clamp(1rem, 4vw, 2.5rem) 3rem;
		border-top: 1px solid color-mix(in oklab, var(--color-violet-glow) 20%, transparent);
		margin-top: 3rem;
		max-width: 60rem;
	}
	.foot p {
		font-size: 0.86rem;
		line-height: 1.6;
		color: #b6a6d4;
		margin: 0 0 0.4rem;
	}
	.foot .dim {
		color: #7c6b9c;
	}
</style>
