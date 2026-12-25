# Interactive Library Catalog

Free, CDN-importable libraries. No accounts, no API keys, no build steps. All work under `file://` and on any static host.

Always include the library at the page that needs it — don't try to lazy-load globally. Pages should remain self-contained even if learners email them around.

## Audio / Music

- **Tone.js** — synthesizers, samplers, scheduling, virtual instruments
  `https://cdnjs.cloudflare.com/ajax/libs/tone/14.8.49/Tone.js`
- **Howler.js** — simple audio playback for samples, voice clips, ambient sound beds
  `https://cdnjs.cloudflare.com/ajax/libs/howler/2.2.4/howler.min.js`
- **WaveSurfer.js** — visual waveform playback (for ear training, pronunciation, music analysis)
  `https://cdnjs.cloudflare.com/ajax/libs/wavesurfer.js/7.7.3/wavesurfer.min.js`
- **VexFlow** — render music notation in the browser; pair with Tone.js for play-along lessons
  `https://cdn.jsdelivr.net/npm/vexflow@4.2.3/build/cjs/vexflow.js`

## Creative Coding / Drawing

- **p5.js** — canvas-based creative coding, drawing tools, generative art, animation
  `https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.9.0/p5.min.js`
- **Fabric.js** — interactive canvas with an object model — better for structured drawing tools
  `https://cdnjs.cloudflare.com/ajax/libs/fabric.js/5.3.1/fabric.min.js`
- **Paper.js** — vector-based drawing and animation (good for illustration tutorials)
  `https://cdnjs.cloudflare.com/ajax/libs/paper.js/0.12.17/paper-full.min.js`
- **Three.js** — 3D in the browser; for spatial topics, anatomy, architecture, chemistry
  `https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js`

## Animation

- **Anime.js** — lightweight, powerful JS animations; great for origami fold sequences, dice rolls, transitions
  `https://cdnjs.cloudflare.com/ajax/libs/animejs/3.2.1/anime.min.js`
- **GSAP** (free tier) — professional-grade animation with timeline control
  `https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js`
- **Lottie Web** — render Lottie/Bodymovin JSON animations from After Effects
  `https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie.min.js`
- **Rough.js** — sketchy, hand-drawn-style shapes (perfect for the Field Notebook aesthetic)
  `https://cdn.jsdelivr.net/npm/roughjs@4.6.6/bundled/rough.min.js`

## Code Editing & Execution

- **CodeMirror 6** — syntax-highlighted, in-page code editor with language support
  `https://cdnjs.cloudflare.com/ajax/libs/codemirror/6.0.1/codemirror.min.js`
- **Monaco Editor** (VS Code's editor) — heavier, but VS Code-quality
  `https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs/loader.min.js`
- **Prism.js** — syntax highlighting for *static* code blocks (lessons, references)
  `https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/prism.min.js`
- **Pyodide** — Python *in the browser*, real CPython compiled to WebAssembly. Lets a learner run pandas, scikit-learn, matplotlib without any install.
  `https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js`
- **SQL.js** — SQLite compiled to WebAssembly; lets learners run real SQL queries
  `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.2/sql-wasm.js`

## Data Visualization

- **Chart.js** — clean, responsive charts; sensible defaults
  `https://cdn.jsdelivr.net/npm/chart.js`
- **D3.js** — data-driven SVG for complex, custom visualizations
  `https://d3js.org/d3.v7.min.js`
- **Observable Plot** — D3's higher-level grammar-of-graphics layer
  `https://cdn.jsdelivr.net/npm/@observablehq/plot@0.6.14`
- **Vega-Lite** — declarative JSON charts
  `https://cdn.jsdelivr.net/npm/vega-lite@5.16.3`

## Math, Diagrams, Notation

- **KaTeX** — math rendering, much faster than MathJax
  `https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js`
- **Mermaid** — flowcharts, sequence diagrams, gantt charts from text
  `https://cdn.jsdelivr.net/npm/mermaid@10.6.1/dist/mermaid.min.js`
- **Excalidraw embed** — hand-drawn diagrams in lessons

## Maps & Geo

- **Leaflet.js** — interactive maps with OpenStreetMap tiles, no API key needed
  `https://unpkg.com/leaflet@1.9.4/dist/leaflet.js`
- **MapLibre GL JS** — vector tile maps (heavier, more powerful than Leaflet)
  `https://unpkg.com/maplibre-gl@3.6.2/dist/maplibre-gl.js`

## UI / Interaction

- **Swiper.js** — touch-friendly carousels and slides (recipe cards, flashcard stacks)
  `https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js`
- **Sortable.js** — drag-and-drop (ranking, sequence ordering, matching exercises)
  `https://cdnjs.cloudflare.com/ajax/libs/Sortable/1.15.0/Sortable.min.js`
- **Tippy.js** — popovers, tooltips, walkthroughs
  `https://unpkg.com/tippy.js@6/dist/tippy-bundle.umd.min.js`
- **canvas-confetti** — celebration effects on module completion
  `https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.2/dist/confetti.browser.min.js`
- **Shepherd.js** — guided tours / walkthroughs of complex pages
  `https://cdn.jsdelivr.net/npm/shepherd.js@11.2.0/dist/js/shepherd.min.js`

## Physics & Simulation

- **Matter.js** — 2D physics engine. Cloth, fluids, springs, gears — wonderful for engineering, physics, game-dev curricula
  `https://cdn.jsdelivr.net/npm/matter-js@0.19.0/build/matter.min.js`
- **Cannon-es** — 3D physics for Three.js scenes
  `https://cdn.jsdelivr.net/npm/cannon-es@0.20.0/dist/cannon-es.js`

## State / Storage Helpers

- **idb-keyval** — Promise-based localStorage replacement using IndexedDB. Use when you need to persist larger artifacts (saved drawings, recordings, code).
  `https://cdn.jsdelivr.net/npm/idb-keyval@6.2.1/dist/umd.js`

## Picking the right library

Don't reach for the heaviest option just because it's there. For a single ear-training exercise, Tone.js + a small hand-rolled UI beats VexFlow + Tone.js + Howler combined. The library catalog is a menu, not a checklist — pick the smallest set that makes the activity feel real.

## Where interactivity lives

The skill's interactivity mandate (see SKILL.md) requires demos in **two places**:

1. **Inside lessons** — embedded directly in the prose. The learner *encounters* the interactivity in the flow of reading; it isn't a destination they have to navigate to. This is where most teach-me interactivity should live.
2. **Standalone tool pages** — for the central activity of the topic (virtual instrument, drawing canvas, recipe book, code playground), with deep features that wouldn't fit inside a lesson.

If your only interactive piece is the standalone tool, you missed half the brief. Every module should have at least one in-lesson interactive moment.
