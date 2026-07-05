/** A lesson is a sequence of typed blocks the renderer walks over. */
export type Block =
	| { kind: 'p'; text: string }
	| { kind: 'h'; text: string }
	| { kind: 'callout'; tone: 'myth' | 'info' | 'warn' | 'tip'; title?: string; text: string }
	| { kind: 'list'; ordered?: boolean; items: string[] }
	| { kind: 'bridge'; title?: string; js: string; py: string; note?: string }
	| {
			kind: 'code';
			lang: string;
			code: string;
			/** true: runnable in-browser via Pyodide */
			run?: boolean;
			/** true: PyTorch/diffusion code, shown with a "Run on your Mac" badge */
			mac?: boolean;
			caption?: string;
	  }
	| { kind: 'check'; q: string; a: string }
	/** Embeds the drag-the-noise slider inline in a lesson. */
	| { kind: 'noise'; caption?: string };

export type Lesson = {
	id: string;
	title: string;
	blocks: Block[];
};

export type Module = {
	id: string;
	/** Display number, e.g. "00", "07". */
	number: string;
	title: string;
	blurb: string;
	/** Two-word tag shown on the card. */
	tag: string;
	lessons: Lesson[];
};
