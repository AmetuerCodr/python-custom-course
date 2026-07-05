/**
 * Tiny inline formatter for lesson prose. Content is authored in this repo (it
 * is trusted), so we only need a minimal, safe subset: **bold** and `code`.
 * We escape HTML first, then apply the two patterns, so the output is safe to
 * pass to {@html}.
 */
export function inlineHtml(text: string): string {
	const escaped = text
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;');

	return escaped
		.replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')
		.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}
