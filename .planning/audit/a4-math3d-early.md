# A4 Audit — /math3d/slope-fields, /math3d/integrating-factor, /math3d/phase-line

Method: `scripts/audit-page.mjs` run per route at 1280x900 and 390x844 (port 9351), then
every screenshot reviewed visually. Screenshot root:
`/private/tmp/claude-501/-Users-hari7aran-Desktop-personal-projects-teacher/72dad75e-cd8d-41b6-ba92-d333bbd01076/scratchpad/audit/a4/`
(dirs: `slope-fields-desktop`, `slope-fields-mobile`, `integrating-factor-desktop`,
`integrating-factor-mobile`, `phase-line-desktop`, `phase-line-mobile`).

No app code was modified.

## Findings

| Severity | Route | Section(s) | Description | Screenshot(s) |
|---|---|---|---|---|
| P1 | /math3d/slope-fields | hook, field, why, euler, formalize, breaks, recap (i.e. every section — one shared scene) | Readout box in the scene panel renders two text layers stacked at the same position: the equation label (e.g. `y' = x-y`, `y' = y`, `y' = √y`) collides with a caption/hint string behind it (`slope rule`, `Click to drop an initial condition`, `3 solution curves`/`curves share the field...`, `Euler polygon vs true curve`, `...the initial point, different futures?`). Readable but visibly garbled text overlap on **both** desktop and mobile, present from the very first screenshot through the recap. This is the single worst finding in this slice — it's on screen essentially 100% of the time on this route. | `slope-fields-desktop/01-hook.jpg`, `03-field.jpg`, `04-field-after-interact.jpg`, `05-why.jpg`, `07-euler.jpg`, `09-formalize.jpg`, `11-breaks.jpg`, `13-recap.jpg`; `slope-fields-mobile/01-hook.jpg`, `07-euler.jpg`, `11-breaks.jpg` |
| P1 | /math3d/integrating-factor | why, formalize, recap (the "reverse-engineer the product rule" morph scene) | In the equation stack `(μy)' = μy' + μ'y`, the `=` sign has no gap before the (cyan-colored) `μy'` term — renders as `(μy)' =μy'`, glyphs touching, easy to misread as `≠`. Present at both morph 0%/24%/76%/100% states, on **both** desktop and mobile. | `integrating-factor-desktop/05-why.jpg`, `06-why-after-interact.jpg`, `07-formalize.jpg`, `11-recap.jpg`, `12-recap-after-interact.jpg`; `integrating-factor-mobile/05-why.jpg`, `06-why-after-interact.jpg`, `11-recap.jpg` |
| P2 | /math3d/phase-line | hook, autonomous, why, dual, formalize, recap (every section — shared scene) | Faint low-opacity ghost text sits directly under the `f(y)=k y(1-y/M)` readout label (looks like a duplicate/leftover render of the same or a substituted-values string). Low contrast so it doesn't read as broken at a glance, but it's a real rendering artifact, consistent across every section, both viewports. | `phase-line-desktop/01-hook.jpg`, `03-autonomous.jpg`, `07-dual.jpg`, `11-recap.jpg`; `phase-line-mobile/01-hook.jpg`, `09-formalize.jpg`, `11-recap.jpg` |
| P2 (known issue, confirmed scope) | /math3d/slope-fields | breaks, recap (desktop only) | Sticky scene panel (`sticky top-28 max-h-[80vh] overflow-hidden`) clips the bottom equation-toggle buttons (`y'=√y`, `y'=y`, logistic-in-x, `y'=x-y`, `y'=sin(x)y`, `Clear ICs`, `INPUT`) down to ~20% visible or fully hidden. 84 clipped-control hits total on this route's desktop run. | `slope-fields-desktop/11-breaks.jpg`, `13-recap.jpg` (bottom edge) |
| P2 (known issue, confirmed scope) | /math3d/integrating-factor | why, formalize, tank, recap (desktop only) | Same sticky-panel clipping hides the bottom slider(s) (`INPUT` — c_in/r_in/r_out sliders, morph slider) at the panel's `max-h` boundary. 36 clipped-control hits on this route's desktop run. | `integrating-factor-desktop/05-why.jpg`, `09-tank.jpg` (bottom edge) |
| P2 (known issue, confirmed scope) | /math3d/phase-line | hook, autonomous, why, dual, formalize, recap (desktop only) | Same sticky-panel clipping hides the `k`/`M` sliders (`INPUT`) at the bottom of the panel. 12 clipped-control hits on this route's desktop run. | `phase-line-desktop/01-hook.jpg`, `03-autonomous.jpg` (bottom edge) |

## Verified CLEAN

- **Console errors / exceptions**: zero across all 6 runs (3 routes × 2 viewports) — `report.json` `consoleErrors: []` in every case.
- **Horizontal overflow**: zero — no route/viewport triggered the overflow detector.
- **Equation-incomplete (write-on never finishes / raw LaTeX)**: zero — the automated KaTeX-opacity check found no incomplete equations on any route/viewport, and manual screenshot review confirms every equation (slope-fields Euler/formalize, integrating-factor product-rule derivation, phase-line logistic formalize) renders as proper math, not raw LaTeX.
- **Mobile (390px) layout**: clean on all three routes — no horizontal overflow, no clipped controls (sliders render full-width, fully visible, e.g. `slope-fields-mobile/07-euler.jpg`, `integrating-factor-mobile/09-tank.jpg`, `phase-line-mobile/01-hook.jpg`). The sticky-panel clipping issue is desktop-only on this slice.
- **Interactivity**: buttons and sliders visibly update the scene on every route — confirmed via before/after screenshots (slope-fields hook point-drag changes slope readout and arrow direction; integrating-factor cup scene T_amb/k sliders reflow the T(t) curve, tank scene c_in/r_in/r_out sliders reflow both tank fill and solute curve, morph slider genuinely morphs the equation stack through 0%→100%; phase-line k/M sliders reshape the parabola, phase line dots, and solution curves in lockstep). No dead controls found.
- **No blank/black canvases, no NaN/undefined readouts** on any section reviewed.
- **Scene panel "why", "linear-shape", "tank", "autonomous", "dual" sections** on integrating-factor and phase-line (the cup, tank, and parabola/phase-line/solutions scenes) are clean of any text-overlap issue — the overlap bugs above are confined to the specific readout boxes named.

## Counts

- P0: 0
- P1: 2
- P2: 4 (1 new rendering artifact + 3 confirmed instances of the known sticky-panel clipping issue, one per route)
