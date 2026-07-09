# Audit A7 — Global pages + personalization/theme system

Routes (Part 1): `/`, `/math53`, `/math3d`, `/settings`, `/demo`
Method: `scripts/audit-page.mjs` at 1280x900 and 390x844 (single Chrome, port 9381), plus a
custom CDP script for the theme/personalization matrix (port 9382), plus manual visual
review of every screenshot and report.json.

Screenshots:
- Part 1: `/private/tmp/claude-501/-Users-hari7aran-Desktop-personal-projects-teacher/72dad75e-cd8d-41b6-ba92-d333bbd01076/scratchpad/audit/a7/<route>-<viewport>/`
- Part 2 (theme matrix): `/private/tmp/claude-501/-Users-hari7aran-Desktop-personal-projects-teacher/72dad75e-cd8d-41b6-ba92-d333bbd01076/scratchpad/audit/a7/theme-matrix/`
- Part 2 script (for reproducibility): `/private/tmp/claude-501/-Users-hari7aran-Desktop-personal-projects-teacher/72dad75e-cd8d-41b6-ba92-d333bbd01076/scratchpad/audit/a7/theme-matrix.mjs`

## Findings

| Severity | Page | Description | Screenshot |
|---|---|---|---|
| P0 | `/` (index.html) — **light theme only** | On the homepage hero, the decorative `AmbientCanvas` (`src/components/home/HomeExperience.tsx`) always fills to `--bg-scene` (`#333333`, by design, same as math-scene canvases). The hero `<h1>daimon</h1>` and subtitle sit directly on top of that canvas using `text-[var(--text)]` / `text-[var(--stroke)]`, which in the **light** theme resolve to dark colors (`--text:#171717`, `--stroke:#444444` = `GREY_D`) intended for a light page background. Result: dark-gray text on a dark-gray canvas. Measured pixel contrast on the actual screenshot: subtitle text ~RGB(70,70,70) on ~RGB(90,90,90) background — contrast ratio ≈1.2–1.4:1 (WCAG AA requires 4.5:1 for body text). The subtitle "See why the math is true — not just that it is." is effectively illegible; the "daimon" H1 (≈2.7:1) is also below the 3:1 large-text minimum. All other three themes are fine here (verified: text ~RGB(200-238) on ~RGB(40-47) background, ratio >7:1) because `--stroke`/`--text` stay light-on-dark for those themes. This only reproduces on the homepage (Math53/Math3D listing pages have no hero canvas). | `theme-matrix/06-theme-light-index.jpg` (compare to `02-theme-3b1b-dark-index.jpg`, `04-theme-midnight-index.jpg`, `08-theme-high-contrast-index.jpg`, which are all clean) |

That is the only defect found. Everything else below is verified clean.

## Verified CLEAN

**Part 1 — standard route audit** (console errors, horizontal overflow, clipped controls, equation-reveal glitches — automated + visual):
- `/` — desktop & mobile: 0 issues, 0 console errors. Fresh-profile state shows "0/9 complete" cards correctly (no stale progress); nav wraps cleanly to a second row on mobile; course cards, "Why-first / Touch everything / Make it yours" footer band all render correctly at both viewports.
- `/math53` — desktop & mobile: 0 issues, 0 console errors. Lesson list (numbered 01-05+, "not started" badges, inline KaTeX in titles like `e^{rt}`) renders correctly, stacks cleanly on mobile.
- `/math3d` — desktop & mobile: 0 issues, 0 console errors. Same lesson-list template, clean on both viewports.
- `/settings` — desktop & mobile: 0 issues, 0 console errors. All control groups (Theme, Accent, Speed, Reduced motion, Font scale, Detail, Angles) fully visible and unclipped at both viewports, including after the audit script's automated button-mashing (which happened to leave the profile on Contrast theme / Green accent / 1.10x font scale — confirms the controls actually work and persist). "Reset all progress" button and "Live preview" panel remain fully visible and correctly laid out on mobile (controls wrap sensibly; no overlap).
- `/demo` — mobile: 0 issues, 0 console errors; canvas scales to viewport width without overflow; Pause/Play button, "Reveal" pause-and-ponder interaction, and WHY callout all render correctly.
- `/demo` — desktop: reported one `equation-incomplete` (8 chunks) at the very first scroll step. **Investigated and confirmed to be an audit-tooling false positive, not an app bug**: `demo.html` has no `data-section-id`/`data-section-scene-id` markers (unlike lesson pages), so `audit-page.mjs` falls back to raw 900px scroll-increment stepping instead of snapping to real content sections. At `scrollY=0` this fallback step happens to catch the `e^{iθ}=cosθ+isinθ` equation block peeking only ~16% into the bottom of the viewport (top≈892px of 900px), below the `WriteOnEquation` component's 35% `IntersectionObserver` reveal threshold — so it is correctly still hidden (opacity 0), exactly as the write-on-reveal design intends. Confirmed clean once actually scrolled to (see `demo-desktop/03-viewport-1.jpg`: full equation, fully opaque, "WHY" box and "Pause and ponder" all correct).

**Part 2 — theme matrix** (`localStorage['why-axis-settings']` set before load via `Page.addScriptToEvaluateOnNewDocument`, navigated to `/math53/gradient.html` then `/index.html` for each theme):
- `3b1b-dark`, `midnight`, `high-contrast`: page chrome fully readable in all cases; 0 console errors on any navigation.
- `light`: page chrome (nav, cards, course-list panels) is readable and correctly light-on-cream — only the homepage hero (see P0 above) is broken.
- Scene canvas (`--bg-scene`) measured as `#333333` in **all four** themes via `getComputedStyle` — confirmed intentional and working: the math scene canvas on `/math53/gradient.html` stays dark with fully legible labels/contours in every theme, including `light` and `high-contrast` (verified visually: axis labels, contour lines, gradient/direction arrows all crisp against the dark canvas in every screenshot).
- `detailLevel: 'rigor'` on `/math53/jacobian.html`: confirmed the actual derivation block renders (`RigorBlock` border-accented div, count=1) rather than the "Full derivation available — switch to Rigor in settings" chip (chip count=0). Working as designed.
- `reducedMotion: 'on'` on `/demo.html`: confirmed equations are instantly and fully visible with zero half-revealed KaTeX chunks, checked across the entire scrollable page (both scroll steps, 0 incomplete spans each), matching the `WriteOnEquation` component's `displayProgress = visible ? (reduced ? 1 : progress) : 0` logic.
- Progress-tracking UI ("N/M sections seen" badge on lesson pages, "0/9 complete" course progress bars, "Continue where you left off" card on the homepage after visiting a lesson): all observed values were internally consistent with actual navigation (e.g. visiting `/math53/gradient.html` then loading `/index.html` correctly surfaced "Continue where you left off → Why steepest ascent" in every theme). No stale or nonsensical counts observed.

No console errors and no horizontal-overflow/clipped-control issues were found in any of the 10 Part-1 runs or the 10 Part-2 navigations.
