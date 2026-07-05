/**
 * Lazy Pyodide loader. Pyodide (CPython compiled to WebAssembly) is large, so we
 * never load it at page load: the first time a code cell runs, we inject the
 * script from the jsDelivr CDN and boot the interpreter. Everything after that
 * reuses the same instance. NumPy and friends are pulled in on demand based on
 * the imports found in the code being run.
 *
 * This keeps the site fully static (no backend): real Python executes entirely
 * client-side in the browser.
 */

// Pin a known-good Pyodide release so the CDN URLs are stable.
const PYODIDE_VERSION = 'v0.27.2';
const INDEX_URL = `https://cdn.jsdelivr.net/pyodide/${PYODIDE_VERSION}/full/`;

type StatusFn = (status: string) => void;
type OutputFn = (chunk: string) => void;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let instance: any = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let booting: Promise<any> | null = null;

function injectScript(src: string): Promise<void> {
	return new Promise((resolve, reject) => {
		const existing = document.querySelector(`script[data-pyodide]`);
		if (existing) {
			resolve();
			return;
		}
		const s = document.createElement('script');
		s.src = src;
		s.async = true;
		s.dataset.pyodide = 'true';
		s.onload = () => resolve();
		s.onerror = () => reject(new Error('Could not load Pyodide from the CDN.'));
		document.head.appendChild(s);
	});
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getPyodide(onStatus?: StatusFn): Promise<any> {
	if (instance) return Promise.resolve(instance);
	if (booting) return booting;

	booting = (async () => {
		onStatus?.('Warming up Python (this happens once)');
		await injectScript(`${INDEX_URL}pyodide.js`);
		// loadPyodide is attached to window by the injected script.
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const loadPyodide = (globalThis as any).loadPyodide;
		const py = await loadPyodide({ indexURL: INDEX_URL });
		instance = py;
		return py;
	})();

	return booting;
}

export type RunResult = {
	output: string;
	error: boolean;
};

/**
 * Run a snippet of Python, streaming stdout/stderr through `onOutput` as it
 * arrives, and returning the final combined text. If the final statement is an
 * expression, its repr is appended (a light REPL touch).
 */
export async function runPython(
	code: string,
	onOutput: OutputFn,
	onStatus?: StatusFn
): Promise<RunResult> {
	const py = await getPyodide(onStatus);

	let buffer = '';
	const push = (chunk: string) => {
		buffer += chunk;
		onOutput(buffer);
	};

	// Auto-install any packages the code imports (numpy, etc.).
	onStatus?.('Loading packages');
	try {
		await py.loadPackagesFromImports(code);
	} catch {
		// If detection fails we still try to run; a missing import will surface
		// as a normal Python error below.
	}
	onStatus?.('');

	py.setStdout({ batched: (s: string) => push(s + '\n') });
	py.setStderr({ batched: (s: string) => push(s + '\n') });

	try {
		const result = await py.runPythonAsync(code);
		if (result !== undefined && result !== null) {
			let text: string;
			// PyProxy values expose toString(); destroy to avoid leaks.
			if (typeof result === 'object' && 'toString' in result) {
				text = result.toString();
				if (typeof result.destroy === 'function') result.destroy();
			} else {
				text = String(result);
			}
			if (text.length) {
				if (buffer.length && !buffer.endsWith('\n')) push('\n');
				push(text + '\n');
			}
		}
		return { output: buffer, error: false };
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err);
		push('\n' + message);
		return { output: buffer, error: true };
	} finally {
		py.setStdout({});
		py.setStderr({});
	}
}
