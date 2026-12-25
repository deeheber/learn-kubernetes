# Style Guide Bible

The Style Guide Bible is a shared theme system that every page in the curriculum consumes via a single `<link rel="stylesheet">`. It exists so the learner — and you in Tutor Mode — can change a color, a font, or a corner radius in *one place* and have the change propagate to every lesson, exercise, and tool. It also exists so the curriculum has a single source of truth for visual identity rather than dozens of pages each carrying their own slightly-drifted copies of the styling.

CSS `<link>` works on `file://` (unlike `<script type="module">`), so this pattern is safe in every hosting context: local files, GitHub Pages, Netlify, custom domains.

## Files

```
my-learning-topic/
├── assets/
│   ├── theme.css            # ALL design tokens + base typography + nav + callouts
│   └── theme-extras.css     # Optional: lesson-specific component classes (e.g., flashcards, code-blocks)
├── style-guide.html         # Viewable bible — every token, every component, every variant
```

## Rule: Content vs. styling segregation

Lesson pages contain content + structure only. They never define colors, font sizes, spacings, or radii inline. They use semantic class names (`.callout--warning`, `.lesson__body`, `.code-block`) defined in `theme.css`.

- **Forbidden inside lesson HTML:** `style="color: ..."`, `<style>` blocks that define design tokens, hardcoded hex values, hardcoded font names, hardcoded pixel measurements for layout.
- **Allowed inside lesson HTML:** semantic class names, `style="..."` only for lesson-specific *content* layout that doesn't recur (a one-off grid for a specific diagram).
- **Lives in `theme.css`:** all CSS custom properties (`--color-*`, `--font-*`, `--space-*`, `--radius-*`), all base typography rules, all reusable component classes.

This means a learner who wants a dark mode, or you in Tutor Mode adding one, edits `theme.css` once.

## Minimum token set

Every `theme.css` defines these custom properties on `:root`. The names are stable across curricula so Tutor Mode and future skills can reason about them.

```css
:root {
  /* Color */
  --color-bg: ...;
  --color-bg-subtle: ...;       /* sidebars, callouts */
  --color-surface: ...;          /* cards */
  --color-text: ...;
  --color-text-muted: ...;
  --color-primary: ...;          /* accent — links, progress bars */
  --color-primary-contrast: ...; /* text on primary */
  --color-success: ...;
  --color-warning: ...;
  --color-danger: ...;
  --color-border: ...;

  /* Typography */
  --font-body: ...;
  --font-heading: ...;
  --font-mono: ...;
  --size-base: 1rem;
  --size-sm: 0.875rem;
  --size-lg: 1.125rem;
  --size-h1: 2.25rem;
  --size-h2: 1.75rem;
  --size-h3: 1.375rem;
  --line-body: 1.65;            /* generous — these are lessons, not marketing */
  --line-tight: 1.25;

  /* Layout */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-12: 3rem;
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 16px;
  --shadow-sm: ...;
  --shadow-md: ...;

  /* Reading width — critical for long-form lessons */
  --measure-prose: 68ch;        /* ~65–75 chars per line */
  --measure-wide: 92ch;
}
```

The `--measure-prose` token is non-negotiable. Lesson prose containers set `max-width: var(--measure-prose); margin: 0 auto;`. This is the single biggest lever against the wall-of-text problem.

## Minimum component set

Every `theme.css` defines these reusable classes — because every curriculum needs them and re-inventing them per lesson is how drift happens.

- `.site-nav` and `.site-nav a` — top breadcrumb nav
- `.lesson` — outer lesson container (handles `--measure-prose`)
- `.lesson__hero` — title + intro band
- `.lesson__body` — the prose region
- `.callout`, `.callout--note`, `.callout--warning`, `.callout--success`, `.callout--narrator` — colored side notes
- `.code-block` — styled code with syntax-aware monospace, line-height, padding, copy button affordance
- `.kbd` — keyboard key chip for shortcuts
- `.figure` and `.figure__caption` — images with attribution captions (see SKILL.md attribution rules)
- `.btn`, `.btn--primary`, `.btn--ghost` — buttons used in exercises
- `.progress-bar` and `.progress-bar__fill` — used in the dashboard *and* embedded inside lessons
- `.tag` — small label chips ("5 min read", "intermediate")
- `.divider` — section break inside long lessons
- `.tool-frame` — wrapper for embedded interactive widgets so they all sit in the page consistently

## Theme variants

If the learner picks a "switchable" theme system in Phase 0 (some learners love this), use CSS class scoping on `<html>`:

```css
:root { /* default tokens */ }
html.theme-night { /* dark mode overrides */ }
html.theme-paper { /* sepia/journal overrides */ }
```

A tiny inline `<script>` in `<head>` of every page reads `localStorage.getItem('<namespace>_theme')` and applies the class before paint to avoid flashes.

## style-guide.html — the viewable bible

A page that demonstrates every token and component in context. The learner can open it any time and see the visual vocabulary; you (in Tutor Mode) read it before generating new pages to stay consistent.

Sections:

1. **Identity** — the curriculum name, tone keywords ("playful & encouraging" / "quiet sketchbook"), one-line objective
2. **Color** — every color swatch with its token name and a usage note
3. **Typography** — every heading level and body style, in real prose, with the actual fonts loaded
4. **Spacing & radius** — visual scale
5. **Components** — every component class rendered with realistic content (a sample callout, a sample code block, a sample figure with caption)
6. **Tone examples** — a sample paragraph showing the *voice* — playful, formal, etc. — so future generations stay tonally consistent
7. **Don't list** — explicit anti-patterns ("don't use bright red for non-error UI", "don't break paragraphs over 5 lines")

## When the learner asks for a style change

In Tutor Mode, if the learner says "make it warmer" or "I want it darker", edit `theme.css` only. Every existing page picks up the change automatically. Show them `style-guide.html` to confirm before saving — they see the change applied to real components, not abstract swatches.

## When to add new components

If you find yourself defining the same visual treatment in two lessons, lift it into `theme.css` as a new component class and add it to `style-guide.html`. The bible grows with the curriculum.
