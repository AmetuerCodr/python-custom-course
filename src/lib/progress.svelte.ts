import { browser } from '$app/environment';
import { modules, totalLessons } from '$lib/content/course';

const KEY = 'pyimggen:progress';

export type ProgressState = {
	/** lessonId -> true when the learner marked it complete */
	completed: Record<string, boolean>;
	/** codeCellId -> the learner's edited source, so experiments survive a refresh */
	code: Record<string, string>;
	/** last visited lesson id, powers the resume action on the home screen */
	last: string | null;
};

/**
 * A single runes-powered store shared across the app. Reading `progress.*` in a
 * component makes that component reactive to changes. We never touch
 * localStorage at module top level (that would break SSR/prerender): hydration
 * happens in `initProgress`, called from the root layout's onMount.
 */
export const progress = $state<ProgressState>({
	completed: {},
	code: {},
	last: null
});

export function initProgress() {
	if (!browser) return;
	try {
		const raw = localStorage.getItem(KEY);
		if (!raw) return;
		const parsed = JSON.parse(raw);
		progress.completed = parsed.completed ?? {};
		progress.code = parsed.code ?? {};
		progress.last = parsed.last ?? null;
	} catch {
		// Corrupt or unavailable storage: start clean rather than crash.
	}
}

function persist() {
	if (!browser) return;
	try {
		localStorage.setItem(KEY, JSON.stringify(progress));
	} catch {
		// Private mode or quota: progress just will not persist this session.
	}
}

export function setLessonDone(id: string, done: boolean) {
	if (done) progress.completed[id] = true;
	else delete progress.completed[id];
	persist();
}

export function isLessonDone(id: string): boolean {
	return !!progress.completed[id];
}

export function setLast(id: string) {
	progress.last = id;
	persist();
}

export function saveCode(id: string, code: string) {
	progress.code[id] = code;
	persist();
}

export function resetProgress() {
	progress.completed = {};
	progress.code = {};
	progress.last = null;
	persist();
}

/** Count of completed lessons across the whole course. */
export function completedCount(): number {
	return Object.keys(progress.completed).filter((k) => progress.completed[k]).length;
}

/** 0..1 completion fraction, drives the denoising hero. */
export function overallFraction(): number {
	if (totalLessons === 0) return 0;
	return Math.min(1, completedCount() / totalLessons);
}

/** How many lessons in a given module are complete. */
export function moduleCompleted(moduleId: string): number {
	const mod = modules.find((m) => m.id === moduleId);
	if (!mod) return 0;
	return mod.lessons.filter((l) => progress.completed[l.id]).length;
}

export function isModuleDone(moduleId: string): boolean {
	const mod = modules.find((m) => m.id === moduleId);
	if (!mod || mod.lessons.length === 0) return false;
	return mod.lessons.every((l) => progress.completed[l.id]);
}
