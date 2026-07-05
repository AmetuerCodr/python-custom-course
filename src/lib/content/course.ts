import type { Module } from './types';

/**
 * The whole course. Content is data, not markup: a renderer walks these blocks
 * and mounts the right interactive component for each one. Fundamentals and
 * NumPy lessons use runnable Pyodide cells; PyTorch and diffusion lessons use
 * copyable "Run on your Mac" blocks.
 *
 * House style: no em dashes anywhere. Use commas, colons, or parentheses.
 */
export const modules: Module[] = [
	{
		id: 'why-python',
		number: '00',
		title: 'Why Python, and why it is not actually slow',
		tag: 'The reframe',
		blurb:
			'You left Python because it felt slow. In ML that instinct is aimed at the wrong layer. Fix the mental model first.',
		lessons: [
			{
				id: 'why-python:orchestration',
				title: 'You are writing glue, not hot loops',
				blocks: [
					{
						kind: 'p',
						text: 'You already know how to make a computer go fast. In the browser you reach for typed arrays, you avoid layout thrash, you let the JIT do its job. That instinct is good. It is just pointed at the wrong layer when it comes to machine learning.'
					},
					{
						kind: 'p',
						text: 'In an ML program, Python is the **orchestration layer**. It decides what happens and in what order: build this tensor, run it through that layer, compute a loss, ask for gradients, take a step. The actual arithmetic, billions of multiply-adds, does not happen in the Python interpreter. It happens inside compiled kernels: hand-tuned C++, CUDA, and on your Mac, Metal.'
					},
					{
						kind: 'callout',
						tone: 'myth',
						title: 'The myth, stated plainly',
						text: '"Python is slow, so training a model in Python must be slow." The premise is true for tight numeric loops in pure Python. The conclusion is false, because in real ML code you never write those loops. You call into libraries that already did.'
					},
					{
						kind: 'p',
						text: 'Think of Python here the way you think of a React component: it describes intent. `<List items={data} />` does not iterate pixels, the renderer does. `model(x)` does not multiply matrices in the interpreter, the kernel does. Your job is to describe the computation clearly. The fast part is somebody else\'s compiled code.'
					},
					{
						kind: 'check',
						q: 'In a PyTorch training loop, which part actually runs the heavy matrix math?',
						a: 'Not the Python interpreter. Python just issues the calls. The multiply-adds run in compiled kernels (C++, CUDA, or Metal on Apple Silicon). Python is the conductor, the orchestra is native code.'
					}
				]
			},
			{
				id: 'why-python:not-slow',
				title: 'What "fast" actually means here',
				blocks: [
					{
						kind: 'p',
						text: 'Here is the reframe that matters emotionally, because it is the reason you bounced off Python before. When you write `a + b` on two big tensors, that single line does not loop in Python. It dispatches one call into a kernel that adds millions of numbers in parallel on the GPU. The Python cost is one function call. The math cost is native.'
					},
					{
						kind: 'p',
						text: 'So the skill you are building is not "write fast Python." It is "express the computation as whole-array operations so the fast kernels do the work." That is the entire game. We will make it visceral in the NumPy module with a timed race, but you can feel the shape of it right now.'
					},
					{
						kind: 'code',
						lang: 'python',
						run: true,
						caption: 'Runs real Python in your browser. Edit it, then press Run.',
						code: `# Python the orchestrator: describe the work, let it run.
# This tiny loop is "slow Python". Later we replace loops like
# this with a single array operation that runs in a fast kernel.

numbers = [1, 2, 3, 4, 5]
doubled = [n * 2 for n in numbers]   # a comprehension, the Pythonic map
print("input: ", numbers)
print("doubled:", doubled)

total = sum(n * n for n in numbers)  # sum of squares
print("sum of squares:", total)`
					},
					{
						kind: 'callout',
						tone: 'tip',
						title: 'First run is slow, on purpose',
						text: 'The very first Run downloads and boots Python compiled to WebAssembly. That is a one-time warm up. Every run after that is instant. This is the same idea as ML: a bit of setup, then the fast path.'
					},
					{
						kind: 'check',
						q: 'Why does writing tensor + tensor in Python still run at native speed?',
						a: 'Because that one line is a single dispatch into a compiled kernel that adds the whole array in parallel. The interpreter pays for one call, not for millions of additions.'
					}
				]
			},
			{
				id: 'why-python:destination',
				title: 'Where this lands: your own images',
				blocks: [
					{
						kind: 'p',
						text: 'This course is a single day with a real destination. By the end you will be able to read and write the PyTorch that trains a small diffusion model from scratch, and you will run a full Stable Diffusion model locally on your M2 Air and get an image out.'
					},
					{
						kind: 'list',
						ordered: true,
						items: [
							'**Fundamentals**, fast, because you already program. We bridge from JavaScript and Rust into Python.',
							'**NumPy**, where "not slow" stops being a claim and becomes a stopwatch you can watch.',
							'**PyTorch**, tensors and autograd, the `mps` device that is your Mac\'s GPU.',
							'**A tiny diffusion model**, built and trained, so the magic becomes mechanism.',
							'**Real Stable Diffusion**, running locally, one image at a time on your fanless laptop.'
						]
					},
					{
						kind: 'callout',
						tone: 'info',
						title: 'The site itself is the metaphor',
						text: 'Watch the hero on the home screen. Right now it is pure noise. Every lesson you complete denoises it a little. Finish the course and it resolves into a clean image. That is exactly what a diffusion model does, and you are the reverse process.'
					},
					{
						kind: 'check',
						q: 'What are the two concrete things you will have done by the end?',
						a: 'One: trained a tiny diffusion model from scratch in PyTorch. Two: run a real Stable Diffusion model locally on your M2 and generated an actual image.'
					}
				]
			}
		]
	},

	{
		id: 'setup',
		number: '01',
		title: 'Setup on Apple Silicon',
		tag: 'Environment',
		blurb:
			'A clean Python, an isolated environment, and PyTorch talking to your Mac GPU through Metal. Ten minutes, done once.',
		lessons: [
			{
				id: 'setup:venv',
				title: 'Virtual environments: node_modules, but for Python',
				blocks: [
					{
						kind: 'p',
						text: 'In Node, dependencies live in a per-project `node_modules` folder. Two projects can want different versions of the same package and never collide, because each has its own folder. Python does not do this by default: `pip install` drops packages into a shared location, so projects can fight.'
					},
					{
						kind: 'p',
						text: 'A **virtual environment** (venv) fixes that. It is a per-project sandbox holding its own Python and its own installed packages. Think of it as `node_modules` plus a pinned Node version, created explicitly and "activated" in your shell.'
					},
					{
						kind: 'bridge',
						title: 'Isolating dependencies',
						js: `# Node: isolation is automatic
cd my-project
npm init -y
npm install some-package
# packages land in ./node_modules`,
						py: `# Python: isolation is explicit
cd my-project
python -m venv .venv       # create the sandbox
source .venv/bin/activate  # enter it (zsh/bash on macOS)
pip install some-package   # lands inside .venv, not globally`,
						note: 'Activate once per shell session. Your prompt shows the env name while it is active. Deactivate with the command deactivate.'
					},
					{
						kind: 'code',
						lang: 'bash',
						mac: true,
						caption: 'Run these in Terminal on your Mac to set up the course project.',
						code: `# macOS ships a python3. This is fine for a venv.
mkdir diffusion-lab && cd diffusion-lab

python3 -m venv .venv          # create the sandbox
source .venv/bin/activate      # activate it

python --version               # confirm you are inside (3.11+ is ideal)
which python                   # should point inside .venv/bin`
					},
					{
						kind: 'callout',
						tone: 'tip',
						title: 'Prefer a real Python',
						text: 'The system python3 works, but many people install Python via Homebrew (brew install python) or pyenv to control the exact version. On Apple Silicon, any arm64 Python 3.11 or 3.12 is a great baseline for PyTorch.'
					},
					{
						kind: 'check',
						q: 'What is the venv analog of committing your package.json and running npm ci on a fresh machine?',
						a: 'Freeze your dependencies with pip freeze > requirements.txt, then on a fresh machine create a venv and run pip install -r requirements.txt. Same idea: reproducible, isolated installs.'
					}
				]
			},
			{
				id: 'setup:pip',
				title: 'pip: your npm for Python',
				blocks: [
					{
						kind: 'p',
						text: 'With a venv active, `pip` is your package manager. The muscle memory maps almost one to one from npm, with different words.'
					},
					{
						kind: 'bridge',
						title: 'Package manager verbs',
						js: `npm install numpy-ish
npm install -g some-cli
npm list
# lockfile: package-lock.json`,
						py: `pip install numpy
pipx install some-cli   # for standalone CLIs
pip list
# lockfile-ish: pip freeze > requirements.txt`,
						note: 'There is no automatic lockfile. You pin versions yourself in requirements.txt, or reach for a tool like uv or poetry later.'
					},
					{
						kind: 'code',
						lang: 'bash',
						mac: true,
						caption: 'Inside your activated .venv.',
						code: `pip install --upgrade pip        # get a recent pip first

pip install numpy                # we use this in the NumPy module
pip list                         # see what is installed

pip freeze > requirements.txt    # pin everything for later`
					},
					{
						kind: 'check',
						q: 'You installed a package but python cannot import it. First thing to check?',
						a: 'Whether the right venv is active. which python should point inside your project .venv. Installing into one environment and running from another is the classic mixup.'
					}
				]
			},
			{
				id: 'setup:pytorch-mps',
				title: 'PyTorch and MPS: your GPU, through Metal',
				blocks: [
					{
						kind: 'p',
						text: 'Your M2 has a capable GPU sharing the same unified memory as the CPU. PyTorch reaches it through **MPS** (Metal Performance Shaders), Apple\'s GPU compute backend. In PyTorch this shows up as a device literally named `"mps"`, the Apple Silicon sibling of `"cuda"` on NVIDIA machines.'
					},
					{
						kind: 'code',
						lang: 'bash',
						mac: true,
						caption: 'Install the CPU + MPS build (the default wheels already include MPS on macOS).',
						code: `pip install torch torchvision

# torchvision gives us datasets like MNIST for the diffusion module.`
					},
					{
						kind: 'code',
						lang: 'python',
						mac: true,
						caption: 'Save as check_mps.py and run: python check_mps.py',
						code: `import torch

print("torch version:", torch.__version__)
print("mps available:", torch.backends.mps.is_available())
print("mps built:    ", torch.backends.mps.is_built())

# Pick the best device this machine offers, then stick with it.
device = "mps" if torch.backends.mps.is_available() else "cpu"
print("using device: ", device)

# A quick native-speed sanity check: multiply two matrices on the GPU.
x = torch.randn(2048, 2048, device=device)
y = torch.randn(2048, 2048, device=device)
z = x @ y                      # one line, millions of multiply-adds, in Metal
print("result shape:", z.shape, "on", z.device)`
					},
					{
						kind: 'callout',
						tone: 'warn',
						title: 'If mps available is False',
						text: 'You are probably on an old PyTorch or an x86 Python running under Rosetta. Confirm your Python is arm64 (python -c "import platform; print(platform.machine())" should say arm64) and upgrade PyTorch.'
					},
					{
						kind: 'check',
						q: 'What is "mps" the Apple Silicon equivalent of on an NVIDIA box?',
						a: 'The "cuda" device. Both are just names for "run this tensor work on the GPU." On your Mac that GPU is reached through Metal via MPS.'
					}
				]
			}
		]
	},

	{
		id: 'variables',
		number: '02',
		title: 'Variables and types',
		tag: 'Fundamentals',
		blurb:
			'Assignment without keywords, dynamic types you already understand from JS, and None where you expected null.',
		lessons: [
			{
				id: 'variables:assignment',
				title: 'Assignment: no let, no const, just a name',
				blocks: [
					{
						kind: 'p',
						text: 'JavaScript makes you declare intent with `let` or `const`. Python has no declaration keyword at all. A name springs into existence the moment you assign to it. There is also no true `const`: the convention is to write names you promise not to reassign in ALL_CAPS, but nothing enforces it.'
					},
					{
						kind: 'bridge',
						title: 'Binding a name',
						js: `let count = 0;
count = count + 1;

const MAX = 100;   // reassigning throws`,
						py: `count = 0
count = count + 1

MAX = 100          # ALL_CAPS is a promise, not a lock`,
						note: 'Rust angle: Python bindings are always like let mut. There is no compiler stopping a reassignment, and no ownership move. Names are just labels tied to objects.'
					},
					{
						kind: 'p',
						text: 'Types are dynamic, exactly like JavaScript: a name can hold an int now and a string later. Unlike JS, Python is strongly typed at runtime, so it will not quietly coerce `"3" + 4` into anything. That mismatch raises an error instead of guessing.'
					},
					{
						kind: 'code',
						lang: 'python',
						run: true,
						code: `x = 42            # x is an int
print(type(x))

x = "now a string"  # totally allowed, dynamic typing
print(type(x))

# Strong typing: no silent coercion like JS "3" + 4
try:
    result = "3" + 4
except TypeError as e:
    print("TypeError:", e)`
					},
					{
						kind: 'check',
						q: 'Is there a Python equivalent of const that the runtime enforces?',
						a: 'No. ALL_CAPS signals "treat this as constant," but the language will happily let you reassign it. Discipline and linters enforce it, not the interpreter.'
					}
				]
			},
			{
				id: 'variables:types',
				title: 'The scalar types, and None where you wanted null',
				blocks: [
					{
						kind: 'p',
						text: 'The everyday scalars are `int`, `float`, `bool`, and `str`. Two things surprise JS developers. First, `int` and `float` are distinct: `3` is an int, `3.0` is a float, and integers have unlimited precision (no 2^53 cliff). Second, JavaScript\'s two emptiness values, `null` and `undefined`, collapse into a single Python value: `None`.'
					},
					{
						kind: 'bridge',
						title: 'Nothingness',
						js: `let a = null;        // intentional empty
let b;               // undefined
console.log(a == b); // true, loosely`,
						py: `a = None             # the only "nothing"
b = None
print(a is b)        # True, compare identity with "is"`,
						note: 'Booleans are capitalized: True and False, not true and false. That trips everyone up on day one.'
					},
					{
						kind: 'code',
						lang: 'python',
						run: true,
						code: `pi = 3.14159       # float
count = 7          # int (unbounded precision)
name = "tensor"    # str
ready = True       # bool, note the capital T
missing = None     # like null / undefined combined

for value in (pi, count, name, ready, missing):
    print(f"{str(value):>10}  ->  {type(value).__name__}")

# Big integers just work, no overflow, no BigInt ceremony.
print(2 ** 200)`
					},
					{
						kind: 'callout',
						tone: 'info',
						title: 'f-strings are template literals',
						text: 'f"{value} pixels" is Python\'s backtick template string. The f prefix turns on interpolation, and {expr} embeds any expression. You will use these constantly to print tensor shapes and losses.'
					},
					{
						kind: 'check',
						q: 'How do you check that a variable is None, and why not use ==?',
						a: 'Use is: value is None. None is a singleton, so identity (is) is the idiomatic and slightly faster check. == works too but is is the convention.'
					}
				]
			}
		]
	},

	{
		id: 'data-structures',
		number: '03',
		title: 'Data structures',
		tag: 'Fundamentals',
		blurb:
			'Lists, dicts, tuples, sets. The containers map cleanly from JS, and then slicing gives you something genuinely new.',
		lessons: [
			{
				id: 'data-structures:lists',
				title: 'Lists are arrays with better batteries',
				blocks: [
					{
						kind: 'p',
						text: 'A Python `list` is JavaScript\'s array: ordered, growable, heterogeneous. The methods are renamed but the ideas are identical. The one that surprises people is negative indexing: `a[-1]` is the last element, no `a.length - 1` needed.'
					},
					{
						kind: 'bridge',
						title: 'Array to list',
						js: `const xs = [1, 2, 3];
xs.push(4);
xs.length;          // 4
xs[xs.length - 1];  // last`,
						py: `xs = [1, 2, 3]
xs.append(4)
len(xs)             # 4
xs[-1]              # last, negative index`,
						note: 'len(xs) is a top-level function, not xs.length. Python leans on functions like len(), sum(), min() that work across many container types.'
					},
					{
						kind: 'code',
						lang: 'python',
						run: true,
						code: `pixels = [10, 20, 30, 40, 50]

pixels.append(60)         # push
pixels.insert(0, 5)       # unshift-ish
last = pixels.pop()       # pop from the end
print(pixels, "popped", last)

print("length:", len(pixels))
print("max:", max(pixels), "sum:", sum(pixels))
print("first:", pixels[0], "last:", pixels[-1])`
					},
					{
						kind: 'check',
						q: 'What does a[-2] give you?',
						a: 'The second-to-last element. Negative indices count from the end: -1 is last, -2 is next-to-last, and so on.'
					}
				]
			},
			{
				id: 'data-structures:dicts',
				title: 'Dicts: objects and Maps, merged',
				blocks: [
					{
						kind: 'p',
						text: 'A Python `dict` is the love child of a JS object and a `Map`. It has clean literal syntax like an object, but keys can be any hashable value and iteration order is guaranteed to be insertion order, like a `Map`. This is the workhorse container for configs, model hyperparameters, and named tensors.'
					},
					{
						kind: 'bridge',
						title: 'Key/value stores',
						js: `const cfg = { lr: 0.001, steps: 1000 };
cfg.lr;               // dot access
cfg["steps"];         // bracket access
"lr" in cfg;          // true
Object.keys(cfg);`,
						py: `cfg = {"lr": 0.001, "steps": 1000}
cfg["lr"]             # bracket only
cfg.get("lr")         # safe access, None if missing
"lr" in cfg           # True
list(cfg.keys())`,
						note: 'No dot access on dicts. cfg.lr does not work, it is always cfg["lr"]. Dot access is reserved for object attributes, which classes give you later.'
					},
					{
						kind: 'code',
						lang: 'python',
						run: true,
						code: `config = {"lr": 1e-3, "batch": 64, "epochs": 5}

# Safe read with a default, no KeyError.
print("dropout:", config.get("dropout", 0.0))

config["epochs"] = 10          # update
config["device"] = "mps"       # add

for key, value in config.items():
    print(f"{key:>8}: {value}")`
					},
					{
						kind: 'check',
						q: 'Why prefer config.get("k", default) over config["k"] sometimes?',
						a: 'Bracket access raises KeyError when the key is missing. .get returns None (or a default you pass) instead, which is handy for optional settings.'
					}
				]
			},
			{
				id: 'data-structures:tuples-sets',
				title: 'Tuples and sets: the two you are missing',
				blocks: [
					{
						kind: 'p',
						text: 'A **tuple** is an immutable list written with parentheses. You already use tuples constantly in ML without noticing: a tensor\'s shape is a tuple, `(batch, channels, height, width)`. Their immutability makes them safe to use as dict keys and as fixed-size records.'
					},
					{
						kind: 'p',
						text: 'A **set** is an unordered collection of unique values, like a JS `Set`. Membership tests are fast, and it dedupes for free.'
					},
					{
						kind: 'bridge',
						title: 'Fixed records and unique bags',
						js: `// JS has no tuple; people fake it with arrays
const point = [3, 4];
const [x, y] = point;   // destructure

const seen = new Set([1, 1, 2]);
seen.has(2);            // true`,
						py: `point = (3, 4)          # a real immutable tuple
x, y = point            # unpacking, same as destructuring

seen = {1, 1, 2}        # a set literal, dedupes to {1, 2}
2 in seen               # True`,
						note: 'Tuple unpacking is everywhere in Python. for i, value in enumerate(xs) is unpacking each (index, value) pair.'
					},
					{
						kind: 'code',
						lang: 'python',
						run: true,
						code: `shape = (64, 3, 32, 32)   # batch, channels, height, width
batch, channels, h, w = shape
print(f"{batch} images, {channels} channels, {h}x{w} pixels")

# Tuples are immutable: this raises.
try:
    shape[0] = 128
except TypeError as e:
    print("cannot reassign:", e)

labels = [0, 1, 1, 2, 2, 2, 3]
print("unique labels:", set(labels))
print("how many classes:", len(set(labels)))`
					},
					{
						kind: 'check',
						q: 'Why is a tensor shape a tuple and not a list?',
						a: 'Because a shape is a fixed record that should not be mutated accidentally, and immutability lets it be hashed and compared cheaply. Tuples signal "this is a fixed group of values."'
					}
				]
			},
			{
				id: 'data-structures:slicing',
				title: 'Slicing: the new superpower',
				blocks: [
					{
						kind: 'p',
						text: 'Slicing is the one piece of syntax with no clean JS equivalent, and it is worth dwelling on because it becomes the backbone of tensor indexing. The form is `a[start:stop:step]`, where `stop` is exclusive, any part can be omitted, and negatives count from the end.'
					},
					{
						kind: 'callout',
						tone: 'info',
						title: 'Why this matters later',
						text: 'In NumPy and PyTorch you will slice tensors the same way: image[:, 0, :, :] grabs the first channel of every image in a batch. Master 1D slicing now and the 4D version is just more colons.'
					},
					{
						kind: 'code',
						lang: 'python',
						run: true,
						code: `a = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

print(a[2:5])     # start:stop, stop is exclusive -> [2, 3, 4]
print(a[:3])      # from the start -> [0, 1, 2]
print(a[7:])      # to the end -> [7, 8, 9]
print(a[-3:])     # last three -> [7, 8, 9]
print(a[::2])     # every second item -> [0, 2, 4, 6, 8]
print(a[::-1])    # reversed, a classic trick -> [9, 8, ... 0]
print(a[1:8:3])   # start 1, stop 8, step 3 -> [1, 4, 7]`
					},
					{
						kind: 'check',
						q: 'What does a[::-1] do, and why?',
						a: 'It reverses the list. Start and stop are omitted (whole sequence) and the step is -1, so it walks from the end to the start. The same trick reverses strings and arrays.'
					}
				]
			}
		]
	},

	{
		id: 'control-flow',
		number: '04',
		title: 'Control flow',
		tag: 'Fundamentals',
		blurb:
			'Same branches and loops you know, one big syntax shift: whitespace is structure. No braces, ever.',
		lessons: [
			{
				id: 'control-flow:branches',
				title: 'Indentation is the block. Really.',
				blocks: [
					{
						kind: 'p',
						text: 'The single biggest visual adjustment: Python has no curly braces. A colon opens a block, and indentation (four spaces by convention) defines what is inside it. Where JS uses `{ }`, Python uses "the lines indented under the colon." Your editor handles this, but your eyes need a day to adjust.'
					},
					{
						kind: 'bridge',
						title: 'Branching',
						js: `if (loss < 0.1) {
  console.log("great");
} else if (loss < 0.5) {
  console.log("ok");
} else {
  console.log("keep going");
}`,
						py: `if loss < 0.1:
    print("great")
elif loss < 0.5:
    print("ok")
else:
    print("keep going")`,
						note: 'elif is the one-word else-if. No parentheses around the condition are needed, and the colon plus indentation replaces the braces.'
					},
					{
						kind: 'p',
						text: 'Truthiness is close to JavaScript but cleaner. Empty containers are falsy (`[]`, `{}`, `""`, `0`, `None` are all falsy), and combining conditions uses the words `and`, `or`, `not` instead of `&&`, `||`, `!`.'
					},
					{
						kind: 'code',
						lang: 'python',
						run: true,
						code: `def describe(batch):
    if not batch:                 # empty list is falsy
        return "no data"
    elif len(batch) < 8 and max(batch) > 100:
        return "small but spiky"
    else:
        return "looks fine"

print(describe([]))
print(describe([120, 3, 5]))
print(describe([1, 2, 3, 4, 5, 6, 7, 8, 9]))`
					},
					{
						kind: 'check',
						q: 'Translate (a && b) || !c into Python.',
						a: 'a and b or not c. Python spells the boolean operators as words: and, or, not. Same precedence idea as JS.'
					}
				]
			},
			{
				id: 'control-flow:loops',
				title: 'for loops iterate values, not indices',
				blocks: [
					{
						kind: 'p',
						text: 'Python\'s `for` is JavaScript\'s `for...of`: it walks the values of any iterable directly. There is no C-style `for (let i = 0; ...)`. When you genuinely need counting numbers, you ask `range` for them.'
					},
					{
						kind: 'bridge',
						title: 'Counting and iterating',
						js: `for (let i = 0; i < 5; i++) {
  console.log(i);
}

for (const x of items) {
  process(x);
}`,
						py: `for i in range(5):      # 0, 1, 2, 3, 4
    print(i)

for x in items:         # like for...of
    process(x)`,
						note: 'range(5) is 0..4, range(2, 10, 2) is 2,4,6,8. It is lazy: it does not build a list, it yields numbers on demand.'
					},
					{
						kind: 'code',
						lang: 'python',
						run: true,
						code: `# A while loop, for when you loop until a condition.
noise = 1.0
step = 0
while noise > 0.1:
    noise = noise * 0.7     # denoise a little each step
    step += 1               # no ++ in Python, use += 1
    print(f"step {step}: noise = {noise:.3f}")

print(f"took {step} steps to get below 0.1")`
					},
					{
						kind: 'callout',
						tone: 'tip',
						title: 'This loop is a diffusion preview',
						text: 'That while loop, shrinking a noise value step by step, is the shape of the reverse diffusion process. Later a neural network decides how much to remove at each step instead of a fixed 0.7.'
					},
					{
						kind: 'check',
						q: 'How do you increment a counter in Python?',
						a: 'i += 1. There is no ++ or -- operator. Use += and -= for in-place increment and decrement.'
					}
				]
			},
			{
				id: 'control-flow:enumerate-zip',
				title: 'enumerate and zip: index and pair, elegantly',
				blocks: [
					{
						kind: 'p',
						text: 'Two builtins replace clumsy loops you might reach for out of JS habit. `enumerate` gives you `(index, value)` pairs when you do need the counter. `zip` walks several sequences in lockstep, pairing them up, exactly like stepping through inputs and their labels together.'
					},
					{
						kind: 'bridge',
						title: 'Index and parallel iteration',
						js: `items.forEach((x, i) => {
  console.log(i, x);
});

xs.map((x, i) => [x, ys[i]]);  // pair up`,
						py: `for i, x in enumerate(items):
    print(i, x)

for x, y in zip(xs, ys):       # pair up in lockstep
    print(x, y)`,
						note: 'These return lazy iterators. Wrap in list(...) if you want to see or reuse the whole thing. In a training loop you will write for step, (images, labels) in enumerate(loader).'
					},
					{
						kind: 'code',
						lang: 'python',
						run: true,
						code: `epochs = ["warmup", "train", "train", "cooldown"]
losses = [0.9, 0.6, 0.35, 0.30]

for i, phase in enumerate(epochs):
    print(f"epoch {i}: {phase}")

print("---")

for phase, loss in zip(epochs, losses):
    print(f"{phase:>8} -> loss {loss:.2f}")`
					},
					{
						kind: 'check',
						q: 'You have two lists, inputs and targets. How do you loop over matched pairs?',
						a: 'for x, y in zip(inputs, targets). zip pairs them element by element and stops at the shorter one. This is the standard way to walk data and labels together.'
					}
				]
			}
		]
	},

	{
		id: 'functions',
		number: '05',
		title: 'Functions',
		tag: 'Fundamentals',
		blurb:
			'def instead of function, keyword arguments that read like config, and lambda for the one-liners.',
		lessons: [
			{
				id: 'functions:def',
				title: 'def, defaults, and arguments you name',
				blocks: [
					{
						kind: 'p',
						text: 'Functions are declared with `def`. The headline feature that JS mostly lacks: **keyword arguments**. You can pass arguments by name at the call site, which makes calls self-documenting. This is why PyTorch code reads like `Conv2d(3, 64, kernel_size=3, padding=1)`: those names are keyword arguments.'
					},
					{
						kind: 'bridge',
						title: 'Declaring and calling',
						js: `function scale(x, factor = 2) {
  return x * factor;
}
scale(10);          // 20
scale(10, 3);       // 30
// no built-in named args`,
						py: `def scale(x, factor=2):
    return x * factor

scale(10)             # 20
scale(10, 3)          # 30
scale(10, factor=3)   # named, self-documenting`,
						note: 'Default values work like JS defaults, with one famous trap: never use a mutable default like def f(items=[]). The list is created once and shared across calls. Use None and create inside.'
					},
					{
						kind: 'code',
						lang: 'python',
						run: true,
						code: `def add_noise(image_value, amount=0.1, clamp=True):
    noisy = image_value + amount
    if clamp:
        noisy = min(1.0, max(0.0, noisy))
    return noisy

print(add_noise(0.5))                    # default amount
print(add_noise(0.5, amount=0.8))        # keyword, clear intent
print(add_noise(0.95, amount=0.5))       # clamped to 1.0
print(add_noise(0.95, amount=0.5, clamp=False))`
					},
					{
						kind: 'check',
						q: 'Why is def f(items=[]) a trap?',
						a: 'The default list is created once when the function is defined and reused across every call, so mutations leak between calls. The fix: default to None, then set items = [] inside the function when it is None.'
					}
				]
			},
			{
				id: 'functions:args-kwargs',
				title: 'star-args and double-star-kwargs',
				blocks: [
					{
						kind: 'p',
						text: 'JavaScript has rest and spread with `...`. Python splits the idea into two operators. `*args` collects extra positional arguments into a tuple. `**kwargs` collects extra keyword arguments into a dict. The same stars **spread** a sequence or dict back out at a call site.'
					},
					{
						kind: 'bridge',
						title: 'Rest and spread',
						js: `function sum(...nums) {
  return nums.reduce((a, b) => a + b, 0);
}
const parts = [1, 2, 3];
sum(...parts);        // spread`,
						py: `def total(*nums):
    return sum(nums)   # nums is a tuple

parts = [1, 2, 3]
total(*parts)          # spread a list

def build(**opts):     # opts is a dict
    return opts
build(lr=1e-3, steps=100)`,
						note: 'You will see def forward(self, x, *args, **kwargs) in library code. It means "accept anything extra and pass it along," the Python version of prop forwarding.'
					},
					{
						kind: 'code',
						lang: 'python',
						run: true,
						code: `def make_layer(name, *shape, **options):
    print("name:   ", name)
    print("shape:  ", shape)     # a tuple of the extra positionals
    print("options:", options)   # a dict of the extra keywords

make_layer("conv1", 64, 3, 3, stride=1, padding="same")

# Spreading back out:
dims = [128, 3, 3]
settings = {"stride": 2, "padding": "valid"}
make_layer("conv2", *dims, **settings)`
					},
					{
						kind: 'check',
						q: 'What does **kwargs collect, and what type is it inside the function?',
						a: 'It collects all extra keyword (named) arguments into a dict. So def f(**kwargs) then f(a=1, b=2) gives kwargs == {"a": 1, "b": 2}.'
					}
				]
			},
			{
				id: 'functions:lambda',
				title: 'lambda and functions as values',
				blocks: [
					{
						kind: 'p',
						text: 'Functions are first-class values, just like in JS: pass them around, return them, store them. For quick throwaway functions there is `lambda`, Python\'s tiny arrow function. It is deliberately limited to a single expression, which nudges you toward named `def`s or comprehensions for anything real.'
					},
					{
						kind: 'bridge',
						title: 'Arrow functions',
						js: `const square = x => x * x;
const add = (a, b) => a + b;

[3, 1, 2].sort((a, b) => a - b);`,
						py: `square = lambda x: x * x
add = lambda a, b: a + b

sorted([3, 1, 2], key=lambda n: n)`,
						note: 'lambda has no braces and no return: the single expression is the return value. For multi-line logic, use a real def. Idiomatic Python prefers comprehensions over map/filter with lambdas.'
					},
					{
						kind: 'code',
						lang: 'python',
						run: true,
						code: `# Functions as values: a tiny pipeline.
def compose(f, g):
    return lambda x: f(g(x))

double = lambda x: x * 2
increment = lambda x: x + 1

pipeline = compose(double, increment)   # double(increment(x))
print(pipeline(10))                     # (10 + 1) * 2 = 22

# Sorting by a key function, like JS sort comparators.
models = [("unet", 31), ("tiny", 4), ("big", 120)]
by_size = sorted(models, key=lambda m: m[1])
print(by_size)`
					},
					{
						kind: 'check',
						q: 'Why can a lambda not contain an if statement or a loop?',
						a: 'Because a lambda body must be a single expression, not a block of statements. You can use a conditional expression (a if cond else b), but for real logic you reach for a named def.'
					}
				]
			}
		]
	},

	{
		id: 'comprehensions',
		number: '06',
		title: 'Comprehensions and iteration',
		tag: 'Fundamentals',
		blurb:
			'The Pythonic map and filter, folded into one readable expression. Then generators, for data that streams.',
		lessons: [
			{
				id: 'comprehensions:list',
				title: 'List comprehensions replace map and filter',
				blocks: [
					{
						kind: 'p',
						text: 'This is the most Pythonic thing in the whole language, and once it clicks you will miss it in every other language. A **list comprehension** builds a list by describing it: "this expression, for each item, where some condition holds." It fuses `map` and `filter` into one line that reads left to right like English.'
					},
					{
						kind: 'bridge',
						title: 'map and filter, combined',
						js: `const squares = nums
  .filter(n => n % 2 === 0)
  .map(n => n * n);`,
						py: `squares = [n * n for n in nums if n % 2 == 0]`,
						note: 'Read it as: the value (n * n), the loop (for n in nums), the filter (if ...). The filter is optional. This one line replaces the filter-then-map chain.'
					},
					{
						kind: 'code',
						lang: 'python',
						run: true,
						code: `nums = list(range(1, 11))

squares = [n * n for n in nums]
print("squares:", squares)

evens_doubled = [n * 2 for n in nums if n % 2 == 0]
print("even, doubled:", evens_doubled)

# Nested: build a tiny 3x3 grid, the shape of a small image patch.
grid = [[row * 3 + col for col in range(3)] for row in range(3)]
for row in grid:
    print(row)`
					},
					{
						kind: 'callout',
						tone: 'tip',
						title: 'This is the on-ramp to vectorization',
						text: 'A comprehension still loops in Python, so it is not fast for big numeric work. But it trains your brain to think in "transform the whole collection at once," which is exactly the mindset NumPy and PyTorch reward, where the same idea runs in a fast kernel.'
					},
					{
						kind: 'check',
						q: 'Write a comprehension that keeps only the positive numbers from xs.',
						a: '[x for x in xs if x > 0]. The value is x, the loop is for x in xs, and the filter is if x > 0.'
					}
				]
			},
			{
				id: 'comprehensions:dict-set',
				title: 'Dict and set comprehensions',
				blocks: [
					{
						kind: 'p',
						text: 'The same syntax builds dicts and sets by swapping the brackets. A **dict comprehension** uses `{key: value for ...}`, a **set comprehension** uses `{value for ...}`. Great for inverting a lookup, reshaping config, or deduping while you transform.'
					},
					{
						kind: 'code',
						lang: 'python',
						run: true,
						code: `words = ["noise", "image", "unet", "loss"]

# index each word: {word: position}
index = {word: i for i, word in enumerate(words)}
print(index)

# invert a mapping
by_position = {i: word for word, i in index.items()}
print(by_position)

# set comprehension: unique lengths
lengths = {len(w) for w in words}
print("distinct lengths:", lengths)`
					},
					{
						kind: 'check',
						q: 'How do you build {n: n*n} for n in 1..5 as a dict comprehension?',
						a: '{n: n * n for n in range(1, 6)}. Curly braces with a key:value expression makes it a dict rather than a set or list.'
					}
				]
			},
			{
				id: 'comprehensions:generators',
				title: 'Generators: streams that never fully materialize',
				blocks: [
					{
						kind: 'p',
						text: 'Swap the square brackets of a comprehension for parentheses and you get a **generator**: a lazy stream that produces values one at a time instead of building the whole list in memory. This is how PyTorch data loaders feed you batches without holding the entire dataset in RAM, which matters a lot on an 8GB machine.'
					},
					{
						kind: 'p',
						text: 'You can also write a generator function with `yield`, which pauses and resumes, handing back one value per iteration. Think of it as a function that can return many times.'
					},
					{
						kind: 'code',
						lang: 'python',
						run: true,
						code: `# A generator expression: nothing is computed until you iterate.
squares = (n * n for n in range(1, 6))
print(squares)                 # a generator object, not a list
print(list(squares))           # now it runs

# A generator function with yield: a lazy noise schedule.
def noise_schedule(steps):
    noise = 1.0
    for _ in range(steps):
        yield noise            # hand back one value, then pause
        noise *= 0.6

for i, level in enumerate(noise_schedule(5)):
    print(f"step {i}: {level:.3f}")`
					},
					{
						kind: 'callout',
						tone: 'info',
						title: 'Why lazy matters for you',
						text: 'Materializing every batch of a big image dataset at once would blow past your unified memory. Generators and data loaders stream batches in, use them, and let them go, keeping memory flat.'
					},
					{
						kind: 'check',
						q: 'What is the memory difference between [x for x in big] and (x for x in big)?',
						a: 'The square-bracket list builds and holds every element at once. The parenthesized generator produces elements one at a time and never stores them all, so it uses far less memory for large or streaming data.'
					}
				]
			}
		]
	},

	{
		id: 'classes',
		number: '07',
		title: 'Classes and OOP',
		tag: 'Fundamentals',
		blurb:
			'class, __init__, self, inheritance. This module exists so that nn.Module feels like an old friend later.',
		lessons: [
			{
				id: 'classes:basics',
				title: 'class, __init__, and the explicit self',
				blocks: [
					{
						kind: 'p',
						text: 'Python classes will feel familiar from JS classes, with two visible differences. The constructor is a specially named method, `__init__` (double underscores, said "dunder init"). And the instance is passed to every method as an explicit first parameter, conventionally named `self`. Where JS hides `this`, Python spells it out.'
					},
					{
						kind: 'bridge',
						title: 'Defining a class',
						js: `class Counter {
  constructor(start = 0) {
    this.value = start;
  }
  increment() {
    this.value += 1;
    return this.value;
  }
}
const c = new Counter(10);
c.increment();`,
						py: `class Counter:
    def __init__(self, start=0):
        self.value = start

    def increment(self):
        self.value += 1
        return self.value

c = Counter(10)     # no "new" keyword
c.increment()`,
						note: 'No new keyword: you call the class like a function. self is not magic, it is just the first parameter, and you must write it in every method definition.'
					},
					{
						kind: 'code',
						lang: 'python',
						run: true,
						code: `class RunningAverage:
    def __init__(self):
        self.total = 0.0
        self.count = 0

    def update(self, value):
        self.total += value
        self.count += 1

    def average(self):
        return self.total / self.count if self.count else 0.0

# Tracking a training loss, the way real loops do.
tracker = RunningAverage()
for loss in [0.9, 0.7, 0.55, 0.5]:
    tracker.update(loss)

print(f"seen {tracker.count} steps")
print(f"average loss: {tracker.average():.3f}")`
					},
					{
						kind: 'check',
						q: 'Why does every method list self as its first parameter?',
						a: 'Because Python passes the instance explicitly rather than hiding it like JS this. self is just a name for "the object this method was called on," and you use self.attr to read and write instance state.'
					}
				]
			},
			{
				id: 'classes:inheritance',
				title: 'Inheritance, and a first look at nn.Module',
				blocks: [
					{
						kind: 'p',
						text: 'Subclassing uses parentheses: `class Cat(Animal)`. You call the parent constructor with `super().__init__()`, just like JS `super()`. This is the exact pattern every PyTorch model uses, so let us look at it side by side with a React component, because the shape is the same: a class that sets up its pieces in the constructor and defines behavior in one main method.'
					},
					{
						kind: 'bridge',
						title: 'Subclass and a familiar shape',
						js: `class Layer extends Base {
  constructor(size) {
    super();
    this.size = size;
  }
  forward(x) {
    return transform(x, this.size);
  }
}`,
						py: `class Layer(Base):
    def __init__(self, size):
        super().__init__()
        self.size = size

    def forward(self, x):
        return transform(x, self.size)`,
						note: 'Hold this shape in your head. A PyTorch model is a class that subclasses nn.Module, builds its layers in __init__, and defines the computation in forward. You have already seen the whole skeleton.'
					},
					{
						kind: 'code',
						lang: 'python',
						run: true,
						code: `class Animal:
    def __init__(self, name):
        self.name = name

    def speak(self):
        return "..."

class Cat(Animal):
    def speak(self):                 # override
        return f"{self.name} says meow"

class Loud(Cat):
    def __init__(self, name):
        super().__init__(name)       # call parent setup
        self.name = name.upper()

print(Animal("thing").speak())
print(Cat("Tensor").speak())
print(Loud("Tensor").speak())`
					},
					{
						kind: 'callout',
						tone: 'info',
						title: 'This is the whole trick',
						text: 'When you meet class TinyUNet(nn.Module) in the diffusion module, there is nothing new to learn about the class machinery. __init__ builds layers, forward runs them, super().__init__() wires up the base. You already read this fluently.'
					},
					{
						kind: 'check',
						q: 'In class Model(nn.Module), what do __init__ and forward each do?',
						a: '__init__ constructs and registers the layers (the parts of the network), calling super().__init__() first. forward defines the computation: how an input tensor flows through those layers to an output.'
					}
				]
			}
		]
	},

	{
		id: 'numpy',
		number: '08',
		title: 'NumPy, where "not slow" becomes visible',
		tag: 'Vectorize',
		blurb:
			'Arrays with shapes, dtypes, and broadcasting. Then a timed race: a Python loop versus one vectorized call.',
		lessons: [
			{
				id: 'numpy:arrays',
				title: 'The ndarray: shape and dtype',
				blocks: [
					{
						kind: 'p',
						text: 'NumPy gives Python the thing it was missing: a real numeric array, the `ndarray`. Unlike a list, it is a contiguous block of numbers of a single type, which is exactly why operations on it can run in fast compiled code. A tensor is this same idea with a GPU and gradients bolted on, so everything here transfers directly to PyTorch.'
					},
					{
						kind: 'p',
						text: 'Two properties define an array: its **shape** (a tuple of dimensions) and its **dtype** (the number type, like `float32`). An image batch of shape `(64, 3, 32, 32)` is 64 images, 3 color channels, 32 by 32 pixels. Get comfortable reading shapes and you can read any model.'
					},
					{
						kind: 'code',
						lang: 'python',
						run: true,
						caption: 'NumPy is available in the browser Python. First Run warms it up.',
						code: `import numpy as np

a = np.array([1, 2, 3, 4], dtype=np.float32)
print("array:", a)
print("shape:", a.shape, "dtype:", a.dtype)

# A fake grayscale image: 4x4 pixels, values 0..1
img = np.zeros((4, 4), dtype=np.float32)
img[1:3, 1:3] = 1.0            # slice-assign a bright square in the middle
print(img)
print("shape:", img.shape, "min:", img.min(), "max:", img.max())`
					},
					{
						kind: 'callout',
						tone: 'tip',
						title: 'Slicing came back',
						text: 'img[1:3, 1:3] is the slicing from Module 3, now in two dimensions: rows 1 to 2, columns 1 to 2. This is the same syntax you will use to crop and index tensors.'
					},
					{
						kind: 'check',
						q: 'An array has shape (64, 3, 32, 32). What is each number?',
						a: '64 images in the batch, 3 color channels each, 32 pixels tall, 32 pixels wide. Reading shapes left to right tells you the structure of the data.'
					}
				]
			},
			{
				id: 'numpy:broadcasting',
				title: 'Vectorization and broadcasting',
				blocks: [
					{
						kind: 'p',
						text: '**Vectorization** means expressing an operation over a whole array at once instead of element by element. `a + b`, `a * 2`, `np.exp(a)`: each is one call that runs a compiled loop internally. **Broadcasting** is the rule that lets arrays of different but compatible shapes combine, stretching the smaller one without copying. It is how you add a bias vector to a whole batch, or normalize every pixel by a per-channel mean.'
					},
					{
						kind: 'bridge',
						title: 'Element-wise work',
						js: `// JS: you write the loop yourself
const out = a.map((v, i) => v + b[i]);
const scaled = a.map(v => v * 2);`,
						py: `# NumPy: no loop, the kernel does it
out = a + b        # element-wise add
scaled = a * 2     # scalar broadcast over all elements`,
						note: 'The Python line looks like scalar math but operates on entire arrays. That visual simplicity is the point: you describe the whole-array operation and a fast kernel executes it.'
					},
					{
						kind: 'code',
						lang: 'python',
						run: true,
						code: `import numpy as np

# A batch of 3 pixels, each with R, G, B channels.
batch = np.array([
    [0.2, 0.4, 0.6],
    [0.1, 0.5, 0.9],
    [0.0, 0.3, 0.7],
], dtype=np.float32)
print("batch shape:", batch.shape)

# Per-channel mean: collapse the batch dimension (axis 0).
channel_mean = batch.mean(axis=0)
print("channel mean:", channel_mean)

# Broadcasting: subtract a length-3 vector from every row.
centered = batch - channel_mean
print("centered:\\n", centered)
print("new per-channel mean (near zero):", centered.mean(axis=0))`
					},
					{
						kind: 'check',
						q: 'batch has shape (3, 3) and channel_mean has shape (3,). Why does batch - channel_mean work?',
						a: 'Broadcasting stretches the length-3 vector across all 3 rows, subtracting it from each row without you writing a loop. The trailing dimensions match (3 and 3), so the shapes are compatible.'
					}
				]
			},
			{
				id: 'numpy:race',
				title: 'The stopwatch: loop versus vectorized',
				blocks: [
					{
						kind: 'p',
						text: 'Here is the moment the whole reframe becomes physical. We compute the same thing two ways on a million numbers: once with a pure Python loop (the "slow Python" everyone warned you about), and once with a single vectorized NumPy call (the fast kernel). We time both. Press Run and read the ratio.'
					},
					{
						kind: 'code',
						lang: 'python',
						run: true,
						caption: 'Real timing, in your browser. Try changing N.',
						code: `import numpy as np
import time

N = 1_000_000
data = np.random.rand(N).astype(np.float32)

# 1) Pure Python loop: the interpreter touches every element.
start = time.perf_counter()
total = 0.0
for x in data:
    total += x * x
loop_time = time.perf_counter() - start
print(f"python loop:  {loop_time*1000:8.1f} ms  -> {total:.1f}")

# 2) One vectorized call: the loop happens in compiled code.
start = time.perf_counter()
total_vec = np.sum(data * data)
vec_time = time.perf_counter() - start
print(f"vectorized:   {vec_time*1000:8.1f} ms  -> {total_vec:.1f}")

print(f"\\nvectorized is about {loop_time / vec_time:.0f}x faster")
print("same math, same Python, wildly different speed")`
					},
					{
						kind: 'callout',
						tone: 'myth',
						title: 'This is the whole argument',
						text: 'You just watched identical math run tens to hundreds of times faster, from the same Python program, purely because one version dispatched into a compiled kernel and the other looped in the interpreter. "Python is slow" was never about Python. It was about which layer does the arithmetic.'
					},
					{
						kind: 'check',
						q: 'Both versions are written in Python. Why is one dramatically faster?',
						a: 'The vectorized version hands the whole array to a compiled C loop that runs at native speed, paying Python overhead only once. The pure loop pays interpreter overhead on every one of the million iterations. Same language, different execution layer.'
					}
				]
			}
		]
	},

	{
		id: 'tensors',
		number: '09',
		title: 'PyTorch tensors',
		tag: 'PyTorch',
		blurb:
			'NumPy arrays that live on the GPU and remember how they were computed. Meet the mps device and autograd.',
		lessons: [
			{
				id: 'tensors:basics',
				title: 'Tensors are NumPy arrays with a GPU and a memory',
				blocks: [
					{
						kind: 'p',
						text: 'A PyTorch **tensor** is a NumPy array with two superpowers. First, it can live on a device: CPU or, on your Mac, the `mps` GPU, where operations run in Metal. Second, it can track the operations performed on it so gradients can be computed automatically. The API deliberately mirrors NumPy, so most of Module 8 transfers verbatim.'
					},
					{
						kind: 'callout',
						tone: 'warn',
						title: 'This runs on your Mac, not here',
						text: 'PyTorch cannot run in the browser, so from here on the code carries a "Run on your Mac" badge. Copy it into a .py file in your activated venv. The concepts are illustrated with animations and diagrams on this page.'
					},
					{
						kind: 'bridge',
						title: 'From array to tensor',
						js: `// NumPy (browser-runnable earlier)
import numpy as np
a = np.array([1, 2, 3], dtype=np.float32)
b = a * 2`,
						py: `# PyTorch (run on your Mac)
import torch
a = torch.tensor([1., 2., 3.])
b = a * 2                     # same syntax, can run on GPU`,
						note: 'The mental switch is tiny: np.array becomes torch.tensor, np.sum becomes torch.sum or a.sum(). The operations you learned carry straight over.'
					},
					{
						kind: 'code',
						lang: 'python',
						mac: true,
						caption: 'Run on your Mac inside your venv.',
						code: `import torch

device = "mps" if torch.backends.mps.is_available() else "cpu"

# Create on the CPU, then move to the GPU.
a = torch.tensor([1.0, 2.0, 3.0])
a = a.to(device)               # now lives in GPU memory
print(a, a.device, a.dtype)

# Operations run where the tensor lives: this add happens in Metal.
b = a * 2 + 1
print(b)

# Shapes and dtypes, exactly like NumPy.
img = torch.randn(64, 3, 32, 32, device=device)   # a batch of noise
print("batch shape:", tuple(img.shape))
print("one image:", tuple(img[0].shape))          # slicing again`
					},
					{
						kind: 'check',
						q: 'What does .to("mps") do, and why do it?',
						a: 'It moves the tensor into the GPU memory space so subsequent operations run on the Apple Silicon GPU through Metal, which is far faster for the large matrix math models need. On unified-memory Macs there is no separate copy across a bus, but you still choose the device.'
					}
				]
			},
			{
				id: 'tensors:autograd',
				title: 'Autograd: the tensor remembers, so you get gradients free',
				blocks: [
					{
						kind: 'p',
						text: 'Training is just "nudge the numbers to make the loss smaller." To know which way to nudge, you need the **gradient**: how the loss changes as each parameter changes. Computing that by hand for a big network would be miserable. PyTorch does it for you.'
					},
					{
						kind: 'p',
						text: 'When a tensor has `requires_grad=True`, PyTorch records every operation you apply to it, building a graph. Call `.backward()` on the final result and it walks that graph in reverse, filling in each tensor\'s `.grad` with the derivative. This is **autograd**, and it is the engine under every training loop.'
					},
					{
						kind: 'callout',
						tone: 'info',
						title: 'A gradient, intuitively',
						text: 'Stand on a hillside in fog. The gradient is the direction of steepest uphill and how steep it is. To minimize loss you step the opposite way, downhill. That single idea, repeated, is how models learn.'
					},
					{
						kind: 'code',
						lang: 'python',
						mac: true,
						caption: 'Run on your Mac. Watch a single parameter roll downhill.',
						code: `import torch

# One learnable parameter, starting at a bad value.
w = torch.tensor([5.0], requires_grad=True)
target = torch.tensor([2.0])
lr = 0.1

for step in range(20):
    loss = (w - target) ** 2      # simple bowl-shaped loss
    loss.backward()               # autograd fills w.grad

    with torch.no_grad():         # do not track the update itself
        w -= lr * w.grad          # step downhill
        w.grad.zero_()            # reset for the next step

    if step % 4 == 0:
        print(f"step {step:2d}: w = {w.item():.3f}, loss = {loss.item():.4f}")

print(f"landed near the target {target.item()}: w = {w.item():.3f}")`
					},
					{
						kind: 'check',
						q: 'What does calling loss.backward() actually do?',
						a: 'It runs backpropagation through the recorded graph, computing the gradient of the loss with respect to every tensor that had requires_grad=True, and stores each in that tensor .grad. You then use those gradients to update the parameters.'
					}
				]
			}
		]
	},

	{
		id: 'model',
		number: '10',
		title: 'Building a model',
		tag: 'PyTorch',
		blurb:
			'nn.Module is the class you already understand. Then the four-line heartbeat of every training loop.',
		lessons: [
			{
				id: 'model:nnmodule',
				title: 'nn.Module: __init__ builds it, forward runs it',
				blocks: [
					{
						kind: 'p',
						text: 'A model in PyTorch is a class that subclasses `nn.Module`. Everything you learned in Module 7 applies unchanged: `__init__` constructs the layers and calls `super().__init__()`, and `forward` defines how data flows through them. PyTorch tracks the layers you assign to `self` so it can find their parameters automatically.'
					},
					{
						kind: 'bridge',
						title: 'A component you already know how to read',
						js: `class Model {
  constructor() {
    this.dense1 = new Linear(784, 128);
    this.dense2 = new Linear(128, 10);
  }
  forward(x) {
    x = relu(this.dense1(x));
    return this.dense2(x);
  }
}`,
						py: `class Model(nn.Module):
    def __init__(self):
        super().__init__()
        self.dense1 = nn.Linear(784, 128)
        self.dense2 = nn.Linear(128, 10)

    def forward(self, x):
        x = torch.relu(self.dense1(x))
        return self.dense2(x)`,
						note: 'Layers are callable: self.dense1(x) runs the layer. You never call forward directly, you call the model, model(x), and PyTorch routes it to forward.'
					},
					{
						kind: 'code',
						lang: 'python',
						mac: true,
						caption: 'Run on your Mac.',
						code: `import torch
import torch.nn as nn

class TinyNet(nn.Module):
    def __init__(self):
        super().__init__()
        self.net = nn.Sequential(       # a stack of layers
            nn.Linear(784, 128),
            nn.ReLU(),
            nn.Linear(128, 10),
        )

    def forward(self, x):
        return self.net(x)

device = "mps" if torch.backends.mps.is_available() else "cpu"
model = TinyNet().to(device)

# Count the learnable parameters PyTorch found for us.
params = sum(p.numel() for p in model.parameters())
print(f"{params:,} parameters")

fake_batch = torch.randn(16, 784, device=device)   # 16 flattened images
out = model(fake_batch)                             # calls forward
print("output shape:", tuple(out.shape))            # (16, 10)`
					},
					{
						kind: 'check',
						q: 'You wrote forward, but you call model(x). Why does that work?',
						a: 'nn.Module makes the instance callable and routes model(x) to your forward method (plus some bookkeeping). Calling the module rather than forward directly is what lets hooks and autograd wrap the call correctly.'
					}
				]
			},
			{
				id: 'model:loop',
				title: 'The training loop: four steps, forever',
				blocks: [
					{
						kind: 'p',
						text: 'Every training loop in deep learning, from this toy up to Stable Diffusion, is the same four-beat rhythm. Learn it once here and you will recognize it everywhere.'
					},
					{
						kind: 'list',
						ordered: true,
						items: [
							'**Forward**: run inputs through the model to get predictions. (Module 10)',
							'**Loss**: measure how wrong the predictions are with a number. (a function)',
							'**Backward**: call loss.backward() to get gradients. (Module 9 autograd)',
							'**Step**: the optimizer nudges every parameter downhill, then you zero the gradients.'
						]
					},
					{
						kind: 'code',
						lang: 'python',
						mac: true,
						caption: 'Run on your Mac. The heartbeat, on fake data.',
						code: `import torch
import torch.nn as nn

device = "mps" if torch.backends.mps.is_available() else "cpu"

model = nn.Sequential(nn.Linear(10, 32), nn.ReLU(), nn.Linear(32, 1)).to(device)
loss_fn = nn.MSELoss()
optimizer = torch.optim.Adam(model.parameters(), lr=1e-2)

# Fake regression data: learn to sum ten numbers.
x = torch.randn(256, 10, device=device)
y = x.sum(dim=1, keepdim=True)

for epoch in range(200):
    pred = model(x)              # 1. forward
    loss = loss_fn(pred, y)      # 2. loss

    optimizer.zero_grad()        # clear old gradients
    loss.backward()              # 3. backward, autograd
    optimizer.step()             # 4. step, update weights

    if epoch % 40 == 0:
        print(f"epoch {epoch:3d}: loss = {loss.item():.4f}")

print(f"final loss: {loss.item():.4f}")`
					},
					{
						kind: 'callout',
						tone: 'tip',
						title: 'Do not forget zero_grad',
						text: 'PyTorch accumulates gradients by default, so you clear them each step with optimizer.zero_grad(). Forgetting it is the single most common training bug. Gradients from old steps pile up and the model wanders.'
					},
					{
						kind: 'check',
						q: 'Name the four steps of a training loop in order.',
						a: 'Forward (predictions), loss (measure error), backward (compute gradients with .backward()), step (optimizer updates parameters). Plus zero_grad to reset gradients each iteration.'
					}
				]
			}
		]
	},

	{
		id: 'diffusion',
		number: '11',
		title: 'A tiny diffusion model from scratch',
		tag: 'Build it',
		blurb:
			'Add noise, then learn to remove it. The forward process, the reverse process, and why the loss is just MSE.',
		lessons: [
			{
				id: 'diffusion:intuition',
				title: 'Forward adds noise, reverse removes it',
				blocks: [
					{
						kind: 'p',
						text: 'Diffusion is two processes that mirror each other. The **forward process** takes a clean image and gradually adds Gaussian noise over many steps until it is pure static. This part needs no learning at all, it is just math you apply. The **reverse process** is the hard, learned part: start from static and step by step remove noise until an image emerges.'
					},
					{
						kind: 'p',
						text: 'Drag the slider below. Left is the noised end of the forward process, right is the clean end. Training a diffusion model is teaching a network to take one small step to the right, over and over.'
					},
					{
						kind: 'noise',
						caption: 'Drag to scrub between pure noise and a clean image. Left adds noise, right removes it.'
					},
					{
						kind: 'callout',
						tone: 'info',
						title: 'The key inversion',
						text: 'You cannot jump from static to a picture in one leap. But removing a tiny bit of noise, when you already have a mostly-formed image, is a learnable task. Diffusion turns one impossible problem into thousands of easy ones.'
					},
					{
						kind: 'check',
						q: 'Which of the two processes, forward or reverse, requires a trained neural network?',
						a: 'The reverse (denoising) process. The forward process is fixed math that just adds noise on a schedule. The network learns to undo it, one small step at a time.'
					}
				]
			},
			{
				id: 'diffusion:schedule',
				title: 'The schedule, the UNet, and why the loss is MSE',
				blocks: [
					{
						kind: 'p',
						text: 'A **noise schedule** decides how much noise to add at each of the T timesteps: a little at first, more as you go. The beautiful part is a closed-form shortcut. Instead of adding noise T times, you can jump straight to the noised image at any timestep t with one formula: `x_t = sqrt(alpha_bar_t) * x_0 + sqrt(1 - alpha_bar_t) * noise`, where `alpha_bar_t` comes from the schedule.'
					},
					{
						kind: 'p',
						text: 'The network is usually a **UNet**: it takes a noisy image and the timestep t, and predicts the noise that was added. Not the clean image, the noise. Once you can predict the noise, you can subtract a scaled piece of it to step backward. And because you are comparing predicted noise to the actual noise you added, both known, the loss is simply **mean squared error** between them. That is it. The whole objective is "predict the noise, minimize MSE."'
					},
					{
						kind: 'code',
						lang: 'python',
						mac: true,
						caption: 'Run on your Mac. The forward process and the loss, in a dozen lines.',
						code: `import torch

# A cosine-ish linear schedule over T steps.
T = 1000
betas = torch.linspace(1e-4, 0.02, T)
alphas = 1.0 - betas
alpha_bars = torch.cumprod(alphas, dim=0)     # the running product

def add_noise(x0, t):
    """Jump straight to the noised image at timestep t (the shortcut)."""
    noise = torch.randn_like(x0)
    a_bar = alpha_bars[t].view(-1, 1, 1, 1)   # broadcast over image dims
    x_t = a_bar.sqrt() * x0 + (1 - a_bar).sqrt() * noise
    return x_t, noise

# The training target: the model predicts "noise", we compare to the real noise.
def diffusion_loss(model, x0):
    b = x0.size(0)
    t = torch.randint(0, T, (b,))             # a random timestep per image
    x_t, true_noise = add_noise(x0, t)
    predicted_noise = model(x_t, t)           # the UNet's job
    return torch.nn.functional.mse_loss(predicted_noise, true_noise)

# Sanity check with a fake batch of 8 single-channel 28x28 images.
fake_images = torch.rand(8, 1, 28, 28)
noised, noise = add_noise(fake_images, torch.randint(0, T, (8,)))
print("noised batch shape:", tuple(noised.shape))
print("loss is just MSE between predicted and actual noise")`
					},
					{
						kind: 'check',
						q: 'What does the UNet predict, and why does that make the loss MSE?',
						a: 'It predicts the noise that was added to the image at timestep t. Because you added that noise yourself, you know the true answer, so training just minimizes mean squared error between the predicted noise and the real noise.'
					}
				]
			},
			{
				id: 'diffusion:train',
				title: 'Train a real tiny DDPM on your Mac',
				blocks: [
					{
						kind: 'p',
						text: 'Now assemble the pieces into a runnable DDPM (Denoising Diffusion Probabilistic Model) on MNIST-scale data. This is small enough to train on an M2 Air in a few minutes per epoch on `mps`. It uses a compact UNet with a timestep embedding. Read it top to bottom: you will recognize the class from Module 7, the loop from Module 10, and the schedule from the last lesson.'
					},
					{
						kind: 'code',
						lang: 'python',
						mac: true,
						caption: 'Run on your Mac: python train_ddpm.py. Needs torch and torchvision.',
						code: `import torch
import torch.nn as nn
import torch.nn.functional as F
from torch.utils.data import DataLoader
from torchvision import datasets, transforms

device = "mps" if torch.backends.mps.is_available() else "cpu"

# --- schedule ---
T = 300
betas = torch.linspace(1e-4, 0.02, T, device=device)
alphas = 1.0 - betas
alpha_bars = torch.cumprod(alphas, dim=0)

def add_noise(x0, t):
    noise = torch.randn_like(x0)
    a_bar = alpha_bars[t].view(-1, 1, 1, 1)
    return a_bar.sqrt() * x0 + (1 - a_bar).sqrt() * noise, noise

# --- a compact UNet-ish denoiser with a timestep embedding ---
class TinyUNet(nn.Module):
    def __init__(self, ch=64):
        super().__init__()
        self.time = nn.Sequential(nn.Linear(1, ch), nn.SiLU(), nn.Linear(ch, ch))
        self.enc1 = nn.Conv2d(1, ch, 3, padding=1)
        self.enc2 = nn.Conv2d(ch, ch, 3, padding=1)
        self.dec1 = nn.Conv2d(ch, ch, 3, padding=1)
        self.out = nn.Conv2d(ch, 1, 3, padding=1)

    def forward(self, x, t):
        temb = self.time(t.float().unsqueeze(-1) / T)    # (B, ch)
        temb = temb[:, :, None, None]                    # broadcast over H, W
        h = F.silu(self.enc1(x)) + temb
        h = F.silu(self.enc2(h))
        h = F.silu(self.dec1(h))
        return self.out(h)

# --- data: MNIST scaled to [-1, 1] ---
tf = transforms.Compose([transforms.ToTensor(), transforms.Normalize((0.5,), (0.5,))])
data = datasets.MNIST("./data", train=True, download=True, transform=tf)
loader = DataLoader(data, batch_size=128, shuffle=True, num_workers=0)

model = TinyUNet().to(device)
opt = torch.optim.Adam(model.parameters(), lr=2e-4)

# --- the four-beat training loop, now with diffusion loss ---
for epoch in range(3):
    for step, (x0, _) in enumerate(loader):
        x0 = x0.to(device)
        t = torch.randint(0, T, (x0.size(0),), device=device)
        x_t, true_noise = add_noise(x0, t)

        pred = model(x_t, t)                 # 1. forward
        loss = F.mse_loss(pred, true_noise)  # 2. loss (just MSE)

        opt.zero_grad()
        loss.backward()                      # 3. backward
        opt.step()                           # 4. step

        if step % 100 == 0:
            print(f"epoch {epoch} step {step:4d} loss {loss.item():.4f}")

# --- sampling: walk the reverse process from pure noise ---
@torch.no_grad()
def sample(n=8):
    x = torch.randn(n, 1, 28, 28, device=device)
    for t in reversed(range(T)):
        z = torch.randn_like(x) if t > 0 else 0
        tb = torch.full((n,), t, device=device)
        beta = betas[t]
        a = alphas[t]
        a_bar = alpha_bars[t]
        pred_noise = model(x, tb)
        # one reverse step of the DDPM update
        x = (1 / a.sqrt()) * (x - (beta / (1 - a_bar).sqrt()) * pred_noise)
        x = x + beta.sqrt() * z
    return x.clamp(-1, 1)

samples = sample()
print("generated batch:", tuple(samples.shape), "on", samples.device)
# Save with torchvision.utils.save_image(samples * 0.5 + 0.5, "samples.png")`
					},
					{
						kind: 'callout',
						tone: 'tip',
						title: 'Keep it cool',
						text: 'The M2 Air has no fan. Three epochs is plenty to see blurry digits emerge. If it feels hot, lower the batch size or epoch count. You are training a real generative model on a laptop, which is genuinely remarkable.'
					},
					{
						kind: 'check',
						q: 'In the sampling function, why do we loop t from T-1 down to 0?',
						a: 'Because sampling is the reverse process: we start from pure noise (timestep T) and walk backward toward a clean image (timestep 0), removing a bit of predicted noise at each step.'
					}
				]
			}
		]
	},

	{
		id: 'stable-diffusion',
		number: '12',
		title: 'Running a real Stable Diffusion model locally',
		tag: 'Ship it',
		blurb:
			'Three Apple Silicon paths to real image generation, the memory realities of an 8GB Air, and your first prompt.',
		lessons: [
			{
				id: 'stable-diffusion:options',
				title: 'Three ways to run SD on Apple Silicon',
				blocks: [
					{
						kind: 'p',
						text: 'You just built the mechanism from scratch. A production model like Stable Diffusion is the same idea at scale, with a text encoder guiding the denoiser and a latent-space trick for efficiency. You do not need to train it, the weights are public. There are three good ways to run it on your Mac.'
					},
					{
						kind: 'list',
						items: [
							'**diffusers with the mps backend**: the Hugging Face library, pure PyTorch, using the same `mps` device you already know. Easiest on-ramp because it is the PyTorch you just learned.',
							'**MLX (mlx-examples)**: Apple\'s own array framework, built for unified memory and Apple Silicon. Fast and memory-efficient, with ready-made Stable Diffusion examples.',
							'**Core ML (ml-stable-diffusion)**: Apple\'s converted models running through the Apple Neural Engine. Excellent efficiency, more setup, best when you want the ANE rather than the GPU.'
						]
					},
					{
						kind: 'callout',
						tone: 'tip',
						title: 'Start with diffusers',
						text: 'For your first image, use diffusers with mps. It reuses everything from this course, and you can graduate to MLX or Core ML later for speed once you know it works.'
					},
					{
						kind: 'check',
						q: 'Which path most directly reuses the PyTorch and mps knowledge from this course?',
						a: 'The diffusers library with the mps backend. It is pure PyTorch, so the device selection, tensors, and model call patterns are exactly what you already practiced.'
					}
				]
			},
			{
				id: 'stable-diffusion:constraints',
				title: 'The 8GB reality: memory, model choice, and heat',
				blocks: [
					{
						kind: 'p',
						text: 'The M2 Air shares one pool of unified memory between CPU and GPU, and on the 8GB model that pool is tight for image generation. A few practical rules keep you out of trouble and out of swap.'
					},
					{
						kind: 'list',
						items: [
							'**Prefer SD 1.5 over SDXL** on 8GB. SDXL is far larger and will thrash memory. SD 1.5 fits comfortably and still makes great images.',
							'**Use float16** (half precision). It halves memory versus float32 and runs well on mps.',
							'**Generate one image at a time.** Batch size 1. The fanless design means sustained load throttles, so one image, let it finish, then the next.',
							'**Enable attention slicing** in diffusers. It trades a little speed for a lot less peak memory, which is exactly the trade you want on 8GB.',
							'**Keep resolution modest** at first (512x512 for SD 1.5). Push higher only once you know your memory headroom.'
						]
					},
					{
						kind: 'callout',
						tone: 'warn',
						title: 'Watch for swap',
						text: 'If generation crawls and your Mac gets hot and unresponsive, you have spilled into swap. Close other apps, drop to float16, enable attention slicing, and stick to SD 1.5 at 512x512. On 8GB these are not optional niceties, they are the difference between working and hanging.'
					},
					{
						kind: 'check',
						q: 'Why SD 1.5 rather than SDXL on an 8GB M2 Air?',
						a: 'SDXL needs much more memory than 8GB of unified memory comfortably provides, so it thrashes and swaps. SD 1.5 fits, runs well in float16, and still produces high-quality 512x512 images.'
					}
				]
			},
			{
				id: 'stable-diffusion:first-image',
				title: 'Your first locally generated image',
				blocks: [
					{
						kind: 'p',
						text: 'Here is the whole path to a real image, tuned for your Air. Install the libraries, load SD 1.5 in half precision onto `mps`, enable the memory savers, and generate one 512x512 image. Every line uses something from earlier: the device selection from Module 1, the model call from Module 10, the reverse sampling you built in Module 11.'
					},
					{
						kind: 'code',
						lang: 'bash',
						mac: true,
						caption: 'One-time install inside your activated venv.',
						code: `pip install diffusers transformers accelerate safetensors`
					},
					{
						kind: 'code',
						lang: 'python',
						mac: true,
						caption: 'Run on your Mac: python first_image.py',
						code: `import torch
from diffusers import StableDiffusionPipeline

device = "mps" if torch.backends.mps.is_available() else "cpu"

# SD 1.5 in half precision: fits 8GB, runs on the Apple GPU via Metal.
pipe = StableDiffusionPipeline.from_pretrained(
    "runwayml/stable-diffusion-v1-5",
    torch_dtype=torch.float16,
)
pipe = pipe.to(device)

# The memory savers that matter on a fanless 8GB Air.
pipe.enable_attention_slicing()

prompt = "a tiny cozy bookshop on a rainy street, warm light, watercolor"

# One image at a time. A fixed seed makes it reproducible.
generator = torch.Generator(device=device).manual_seed(42)
image = pipe(
    prompt,
    num_inference_steps=25,      # the reverse diffusion steps you now understand
    guidance_scale=7.5,          # how strongly to follow the prompt
    height=512, width=512,
    generator=generator,
).images[0]

image.save("first_image.png")
print("saved first_image.png")`
					},
					{
						kind: 'callout',
						tone: 'info',
						title: 'Look what num_inference_steps is',
						text: 'Those 25 steps are exactly the reverse process from Module 11: start from noise, and take 25 learned denoising steps guided by your prompt. You built the toy version of this by hand. Now you are running the real thing.'
					},
					{
						kind: 'p',
						text: 'That is the finish line. You relearned Python by bridging from what you already knew, you dismantled the "slow" myth with a stopwatch, you built a diffusion model from first principles, and you generated a real image on your own laptop. The orchestration layer was never the bottleneck. It was always just you, describing what you wanted, and letting the fast kernels do the math.'
					},
					{
						kind: 'check',
						q: 'What are num_inference_steps in the pipeline, in the language of this course?',
						a: 'They are the number of reverse-diffusion denoising steps: starting from pure noise and stepping toward a clean image, exactly the reverse process you implemented by hand in the tiny DDPM, now guided by your text prompt.'
					}
				]
			}
		]
	}
];

/** Flat list of every lesson with its module, for prev/next and counting. */
export const flatLessons = modules.flatMap((m) =>
	m.lessons.map((l) => ({ moduleId: m.id, lesson: l }))
);

export const totalLessons = flatLessons.length;

export function getModule(id: string): Module | undefined {
	return modules.find((m) => m.id === id);
}

export function moduleIndex(id: string): number {
	return modules.findIndex((m) => m.id === id);
}
