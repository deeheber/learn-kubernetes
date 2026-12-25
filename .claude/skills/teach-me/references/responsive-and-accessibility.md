# Responsive Design & Accessibility

teach-me curricula are personal: built for one named learner with stated preferences. That makes the accessibility story different from a public website. You optimize for the *specific* learner first, then layer on cheap-to-add general accessibility wins, then offer to retroactively adapt the curriculum for a *different* learner when asked.

## Step 1 — Honor the device choice

In Phase 0 the learner picks a primary device target. Their answer drives layout.

| Device target | Primary breakpoint | Layout strategy |
|---|---|---|
| **Phone-first** | Design at 375px, expand up | Single column, large tap targets (≥44px), nav collapses to bottom bar, no hover-dependent interactions |
| **Tablet-first** | Design at 768px | Two columns possible, mid-size touch targets, both touch and pointer flows |
| **Desktop-first** | Design at 1280px | Sidebar nav, multi-column where it helps, hover affordances OK |
| **Responsive (both / I don't know)** | Design at 1024px first, verify at 375px | Fluid layouts, no horizontal scroll at any width, touch-safe sizes throughout |

Most learners will pick *responsive* either explicitly or by saying "I'll probably use both". Default to responsive unless they're emphatic about a single device.

### Responsive checklist for every page

- Container widths use `max-width` + percentage / `min(...)` — never fixed pixel widths over ~600px without a fallback
- Font sizes use `clamp()` for headings so they shrink gracefully: `font-size: clamp(1.5rem, 1.1rem + 2vw, 2.5rem);`
- Touch targets ≥ 44×44px on phone-first and responsive builds
- No horizontal scroll at 375px width (test by resizing the browser narrow)
- Tables with more than 3 columns become cards-stacked-vertically below 600px (CSS `display: block` switch + repeated label markup)
- Interactive widgets (virtual instruments, canvases, dice) get a "best on tablet/desktop" notice if they truly need width — and a usable fallback (e.g., a sequence player instead of a wide keyboard)
- Navigation collapses to a hamburger or bottom bar below 600px

### Mockup test

When building the mockup in Phase 3, verify it at three widths: 375px, 768px, 1280px. Screenshot or describe each. The mockup conversation is also a chance to catch device problems before they propagate.

## Step 2 — Accessibility baseline (cheap, always-on)

These are the "do them unless there's a reason not to" defaults. They cost almost nothing during generation and they help everyone, not just learners with disabilities.

### Always

- **Semantic HTML.** Use `<nav>`, `<main>`, `<article>`, `<aside>`, `<section>`, `<figure>`, `<figcaption>`, `<button>`, headings in order (H1 → H2 → H3, no skips)
- **Every image has alt text** that describes the image's *role in the lesson*, not just what's in it. A diagram of phloem gets `alt="cross-section of plant stem showing phloem on the outer ring and xylem on the inner ring"`, not `alt="diagram"`
- **Decorative images get `alt=""`** so screen readers skip them
- **Color is never the only signal.** Success/warning/error states get an icon + a word, not just a color shift. Tannin levels in a flavor chart get a label too, not just a green-to-red bar
- **Focus styles are visible** — keep the browser default or replace with something equally obvious; never `outline: none` without a replacement
- **Form inputs have `<label>` elements** properly associated
- **Keyboard navigable** — every interactive widget responds to Tab + Enter + Space. Canvases and SVG widgets that capture pointer events also handle keyboard
- **Reduced motion respected** — wrap heavy animations in `@media (prefers-reduced-motion: reduce) { ... }` and provide a calm version
- **Contrast ≥ 4.5:1** for body text against background, ≥ 3:1 for large text. When building a wild aesthetic, verify the body text passes; you can keep accent colors loud as long as the *reading* surface is legible

### Skip without guilt

When the learner has explicitly opted into a wild aesthetic that trades some readability for personality, don't quietly water it down to pass WCAG. Honor their choice on the *aesthetic* and apply the baseline only where it doesn't fight the brief.

You're building a personal curriculum, not a public service. The "specific user, then layer wins" framing means you're allowed to make tradeoffs the learner agreed to — but you're not allowed to make those tradeoffs *for them* without their consent.

## Step 3 — Audit Mode: retrofitting an existing curriculum

When a user points you at an existing teach-me curriculum and asks whether it could be adapted for a different learner — different device, different accessibility profile, different language — enter **Audit Mode**.

### Triggering Audit Mode

Audit Mode triggers only when:

- The user gives you a URL or local path to a curriculum AND
- The user names a target audience or constraint ("could this work on my mom's phone?", "I want to send this to a friend who uses a screen reader", "is this readable for someone with color blindness?", "can we make this work in dark mode?")

Without the second piece — an explicit target — fall back to Tutor Mode or Setup Mode. A bare URL with no target ask is ambiguous; ask what they want assessed before doing anything.

### Audit workflow

1. **Confirm the target.** Repeat back what you understood: "You want me to assess `examples/wine-101/` for someone using a screen reader on iOS — is that right?"
2. **Fetch and read.** Walk the repo: `dashboard.html`, `theme.css`, `style-guide.html`, then sample 2–3 lesson pages and 1 tool page. Don't read every file.
3. **Score against the target.** Produce an audit report with three columns:
   - **What works** — things that already serve the target audience
   - **What needs change** — concrete problems with proposed fixes
   - **What's a redesign** — places where retrofitting is more expensive than rebuilding
4. **Estimate cost.** Like Setup Mode, lead with a token / dollar estimate for the conversion: "small retrofit (~$0.10)", "medium retrofit (~$0.40)", "rebuild with reused content (~$0.70)".
5. **Wait for direction.** Don't start editing. The audit is the deliverable; the user decides whether to proceed.
6. **If they proceed:** make changes primarily in `theme.css` and template-level files first (one change, propagates everywhere), then content-level changes per page. Update `style-guide.html` to reflect the new variant.

### Common audit targets and the levers that move them

| Target audience | Where to look first |
|---|---|
| Screen reader user | Semantic HTML structure, alt text quality, ARIA labels on widgets, focus order, skip links |
| Low vision / large text user | `clamp()` font scales, reading width, contrast ratios, browser zoom test |
| Color-blind user | Color-only signals, palette deuteranopia/protanopia simulation |
| Motor impairment | Tap target sizes, hover-dependent interactions, drag-only interactions |
| Phone-only user | Breakpoints, table-to-card conversions, wide widget fallbacks |
| Slow connection | Image sizes, CDN reliance, font loading, total page weight |
| Non-native English speaker | Reading level, idiom density, glossary presence |
| Different topic-prior-knowledge | Assumed knowledge in early lessons, glossary, "skip if you know" tags |

## Step 4 — Document the choices

Every curriculum's `style-guide.html` includes an **Accessibility & Device** section that states explicitly:

- Primary device target
- What's been done for accessibility, what's been deliberately left out, and why
- How to enable any optional alternate modes (dark theme, larger text, reduced motion)

This makes Audit Mode much cheaper later — and it makes the curriculum sharable with consent rather than surprise.
