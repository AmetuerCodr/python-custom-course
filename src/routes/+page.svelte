<script lang="ts">
	import { onMount } from 'svelte';
	import DenoiseHero from '$lib/components/DenoiseHero.svelte';
	import ModuleCarousel from '$lib/components/ModuleCarousel.svelte';
	import { modules, flatLessons, totalLessons } from '$lib/content/course';
	import { progress, overallFraction, completedCount } from '$lib/progress.svelte';

	let mounted = $state(false);
	onMount(() => (mounted = true));

	const fraction = $derived(mounted ? overallFraction() : 0);
	const pct = $derived(Math.round(fraction * 100));
	const done = $derived(mounted ? completedCount() : 0);

	// Resume: map the last lesson id back to its module.
	const resume = $derived.by(() => {
		if (!mounted || !progress.last) return null;
		const hit = flatLessons.find((f) => f.lesson.id === progress.last);
		if (!hit) return null;
		return {
			href: `/module/${hit.moduleId}/#${hit.lesson.id}`,
			title: hit.lesson.title
		};
	});

	const facts = [
		{ n: '13', l: 'modules' },
		{ n: String(totalLessons), l: 'lessons' },
		{ n: '~1', l: 'day' },
		{ n: 'MPS', l: 'on your M2' }
	];
</script>

<svelte:head>
	<title>Python for Image Gen: relearn Python, build a diffusion model</title>
</svelte:head>

