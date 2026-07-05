import { error } from '@sveltejs/kit';
import { modules, getModule } from '$lib/content/course';

export const prerender = true;

// Tell the static adapter every module page to generate, so all of them exist
// even if the crawler misses a link.
export function entries() {
	return modules.map((m) => ({ id: m.id }));
}

export function load({ params }) {
	const mod = getModule(params.id);
	if (!mod) throw error(404, 'That module does not exist');
	return { module: mod };
}
