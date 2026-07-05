<script lang="ts">
	import { onMount } from 'svelte';
	import LessonRenderer from '$lib/components/LessonRenderer.svelte';
	import { modules, moduleIndex } from '$lib/content/course';
	import { progress, setLessonDone, setLast } from '$lib/progress.svelte';

	let { data } = $props();
	const mod = $derived(data.module);
	const idx = $derived(moduleIndex(mod.id));
	const prev = $derived(idx > 0 ? modules[idx - 1] : null);
	const next = $derived(idx < modules.length - 1 ? modules[idx + 1] : null);

	const doneCount = $derived(mod.lessons.filter((l) => progress.completed[l.id]).length);
	const allDone = $derived(doneCount === mod.lessons.length);

	let sections: HTMLElement[] = [];

	onMount(() => {
		// Track the most recently viewed lesson for the home-screen resume action.
		const observer = new IntersectionObserver(
			(entries) => {
				for (const e of entries) {
					if (e.isIntersecting && e.target instanceof HTMLElement && e.target.dataset.lesson) {
						setLast(e.target.dataset.lesson);
					}
				}
			},
			{ rootMargin: '-30% 0px -55% 0px', threshold: 0 }
		);
		for (const s of sections) observer.observe(s);

		// Honor a #lesson-id hash arriving from the resume button.
		if (location.hash) {
			const el = document.getElementById(location.hash.slice(1));
			el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
		}
		return () => observer.disconnect();
	});

	function toggle(id: string) {
		setLessonDone(id, !progress.completed[id]);
	}
</script>

<svelte:head>
	<title>{mod.number} {mod.title} :: Python for Image Gen</title>
</svelte:head>