<section class="hero">
	<DenoiseHero {fraction} />

	<div class="hero-inner">
		<span class="eyebrow">from JavaScript and Rust, back into Python</span>
		<h1 class="headline">
			Relearn Python.<br />
			<span class="text-gradient">Then make images.</span>
		</h1>
		<p class="lede">
			A one-day, hands-on course that bridges from the JavaScript and Rust you know, kills the
			"Python is slow" myth with a stopwatch, and lands you training a diffusion model and running
			Stable Diffusion on your own MacBook Air.
		</p>

		<div class="cta">
			<a class="btn primary" href="/module/why-python/">Start the course &#8594;</a>
			{#if resume}
				<a class="btn ghost" href={resume.href}>Resume: {resume.title}</a>
			{/if}
		</div>

		<div class="hero-note">
			<div class="mini-bar"><div class="mini-fill" style="width: {pct}%"></div></div>
			<span class="font-mono"
				>{#if done > 0}{pct}% denoised, {done}/{totalLessons} done{:else}the hero is pure noise until
					you begin{/if}</span
			>
		</div>
	</div>

	<div class="grain" aria-hidden="true"></div>
</section>

<section class="band">
	<div class="facts">
		{#each facts as f (f.l)}
			<div class="fact">
				<span class="fn">{f.n}</span>
				<span class="fl">{f.l}</span>
			</div>
		{/each}
	</div>
</section>

<section class="reframe">
	<div class="reframe-card">
		<span class="rf-tag">the reframe</span>
		<h2>Python is the conductor. The orchestra is compiled.</h2>
		<p>
			You left Python because it felt slow. In machine learning that instinct aims at the wrong
			layer. Python orchestrates: it says build this tensor, run that layer, take a step. The
			billions of multiply-adds run in compiled C++ and Metal kernels on your GPU. Writing
			<code>tensor + tensor</code> executes at native speed. Module 8 proves it with a timed race you
			run in your browser.
		</p>
		<a class="btn small" href="/module/why-python/">See why &#8594;</a>
	</div>
</section>

<section class="rail">
	<ModuleCarousel />
</section>

<section class="path">
	<h2 class="path-title">The whole arc</h2>
	<div class="steps">
		{#each modules as m, i (m.id)}
			<a class="step" href={`/module/${m.id}/`}>
				<span class="step-num">{m.number}</span>
				<span class="step-title">{m.title}</span>
				<span class="step-arrow" aria-hidden="true">&#8594;</span>
			</a>
			{#if i < modules.length - 1}<span class="step-sep" aria-hidden="true"></span>{/if}
		{/each}
	</div>
</section>

<style>
	.hero {
		position: relative;
		min-height: min(82vh, 720px);
		display: flex;
		align-items: center;
		overflow: hidden;
		padding: 4rem clamp(1rem, 5vw, 3rem);
	}
	.hero-inner {
		position: relative;
		z-index: 2;
		max-width: 42rem;
	}
	.eyebrow {
		display: inline-block;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		letter-spacing: 0.15em;
		text-transform: uppercase;
		color: var(--color-cyan-pop);
		margin-bottom: 1rem;
		padding: 0.3rem 0.7rem;
		border: 1px solid color-mix(in oklab, var(--color-cyan-pop) 40%, transparent);
		border-radius: 999px;
		background: rgba(12, 4, 23, 0.4);
	}
	.headline {
		font-family: var(--font-display);
		font-weight: 800;
		font-size: clamp(2.6rem, 8vw, 5.2rem);
		line-height: 0.98;
		letter-spacing: -0.03em;
		color: #fff;
		margin-bottom: 1.2rem;
		text-shadow: 0 8px 40px rgba(12, 4, 23, 0.8);
	}
	.lede {
		font-size: clamp(1rem, 2vw, 1.2rem);
		line-height: 1.6;
		color: #e7dcf6;
		max-width: 38rem;
		margin-bottom: 1.8rem;
		text-shadow: 0 2px 20px rgba(12, 4, 23, 0.9);
	}
	.cta {
		display: flex;
		gap: 0.8rem;
		flex-wrap: wrap;
		margin-bottom: 1.5rem;
	}
	.btn {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1rem;
		text-decoration: none;
		padding: 0.85rem 1.5rem;
		border-radius: 12px;
		transition: transform 0.15s ease, box-shadow 0.15s ease;
	}
	.btn.primary {
		color: #06121a;
		background: linear-gradient(120deg, var(--color-cyan-pop), var(--color-lime-pop));
		box-shadow: 0 12px 34px -10px var(--color-cyan-pop);
	}
	.btn.primary:hover {
		transform: translateY(-3px);
		box-shadow: 0 20px 44px -12px var(--color-cyan-pop);
	}
	.btn.ghost {
		color: #fff;
		background: rgba(255, 255, 255, 0.08);
		border: 1px solid color-mix(in oklab, var(--color-hotpink) 45%, transparent);
	}
	.btn.ghost:hover {
		transform: translateY(-3px);
		border-color: var(--color-hotpink);
	}
	.btn.small {
		font-size: 0.9rem;
		padding: 0.6rem 1.1rem;
		color: #fff;
		background: rgba(255, 255, 255, 0.08);
		border: 1px solid color-mix(in oklab, var(--color-cyan-pop) 40%, transparent);
	}
	.hero-note {
		display: flex;
		align-items: center;
		gap: 0.8rem;
		font-size: 0.82rem;
		color: #c9b6e6;
	}
	.mini-bar {
		width: 130px;
		height: 6px;
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.15);
		overflow: hidden;
	}
	.mini-fill {
		height: 100%;
		background: linear-gradient(90deg, var(--color-cyan-pop), var(--color-fuchsia-glow));
		transition: width 0.5s ease;
	}

	.band {
		padding: 0 clamp(1rem, 5vw, 3rem);
	}
	.facts {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 1rem;
		max-width: 60rem;
		margin: -1.5rem auto 0;
		padding: 1.4rem 1.6rem;
		border-radius: 18px;
		background: color-mix(in oklab, var(--color-plum) 70%, transparent);
		border: 1px solid color-mix(in oklab, var(--color-violet-glow) 30%, transparent);
		backdrop-filter: blur(8px);
		position: relative;
		z-index: 3;
	}
	.fact {
		text-align: center;
	}
	.fn {
		display: block;
		font-family: var(--font-display);
		font-weight: 800;
		font-size: clamp(1.4rem, 4vw, 2.2rem);
		color: transparent;
		background: linear-gradient(120deg, #fff, var(--color-fuchsia-glow));
		-webkit-background-clip: text;
		background-clip: text;
	}
	.fl {
		font-family: var(--font-mono);
		font-size: 0.72rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: #a892c9;
	}

	.reframe {
		padding: 4rem clamp(1rem, 5vw, 3rem) 2rem;
	}
	.reframe-card {
		max-width: 60rem;
		margin: 0 auto;
		padding: 2.2rem clamp(1.4rem, 4vw, 2.6rem);
		border-radius: 22px;
		background:
			radial-gradient(120% 140% at 100% 0%, color-mix(in oklab, var(--color-magenta) 30%, transparent), transparent 55%),
			linear-gradient(160deg, #1c0b36, #120722);
		border: 1px solid color-mix(in oklab, var(--color-lime-pop) 30%, transparent);
	}
	.rf-tag {
		font-family: var(--font-mono);
		font-size: 0.68rem;
		letter-spacing: 0.15em;
		text-transform: uppercase;
		color: #06121a;
		background: var(--color-lime-pop);
		padding: 0.2rem 0.6rem;
		border-radius: 999px;
		font-weight: 700;
	}
	.reframe-card h2 {
		font-family: var(--font-display);
		font-weight: 800;
		font-size: clamp(1.6rem, 4.5vw, 2.6rem);
		line-height: 1.05;
		color: #fff;
		margin: 1rem 0 0.9rem;
	}
	.reframe-card p {
		font-size: 1.02rem;
		line-height: 1.7;
		color: #ddd0f0;
		margin-bottom: 1.3rem;
		max-width: 46rem;
	}
	.reframe-card code {
		font-family: var(--font-mono);
		font-size: 0.9em;
		background: color-mix(in oklab, var(--color-violet-glow) 30%, transparent);
		color: #ffd9f6;
		padding: 0.1em 0.4em;
		border-radius: 5px;
	}

	.rail {
		padding: 2rem clamp(1rem, 5vw, 3rem);
	}

	.path {
		padding: 2rem clamp(1rem, 5vw, 3rem) 4rem;
		max-width: 62rem;
		margin: 0 auto;
	}
	.path-title {
		font-family: var(--font-display);
		font-weight: 800;
		font-size: clamp(1.5rem, 4vw, 2.2rem);
		color: #fbefff;
		margin-bottom: 1.4rem;
	}
	.steps {
		display: flex;
		flex-direction: column;
		gap: 0;
	}
	.step {
		display: flex;
		align-items: center;
		gap: 1rem;
		padding: 0.85rem 1rem;
		border-radius: 12px;
		text-decoration: none;
		color: #e6dbf5;
		transition: background 0.15s ease, transform 0.15s ease;
	}
	.step:hover {
		background: color-mix(in oklab, var(--color-violet-glow) 22%, transparent);
		transform: translateX(4px);
	}
	.step-num {
		font-family: var(--font-mono);
		font-size: 0.9rem;
		color: var(--color-cyan-pop);
		width: 2rem;
	}
	.step-title {
		font-family: var(--font-display);
		font-weight: 600;
		font-size: 1.05rem;
		flex: 1;
	}
	.step-arrow {
		opacity: 0;
		color: var(--color-hotpink);
		transition: opacity 0.15s ease;
	}
	.step:hover .step-arrow {
		opacity: 1;
	}
	.step-sep {
		height: 1px;
		background: color-mix(in oklab, var(--color-violet-glow) 18%, transparent);
		margin: 0 1rem;
	}

	@media (max-width: 560px) {
		.facts {
			grid-template-columns: repeat(2, 1fr);
		}
	}
</style>
