# Reader-Friendly Formatting

The most common failure mode in long lessons is *wall-of-text*: a 2,000-word screen of prose with no visual rhythm. Learners bounce off it. This file is the standard for how lesson HTML *physically looks* — the spacing, chunking, and visual furniture that turns a dense topic into something a tired person at 9 PM will actually read.

## The reading-width rule

Every prose container caps at `max-width: var(--measure-prose)` (about 65–75 characters per line). This is the single biggest accessibility and readability lever you have. Wide-screen full-width prose is exhausting; capped prose with whitespace on either side feels like a book.

```html
<article class="lesson">
  <div class="lesson__body">
    <!-- prose lives here, auto-capped to --measure-prose -->
  </div>
</article>
```

Wide elements (figures, code blocks with long lines, interactive widgets, side-by-side comparisons) can opt out by using `.lesson__wide` or sitting outside `.lesson__body`. They become visual breaks *because* they break the prose width.

## Paragraph length

- **No paragraph longer than ~5 lines at the prose width.** If you wrote one, split it. Almost every "five-line paragraph" actually contains two ideas.
- **A 1-2 line paragraph is fine and often great** for emphasis or punctuation.
- **Never** a paragraph longer than 7 lines. That's a wall.

## Chunking devices — use them, don't hoard them

A lesson over ~500 words should have at least one of these every screen-height of scroll. Variety matters; same device five times = pattern fatigue.

### Subheadings
Lessons get H2 and H3 inside the body, not just one H1 at the top. Subheadings are the table of contents in disguise — a learner skimming for "the part about X" needs them.

### Callouts
Short colored side notes. They break the visual rhythm and let you say something *aside* from the main argument without derailing the paragraph flow.

```html
<aside class="callout callout--note">
  <strong>Why this matters:</strong> The choice between fixed and dynamic
  binding is the single biggest source of confusion when moving from Python
  to Rust. We'll come back to it.
</aside>
```

Variants: `.callout--note`, `.callout--warning`, `.callout--success`, `.callout--narrator` (for the recurring character voice if the curriculum has one), `.callout--question` (for prompts).

### Pull quotes
A single sentence enlarged and offset, often a key definition or a memorable claim. Use sparingly — once or twice per lesson.

### Numbered or bulleted lists
When you have three or more parallel items, list them. Inline `"there are A, B, and C"` works for two; three is where lists win.

### Tables
For *comparisons* or *small lookups*. Not for narrative. Tables die on mobile if they have more than ~4 columns — keep them lean and let columns wrap.

### Figures with captions
Every image, diagram, or screenshot gets a caption in a smaller, muted style. The caption tells the learner what to notice — not "Figure 3" but "Notice how the tannin/acid balance shifts as the vintage ages — that's why a 2-year-old Barolo tastes harsh."

### Inline diagrams over written description
If you find yourself writing more than a sentence to describe a spatial relationship ("the X sits above the Y which connects to Z"), draw it. SVG inline diagrams cost almost nothing and replace 30 words of confusing prose.

### Sidebars
For tangents the learner can skip without breaking the through-line. Visually offset, narrower than the prose, distinct background.

### Visual section dividers
A horizontal rule, a row of dots, a small ornamental glyph — a deliberate breath between major sections. Way better than a forced subheading when the next section is a true tonal shift rather than a new topic.

## Code blocks — they deserve special attention

Code is where reader-friendliness fails hardest. Defaults to follow:

- **Syntax-highlighted** using Prism.js (CDN). Plain `<pre>` is acceptable in a pinch but always feels amateurish.
- **Line height ≥ 1.5** inside the code block. Cramped code is unreadable.
- **Generous padding** (`var(--space-4)` minimum). The code shouldn't kiss the edges.
- **Distinct background** that signals "this is code" — not the same as prose background.
- **Monospace font from `--font-mono`** — never inherit a sans body font.
- **Language label** in the top-right corner of the block ("python", "rust", "html") so the learner knows what they're looking at.
- **Copy button** when the snippet is meant to be tried (use one tiny inline JS handler — don't pull in a library for this).
- **Annotated lines** when explaining: either inline `// ↑ this is the part to notice` comments, or numbered callouts that match a list below the block.
- **Show, then explain.** Never paste a 40-line block and then explain it in a single paragraph below. Break it: show 8 lines, explain, show the next 8, explain.

```html
<figure class="code-block" data-lang="python">
  <header class="code-block__header">
    <span class="code-block__lang">python</span>
    <button class="code-block__copy" type="button">Copy</button>
  </header>
  <pre><code class="language-python">def greet(name):
    return f"Hello, {name}!"</code></pre>
</figure>
```

Inline code (`` `like this` ``) gets a soft tinted background, slightly smaller font size, and the mono font.

## Long-form lessons specifically

For lessons over ~1,500 words:

- **Anchor table of contents at the top** — every H2 listed, clickable, sticky on desktop if there's space
- **Reading time estimate in the hero band** (`<span class="tag">8 min read</span>`)
- **At least one interactive break** in the middle — a quick "try this" widget, a quiz, an interactive diagram — so the learner *does* something halfway through
- **End-of-lesson recap** — a short bulleted list of what they just learned, before the prev/next nav
- **Optional "go deeper" footer** — links to references, related lessons, or rabbit holes that aren't required

## Lessons specifically with code

Combine all of the above with:

- **Editable in-page code playground** for at least one example per lesson. CodeMirror 6 or a styled textarea + live run button.
- **Show output beside or below the code** — never on a different page.
- **Errors are part of the lesson.** Show a common wrong version, show the error message, explain. Learners gain more from seeing failures than from seeing perfect code.
- **Diff blocks** when introducing a change — green for the new lines, red for the removed ones — instead of two side-by-side code blocks the learner has to compare manually.

## The "skim test"

Before finalizing any lesson, scroll through it quickly without reading the prose. Ask:
- Can you see the **shape** of the lesson — sections, callouts, code blocks, figures?
- Are there at least 3 visual texture changes per screen of scroll?
- Are any paragraphs longer than 5 lines at the prose width?
- Does any single device (callouts, lists, tables) dominate?

If the skim test fails, the lesson fails — no matter how good the words are.
