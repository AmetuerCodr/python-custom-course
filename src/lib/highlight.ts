/**
 * Thin wrapper over Shiki's singleton highlighter. Shiki is large, so we import
 * it dynamically: it splits into its own chunk and is only fetched the first
 * time a code block highlights, keeping the initial page bundle small. Before
 * the highlighter resolves (and during prerender) components show plain
 * preformatted text, so code is always readable even without JavaScript.
 */

const THEME = 'poimandres';

let codeToHtmlPromise: Promise<typeof import('shiki').codeToHtml> | null = null;
function loadCodeToHtml() {
	if (!codeToHtmlPromise) {
		codeToHtmlPromise = import('shiki').then((m) => m.codeToHtml);
	}
	return codeToHtmlPromise;
}

// Map our lesson languages onto Shiki grammars.
const LANG_ALIAS: Record<string, string> = {
	py: 'python',
	python: 'python',
	js: 'javascript',
	javascript: 'javascript',
	ts: 'typescript',
	typescript: 'typescript',
	rust: 'rust',
	bash: 'bash',
	shell: 'bash',
	sh: 'bash',
	text: 'text',
	toml: 'toml'
};

export async function highlight(code: string, lang: string): Promise<string> {
	const grammar = LANG_ALIAS[lang] ?? 'text';
	try {
		const codeToHtml = await loadCodeToHtml();
		return await codeToHtml(code, {
			lang: grammar,
			theme: THEME
		});
	} catch {
		// Unknown grammar or load failure: fall back to escaped plain text.
		return `<pre class="shiki"><code>${escapeHtml(code)}</code></pre>`;
	}
}

function escapeHtml(s: string): string {
	return s
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;');
}
