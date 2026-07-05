<script lang="ts">
	import { page } from '$app/state';
</script>

<div class="err">
	<span class="code">{page.status}</span>
	<h1>{page.status === 404 ? 'This page dissolved into noise' : 'Something went sideways'}</h1>
	<p>{page.error?.message ?? 'An unexpected error occurred.'}</p>
	<a class="home" href="/">&#8592; Back to the course</a>
</div>

<style>
	.err {
		max-width: 34rem;
		margin: 0 auto;
		padding: 6rem 1.5rem;
		text-align: center;
	}
	.code {
		font-family: var(--font-display);
		font-weight: 800;
		font-size: clamp(4rem, 18vw, 9rem);
		line-height: 1;
		color: transparent;
		background: linear-gradient(135deg, var(--color-fuchsia-glow), var(--color-magenta) 55%, var(--color-cyan-pop));
		-webkit-background-clip: text;
		background-clip: text;
	}
	h1 {
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1.6rem;
		color: #fff;
		margin: 0.5rem 0 0.8rem;
	}
	p {
		color: #c3b2e0;
		margin-bottom: 1.8rem;
	}
	.home {
		display: inline-block;
		font-family: var(--font-display);
		font-weight: 700;
		color: #06121a;
		background: linear-gradient(120deg, var(--color-cyan-pop), var(--color-lime-pop));
		text-decoration: none;
		padding: 0.75rem 1.4rem;
		border-radius: 12px;
	}
</style>