<article class="module">
	<header class="mhead">
		<a class="back" href="/">&#8592; all modules</a>
		<div class="mtop">
			<span class="mnum">{mod.number}</span>
			<div>
				<span class="mtag">{mod.tag}</span>
				<h1>{mod.title}</h1>
			</div>
		</div>
		<p class="mblurb">{mod.blurb}</p>
		<div class="mprog">
			<div class="mprog-bar">
				<div
					class="mprog-fill"
					style="width: {mod.lessons.length ? (doneCount / mod.lessons.length) * 100 : 0}%"
				></div>
			</div>
			<span class="font-mono">{doneCount}/{mod.lessons.length} lessons</span>
		</div>
	</header>

	{#each mod.lessons as lesson, i (lesson.id)}
		<section
			class="lesson"
			id={lesson.id}
			data-lesson={lesson.id}
			bind:this={sections[i]}
		>
			<div class="lhead">
				<span class="lindex font-mono">{mod.number}.{i + 1}</span>
				<h2>{lesson.title}</h2>
			</div>

			<LessonRenderer {lesson} />

			<button
				class="complete"
				class:done={progress.completed[lesson.id]}
				onclick={() => toggle(lesson.id)}
				type="button"
			>
				{#if progress.completed[lesson.id]}
					&#10003; completed, one notch denoised
				{:else}
					Mark this lesson complete
				{/if}
			</button>
		</section>
	{/each}

	{#if allDone}
		<div class="celebrate">
			<span class="spark" aria-hidden="true">✦</span>
			Module {mod.number} complete. The hero just got a little clearer.
		</div>
	{/if}

	<nav class="mnav">
		{#if prev}
			<a class="mnav-btn prev" href={`/module/${prev.id}/`}>
				<span class="dir">&#8592; previous</span>
				<span class="name">{prev.number} {prev.title}</span>
			</a>
		{:else}
			<span></span>
		{/if}
		{#if next}
			<a class="mnav-btn next" href={`/module/${next.id}/`}>
				<span class="dir">next &#8594;</span>
				<span class="name">{next.number} {next.title}</span>
			</a>
		{:else}
			<a class="mnav-btn next finish" href="/">
				<span class="dir">done &#8594;</span>
				<span class="name">Back to the home screen</span>
			</a>
		{/if}
	</nav>
</article>

<style>
	.module {
		max-width: 50rem;
		margin: 0 auto;
		padding: 2rem clamp(1rem, 5vw, 2.5rem) 2rem;
	}
	.back {
		font-family: var(--font-mono);
		font-size: 0.78rem;
		color: #b39ad4;
		text-decoration: none;
	}
	.back:hover {
		color: var(--color-cyan-pop);
	}
	.mhead {
		margin-bottom: 2.5rem;
		padding-bottom: 1.6rem;
		border-bottom: 1px solid color-mix(in oklab, var(--color-violet-glow) 25%, transparent);
	}
	.mtop {
		display: flex;
		align-items: center;
		gap: 1.2rem;
		margin: 1rem 0 0.6rem;
	}
	.mnum {
		font-family: var(--font-display);
		font-weight: 800;
		font-size: clamp(3.5rem, 12vw, 6rem);
		line-height: 0.85;
		color: transparent;
		background: linear-gradient(135deg, var(--color-fuchsia-glow), var(--color-magenta) 55%, var(--color-cyan-pop));
		-webkit-background-clip: text;
		background-clip: text;
	}
	.mtag {
		font-family: var(--font-mono);
		font-size: 0.68rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--color-cyan-pop);
	}
	.mhead h1 {
		font-family: var(--font-display);
		font-weight: 800;
		font-size: clamp(1.7rem, 5vw, 2.8rem);
		line-height: 1.02;
		color: #fff;
		margin-top: 0.2rem;
	}
	.mblurb {
		font-size: 1.05rem;
		line-height: 1.6;
		color: #d3c5ec;
		max-width: 40rem;
		margin-bottom: 1.2rem;
	}
	.mprog {
		display: flex;
		align-items: center;
		gap: 0.8rem;
		font-size: 0.8rem;
		color: #b39ad4;
	}
	.mprog-bar {
		width: 200px;
		max-width: 45vw;
		height: 8px;
		border-radius: 999px;
		background: color-mix(in oklab, var(--color-violet-glow) 22%, #1a0b2e);
		overflow: hidden;
	}
	.mprog-fill {
		height: 100%;
		border-radius: 999px;
		background: linear-gradient(90deg, var(--color-cyan-pop), var(--color-hotpink));
		transition: width 0.5s ease;
	}

	.lesson {
		margin-bottom: 3.5rem;
		scroll-margin-top: 5rem;
	}
	.lhead {
		display: flex;
		align-items: baseline;
		gap: 0.8rem;
		margin-bottom: 1.3rem;
	}
	.lindex {
		font-size: 0.85rem;
		color: var(--color-hotpink);
		font-weight: 500;
	}
	.lhead h2 {
		font-family: var(--font-display);
		font-weight: 700;
		font-size: clamp(1.4rem, 4vw, 2rem);
		line-height: 1.1;
		color: #fbefff;
	}
	.complete {
		margin-top: 1.5rem;
		font-family: var(--font-mono);
		font-size: 0.82rem;
		color: #cdbce9;
		background: transparent;
		border: 1px dashed color-mix(in oklab, var(--color-violet-glow) 50%, transparent);
		padding: 0.7rem 1.1rem;
		border-radius: 10px;
		cursor: pointer;
		transition: all 0.15s ease;
	}
	.complete:hover {
		border-style: solid;
		border-color: var(--color-cyan-pop);
		color: #fff;
	}
	.complete.done {
		color: #06121a;
		background: linear-gradient(120deg, var(--color-lime-pop), var(--color-cyan-pop));
		border: 1px solid transparent;
		font-weight: 700;
	}

	.celebrate {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		padding: 1.1rem 1.3rem;
		border-radius: 14px;
		margin-bottom: 2.5rem;
		background: color-mix(in oklab, var(--color-lime-pop) 14%, var(--color-ink));
		border: 1px solid color-mix(in oklab, var(--color-lime-pop) 50%, transparent);
		color: #eafbd6;
		font-family: var(--font-display);
		font-weight: 600;
	}
	.spark {
		color: var(--color-lime-pop);
		font-size: 1.3rem;
	}

	.mnav {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		padding-top: 2rem;
		border-top: 1px solid color-mix(in oklab, var(--color-violet-glow) 25%, transparent);
	}
	.mnav-btn {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		text-decoration: none;
		padding: 0.9rem 1.2rem;
		border-radius: 12px;
		background: color-mix(in oklab, var(--color-plum) 60%, transparent);
		border: 1px solid color-mix(in oklab, var(--color-violet-glow) 30%, transparent);
		max-width: 48%;
		transition: transform 0.15s ease, border-color 0.15s ease;
	}
	.mnav-btn:hover {
		transform: translateY(-3px);
		border-color: var(--color-hotpink);
	}
	.mnav-btn.next {
		text-align: right;
		margin-left: auto;
	}
	.mnav-btn.finish {
		border-color: color-mix(in oklab, var(--color-lime-pop) 50%, transparent);
	}
	.dir {
		font-family: var(--font-mono);
		font-size: 0.72rem;
		color: var(--color-cyan-pop);
	}
	.name {
		font-family: var(--font-display);
		font-weight: 600;
		color: #fff;
		font-size: 0.95rem;
	}
</style>
