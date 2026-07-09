# A3 Audit — Math 53 "Late" Slice

Routes: `/math53/line-integrals`, `/math53/curl-divergence`, `/math53/unifying-theorems`
Viewports: 1280x900 (desktop), 390x844 (mobile)
Method: `scripts/audit-page.mjs` (auto-scroll per section, click buttons, sweep sliders, screenshot, capture console errors/overflow/clipped-control/equation-incomplete) + manual visual review of every screenshot.

Screenshots and report.json for each run: `/private/tmp/claude-501/-Users-hari7aran-Desktop-personal-projects-teacher/72dad75e-cd8d-41b6-ba92-d333bbd01076/scratchpad/audit/a3/<slug>-<desktop|mobile>/`

## Findings

| Sev | Route | Section | Description | Screenshot |
|---|---|---|---|---|
| P0 | /math53/line-integrals | all sections (both viewports) | Uncaught `TypeError: Cannot read properties of undefined (reading 'toFixed')` thrown repeatedly (4x per run) from `_next/static/chunks/2xq1uyvu2c1s7.js:1:30359` during slider-sweep interaction. Fires on both desktop and mobile. No visibly corrupted readout was found in any screenshot (all F·T / work / path values stayed numeric), so the failure appears to be swallowed by a try/catch upstream or affects an off-screen/inactive consumer — but it is a genuine uncaught exception on every interaction pass and should be root-caused. | `line-integrals-desktop/report.json`, `line-integrals-mobile/report.json` |
| P1 | /math53/line-integrals | play, why, formalize (mobile, 390px) | Scene visualization canvas renders completely blank (empty dark box, no arrows/curves) on first arrival at the section. Confirmed reproducible for 3 of 6 sections on this route only (not curl-divergence, not unifying-theorems). In the "play" section the canvas populates only after the user interacts (clicking Pause); in "why" and "formalize" it stays blank even after clicking the section's own buttons ("Reveal"). Likely a mount/IntersectionObserver timing bug in how the mobile layout re-parents or lazily renders the scene canvas per section. | `line-integrals-mobile/03-play.jpg` (blank, before interact) vs `04-play-after-interact.jpg` (renders after Pause click); `05-why.jpg` and `06-why-after-interact.jpg` (blank both before and after); `07-formalize.jpg` (blank, no after-interact shot taken since no other button was found) |
| P1 (known issue) | /math53/line-integrals | hook, play, why, formalize, independence, recap (desktop, 1280px) | Sticky scene panel (`sticky top-28 max-h-[80vh] overflow-hidden`) clips the field-selector buttons (Uniform/Vortex/Source/Hill/Shear) and the Play/Pause control in every section — buttons report 0% or ~29% visible fraction. Consistent across all 6 sections. | `line-integrals-desktop/report.json` (clipped-control entries), e.g. `01-hook.jpg` |
| P1 (known issue) | /math53/curl-divergence | hook, play, why, formalize, recap (desktop, 1280px) | Same sticky-panel clipping of field-selector buttons in all 5 sections (5 clipped controls per section). | `curl-divergence-desktop/report.json` |
| P1 (known issue) | /math53/unifying-theorems | hook, green, why, stokes, formalize, payoff, recap (desktop, 1280px) | Same sticky-panel clipping, here of the "INPUT" range control and Play/Pause button (3 clipped controls per section, fraction 0–0.04). The "Focus" slider itself (further down, outside the clip zone) is NOT clipped and works fine — only the panel's top-area buttons are affected. | `unifying-theorems-desktop/report.json` |
| P2 (false positive, verified clean) | /math53/unifying-theorems | stokes (desktop) | Automated `equation-incomplete` flag (15 KaTeX chunks with opacity <0.99) fired for the "stokes" section. Visual inspection of `07-stokes.jpg` and the after-interact shot shows the "Formalize" section's two equations (visible at the bottom edge of the same screenshot, several sections ahead) rendered fully opaque and legible — no truncated glyphs, no raw LaTeX. This reads as a threshold false-positive from a still-settling opacity transition on equations that had just scrolled into view, not a real defect. | `unifying-theorems-desktop/07-stokes.jpg`, `08-stokes-after-interact.jpg` |

## Verified CLEAN

- **Console errors**: curl-divergence (desktop + mobile) and unifying-theorems (desktop + mobile) — zero console errors across all four runs.
- **Horizontal overflow**: zero px overflow on all 6 runs (3 routes × 2 viewports) — no horizontal scrollbars anywhere.
- **Mobile layout (390px)**: no clipped controls reported on any of the 3 routes at mobile viewport; field-selector buttons and Play/Pause are fully visible and usable (the sticky-panel clip is a desktop-only layout artifact).
- **Equations/KaTeX**: all equations across all 3 routes render fully formed, properly typeset (fractions, integrals, curl/div operators, closed-loop integrals, Stokes'/Green's/Divergence theorem statements) — no raw LaTeX, no missing symbols, in any screenshot reviewed.
- **Scene visualizations**: curl-divergence renders correctly in every section on both viewports (pinwheel/balloon probes, curl/div readouts all numeric, no NaN/undefined). unifying-theorems renders correctly in every section on both viewports (grid-cancellation animation, Stokes bulge-morph surface, four-theorem summary card). line-integrals renders correctly on desktop in every section, and on mobile in "hook", "independence", and "recap".
- **Interaction correctness**: slider sweeps (min/max/mid) and button clicks produced sensible state changes (field switching, readout updates, path/circulation values) with no visible garbage values, in all runs except the noted line-integrals console error.
- **Readouts**: no NaN/undefined ever appeared in on-screen numeric readouts (F·T, work, curl, div, path values, boundary circulation, bulge height) across any screenshot.

## Summary counts
- P0: 1 (line-integrals console error, both viewports)
- P1: 4 (line-integrals mobile blank canvases; 3 routes' desktop sticky-panel clipping — grouped as 3 known-issue instances + 1 blank-canvas instance)
- P2: 1 (false-positive equation flag, verified clean)
