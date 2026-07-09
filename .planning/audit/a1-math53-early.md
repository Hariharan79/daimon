# Audit A1 — Math 53 early lessons

Routes: `/math53/parametric-curves`, `/math53/dot-cross`, `/math53/partial-derivatives`
Method: `scripts/audit-page.mjs` at 1280x900 and 390x844, plus manual visual review of every screenshot.
Screenshots: `/private/tmp/claude-501/-Users-hari7aran-Desktop-personal-projects-teacher/72dad75e-cd8d-41b6-ba92-d333bbd01076/scratchpad/audit/a1/<slug>-<viewport>/`

## Findings

| Severity | Route | Section(s) | Description | Screenshot |
|---|---|---|---|---|
| P1 | /math53/parametric-curves | all 7 sections (hook, play, why, polar, formalize, sanity, recap) — desktop 1280x900 only | KNOWN ISSUE: sticky scene panel (`sticky top-28 max-h-[80vh] overflow-hidden`) clips the preset selector row (Circle/Lissajous/Spiral/Cycloid) and the Play/Pause button + `t` slider input at the bottom of the panel, in every section. | `parametric-curves-desktop/01-hook.jpg` |
| P1 | /math53/partial-derivatives | all 6 sections (hook, play, why, flat, formalize, recap) — desktop 1280x900 only | Same known sticky-panel clipping: preset selector (Paraboloid/Saddle/Ripple) and slider inputs (`x=a`, `y=b`, or Zoom, depending on section) cut off by the panel's `max-h-[80vh] overflow-hidden`. | `partial-derivatives-desktop/03-play.jpg` |
| P2 | /math53/dot-cross | section 04 "Now multiply into area" — mobile 390x844 (also present, less severe, at desktop) | A vertical slider track/handle (likely a height/z-adjust control for the cross-product parallelogram scene) visually overlaps the cyan vector arrowhead in the diagram. Not blocking, but reads as a minor layout collision at narrow width. | `dot-cross-mobile/05-play-cross.jpg`, `dot-cross-mobile/07-recap.jpg` |
| Info (not scored) | /math53/partial-derivatives | all sections, both viewports | The 3D surface (`SurfaceSlicer.tsx`, `@react-three/fiber`/three.js) renders its `WebGLFallback` ("Surface preview requires WebGL. Use the sliders below...") instead of the paraboloid/saddle/ripple mesh in every screenshot from this run. **Root-caused, not an app bug**: I manually spun up headless Chrome with the exact flags `audit-page.mjs` uses (`--headless=new --disable-gpu ...`) and confirmed `canvas.getContext('webgl2'/'webgl')` returns `null` under `--disable-gpu`, but returns a working `WebGL 2.0` context with that flag removed. Real users' browsers (GPU-backed) will almost certainly see the actual 3D scene. Recommend re-running this audit script without `--disable-gpu` (or with `--use-gl=angle`/swiftshader) to get a true screenshot of this lesson's WebGL scenes — this will affect any other lesson audited with the same shared script that uses a 3D canvas. | `partial-derivatives-desktop/01-hook.jpg` |

No console errors, no horizontal overflow, and no NaN/undefined/raw-LaTeX/unrendered-symbol issues were found on any of the 6 runs (report.json `consoleErrors: []` and `overflow: 0` on every section, all three routes, both viewports).

## Verified CLEAN

- **`/math53/dot-cross`** — both viewports: 0 reported issues, 0 console errors. Theta/cosθ/sinθ and vector notation (a·b, |a×b|) render correctly (no literal "theta" text). Dot-product alignment scene and cross-product parallelogram scene both update correctly on interaction (values change, no NaN). Mobile layout stacks cleanly with no clipping (the sticky-panel issue doesn't reproduce here — panel height fits within 80vh for this route's shorter control set).
- **`/math53/parametric-curves`** — mobile viewport (390x844): 0 reported issues. Preset buttons, Play/Pause, and slider all fully visible and usable at mobile width (stacked layout avoids the desktop clipping bug). Desktop equations (`dA = r dr dθ`, arc-length integral) render correctly; polygon-vs-true-circumference sanity check works with plausible non-NaN values; preset switching (circle → cycloid) visibly changes the curve and readouts.
- **`/math53/partial-derivatives`** — mobile viewport: 0 reported issues, no clipping (stacked layout). The "flat" 2D contour-zoom scene (not WebGL — separate canvas) renders and interacts correctly on both viewports, including on desktop where the WebGL surface itself shows the fallback. Equations (`f_x(a,b) = lim...`, linearization `L(x,y) = f(a,b) + f_x(a,b)(x-a) + ...`) render correctly on both viewports.
