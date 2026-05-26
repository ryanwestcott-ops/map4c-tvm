# MAP4C TVM Solver Resources

A small static site of teaching resources for the Grade 12 College Math (MAP4C) Time Value of Money unit. Built to accompany the DDSB-hosted TVM Solver calculator.

## What's in here

- **Instructions** — how the calculator works, sign convention, P/Y vs C/Y, BEG vs END
- **Questions** — 8 practice problems covering FV, PMT, PV, N, I%, BEG mode, and Canadian mortgages
- **Answers** — worked solutions showing the TVM inputs and final answer for each problem
- **4 animated demos** — step-by-step walkthroughs of selected problems:
  - **Q1 Maya** — Solve for FV (simple savings)
  - **Q2 Aiden** — Solve for PMT (loan)
  - **Q4 Marcus** — Solve for FV with BEG mode (RRSP)
  - **Q7 Cara** — Solve for PMT, Canadian mortgage (C/Y = 2)

## Structure

```
.
├── index.html              landing page
├── instructions.html       how-to reference
├── questions.html          8 practice problems
├── answers.html            worked solutions
├── demos/
│   ├── q1-maya-fv.html
│   ├── q2-aiden-pmt.html
│   ├── q4-marcus-beg.html
│   └── q7-cara-mortgage.html
└── assets/
    ├── styles.css          shared design system
    └── demo-engine.js      shared animation engine
```

## Hosting on GitHub Pages

1. Create a new repo, push these files to it.
2. Settings → Pages → Source: `main` branch, root folder.
3. The site will be live at `https://<your-username>.github.io/<repo-name>/`.
4. Share that URL with students, or link to specific pages.

The site uses only relative paths, so it works in subdirectories without configuration.

## Adding more demos

Each demo HTML file follows the same pattern. To add a new one, copy any existing demo (e.g. `demos/q1-maya-fv.html`) and edit the `window.DEMO_CONFIG = {...}` block near the bottom. The `steps` array drives the animation:

```js
steps: [
  { title: "What you're doing", why: "Why you're doing it", target: "N", value: "48" },
  // target options:
  //   "N", "I", "PV", "PMT", "FV"          → type into that field
  //   "CY_CHANGE" + value "2 — Semi-Annual" → change C/Y dropdown
  //   "MODE_BEG" / "MODE_END"               → click mode toggle
  //   "BOTTOM"                              → highlight P/Y/C/Y/Mode row
  //   "SOLVE_FV" (or _PMT, _PV, _N, _I)     → click that Solve button
  //   "REVEAL"                              → animate count-up to answer
  //   (omitted)                             → caption only, no action
]
```

Update the `answer` block:

```js
answer: {
  value: 7825.27,           // numeric value for count-up animation
  field: "FV",              // which field to fill with the result
  fieldText: "7825.27",     // exact text to display in that field
  label: "FV — Future Value",
  note: "Plain-language summary shown below the value"
}
```

Then add a card to `index.html`, `questions.html`, and `answers.html` linking to it.

## Updating colours, fonts, or layout

All design tokens live in `assets/styles.css` at the top:

```css
:root {
  --paper:  #FAF7F2;   /* page background */
  --ink:    #1A2332;   /* primary text */
  --accent: #8B3A2F;   /* terracotta accent */
  ...
}
```

Change one variable and it ripples through every page.

## Tech notes

- No build step. Plain HTML/CSS/JS.
- Google Fonts (Fraunces, Source Sans 3, JetBrains Mono) loaded from CDN — works offline once cached.
- Tested in Chrome, Edge, Safari, Firefox.
- Animation engine: ~250 lines of vanilla JS in `assets/demo-engine.js`.

## License

For classroom use. Modify as you like.
