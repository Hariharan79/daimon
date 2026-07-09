# Design Consistency Punch List

Scope: consistency only (spacing, tokens, typography, control reuse, HUD format, copy style).
Defects already being fixed separately (sticky-panel clipping, ghost captions) are excluded.
Every canonical choice below is the app's own **majority convention** — nothing invented.

---

## 1. Tokens (canonical scale — derived from majority usage)

| Token | Canonical value | Evidence |
|---|---|---|
| Page container | `mx-auto max-w-6xl px-5` | 5 of 6 top-level pages (AppShell, Home, CourseOverview, Settings, Demo) |
| Page vertical rhythm | `py-12` for main content sections | Home `main`, CourseOverview, Settings all use `py-12` |
| Card/panel padding (`bg-panel`) | `p-5` | 6 sites (PauseAndPonder, SettingsDrawer, Home ×2, CourseOverview, Settings box) vs. 5 outlier `p-4` sites |
| Scene control cluster wrapper | `grid gap-3 p-3` | 39 of 58 scene root wrappers — this one's already fully consistent, keep as-is |
| Border | `border border-[var(--border)]` (1px, `#444444`/GREY_D in default theme) | universal outside 2 scene files |
| Radius — rectangular controls/cards | `rounded-md` | 12 sites vs. 5 bare `rounded` outliers |
| Radius — pills/chips/toggle-track | `rounded-full` | badges, RigorBlock chip, Toggle switch (correct, no change) |
| Panel background — static/info card | `bg-[var(--bg-panel)]` | nav cards, drawer, settings box |
| Panel background — interactive control surface | `bg-[var(--bg-scene)]` | SegmentedControl track, Toggle track, scene canvas frame (correct, no change) |
| Heading — page h1 | `text-4xl md:text-6xl` | LessonShell (matches); Home hero (`text-6xl md:text-8xl`) is a documented brand-wordmark exception |
| Heading — section h2 | `text-3xl` | LessonShell section title, Settings "Live preview" |
| Heading — card-title h2 | `text-2xl` | CourseOverview lesson row, Home footer band, SettingsDrawer |
| Eyebrow label | `text-xs font-semibold uppercase tracking-wide` | WhyCallout is the only site with all four classes; everything else is missing one |
| Readout — math quantity | `x.xxx` (3dp) | 18/33 HUD lines in math53's `drawReadout` |
| Readout — angle in degrees | `x.x°` (1dp) | consistent everywhere it appears already |
| Slider live-value badge | `x.xx` (2dp) via `formatValue` | 31 of 46 `Slider` instances |
| Button label casing | Title Case (`Reveal`, `Replay`, `Clear ICs`) | majority of interactive buttons |

---

## 2. Violations

### Layout rhythm
| File:line | Current | Change to |
|---|---|---|
| `components/layout/LessonShell.tsx:113` | `max-w-7xl` | `max-w-6xl` (every other page, incl. the header directly above it, is 6xl — lesson body currently misaligns with the sticky header on wide viewports) |
| `components/layout/LessonShell.tsx:113` | `py-8` | `py-12` to match Home/CourseOverview/Settings |
| `app/demo/DemoExperience.tsx:70` | `py-10` | `py-12` |

### Spacing scale (panel padding)
| File:line | Current | Change to |
|---|---|---|
| `app/demo/DemoExperience.tsx:83` | `bg-[var(--bg-panel)] p-4` | `p-5` |
| `components/layout/LessonShell.tsx:183,188,194,199` | `bg-[var(--bg-panel)] p-4` (Previous/Course/Next/Finished cards) | `p-5` |

### Border radius
| File:line | Current | Change to |
|---|---|---|
| `components/ui/SegmentedControl.tsx:24` | `rounded` (bare — inside a **shared UI primitive**) | `rounded-md` |
| `components/scenes/math3d/slope-fields/SlopeFieldExplorer.tsx:80` | `rounded` ("Clear ICs" button) | `rounded-md` |
| `components/scenes/math3d/integrating-factor/ProductRuleReverse.tsx:64` | `rounded` (inline `p(x)y` highlight span) | `rounded-md` |
| `components/scenes/math3d/integrating-factor/ProductRuleReverse.tsx:79` | `rounded border` (no border-color class; color set via inline `style.borderColor`) | `rounded-md border border-[var(--border)]`, drop inline hex |
| `components/scenes/math3d/characteristic-equation/EquationToPolynomial.tsx:81` | `rounded border border-[#444444] bg-[rgba(43,43,43,0.78)]` | `rounded-md border border-[var(--border)] bg-[var(--bg-panel)]` |

### Hardcoded colors bypassing theme tokens
| File:line | Current | Change to |
|---|---|---|
| `components/home/HomeExperience.tsx:53` | `text-[#F5F5F5]` (hero `<h1>`) | `text-[var(--text)]` |
| `components/home/HomeExperience.tsx:54` | `text-[#DDDDDD]` (hero subtitle) | `text-[var(--stroke)]` |
| `components/scenes/math53/partial-derivatives/SurfaceSlicer.tsx:123` | `text-[#DDDDDD]` (WebGL fallback message) | `text-[var(--text-dim)]` |
| `components/scenes/math3d/integrating-factor/ProductRuleReverse.tsx:61,87` | `text-[#DDDDDD]` ×2, `text-white` ×1, `color="#58C4DD"`/`"#83C167"` on `MorphToken` | `text-[var(--text-dim)]` / `text-[var(--text)]`; import `BLUE`, `GREEN` from `@/lib/colors` instead of re-typing hex |
| `components/scenes/math3d/characteristic-equation/EquationToPolynomial.tsx:67,72-79` | `text-[#DDDDDD]`, `text-white`, `color="#58C4DD"`/`"#FFFF00"` on `Token` | same fix — import `BLUE`, `YELLOW` from `@/lib/colors` |
| `components/scenes/math3d/shared/canvas.ts:102,104,123,125` | `drawReadoutPanel`/`drawCaption` fill `"#2B2B2B"` and stroke `"rgba(221, 221, 221, 0.22)"` literally | read `getComputedStyle(document.documentElement).getPropertyValue('--bg-panel')` / `'--border'`, the same pattern `clear()` (line 32, same file) already uses — otherwise this HUD never re-themes with Light/Contrast/Midnight |

### Control style drift (scenes rolling their own instead of `ui/`)
| File:line | Current | Change to |
|---|---|---|
| `components/scenes/math3d/laplace/PipelineSolver.tsx:59` | raw `<button>` × 3, labels "step 1/2/3" (lowercase) | `SegmentedControl` with labels "Step 1", "Step 2", "Step 3" |
| `components/scenes/math3d/eigen-portraits/EigenExplorer.tsx:169` | raw `<button>` per preset, labels are lowercase object keys (`node`, `saddle`, `spiral`, `center`, `degenerate`) | `SegmentedControl` (or equivalent) with Title Case labels — matches `ParametricTracer`'s "Circle/Lissajous/Spiral/Cycloid" and `SurfaceSlicer`'s "Paraboloid/Saddle/Ripple" convention |
| `components/scenes/math3d/laplace/TwoWorlds.tsx:68` | raw `<button>` per preset (math-notation labels, acceptable content, but ad hoc classes) | route through `SegmentedControl` for className consistency |
| `components/scenes/math3d/resonance/ResonanceLab.tsx:159,162` | raw `<button>`, labels "add dot" / "sweep" (lowercase); one outline, one accent-filled with `font-semibold` (neither matches `PlayButton`'s `h-10 px-4 font-medium` recipe) | Capitalize to "Add dot" / "Sweep"; align classNames with the `PlayButton` recipe (`h-10 items-center rounded-md border ... px-4 font-medium`) |
| `components/scenes/math3d/slope-fields/SlopeFieldExplorer.tsx:78-84` | raw `<button>` "Clear ICs" next to a real `SegmentedControl` | align radius/padding with `PauseAndPonder`'s outline-button recipe (`rounded-md border border-[var(--border)] px-3 py-2 text-sm hover:border-[var(--accent)]`) |

### Typography — eyebrow label (4 competing recipes for one pattern)
| File:line | Current | Change to |
|---|---|---|
| `components/home/HomeExperience.tsx:66` | `text-sm font-semibold uppercase` ("Continue where you left off") | `text-xs font-semibold uppercase tracking-wide` |
| `components/home/HomeExperience.tsx:88` | `text-sm font-semibold uppercase` (institution) | `text-xs font-semibold uppercase tracking-wide` |
| `components/course/CourseOverview.tsx:22` | `text-sm font-semibold uppercase` (institution) | `text-xs font-semibold uppercase tracking-wide` |
| `components/layout/LessonShell.tsx:184,189,195,200` | `text-xs uppercase` (missing weight) | `text-xs font-semibold uppercase tracking-wide` |
| `components/layout/LessonShell.tsx:123` | `text-xs font-semibold uppercase` (marquee badge, missing tracking-wide) | add `tracking-wide` |

### Callout component drift
| File | Current | Change to |
|---|---|---|
| `components/ui/PauseAndPonder.tsx` vs `components/ui/WhyCallout.tsx` | Two visually unrelated "callout" languages sit back-to-back in the same lesson column: `WhyCallout` = `border-l-4 border-[var(--focus)] bg-[var(--why-bg)]` + eyebrow label; `PauseAndPonder` = full `border` box + `bg-[var(--bg-panel)]` + real `<h2 className="text-xl">` heading | Make `PauseAndPonder` share the left-accent-strip family (e.g. `border-l-4 border-[var(--accent)] bg-[var(--bg-panel)]`) and swap its `<h2>` for the same eyebrow-label treatment as `WhyCallout`, differentiated only by accent color — keeps the two intentionally-different interactions (static insight vs. click-to-reveal) but stops them reading as two different design systems |

### Copy casing (button/preset labels)
| File:line | Current | Change to |
|---|---|---|
| `components/scenes/math3d/resonance/ResonanceLab.tsx:160,163` | "add dot", "sweep" | "Add dot", "Sweep" |
| `components/scenes/math3d/eigen-portraits/EigenExplorer.tsx:31-35` | preset keys used verbatim as button text: "node","saddle","spiral","center","degenerate" | "Node","Saddle","Spiral","Center","Degenerate" |
| `components/scenes/math3d/laplace/PipelineSolver.tsx:60` | "step 1" / "step 2" / "step 3" | "Step 1" / "Step 2" / "Step 3" |

---

## 3. Em dashes (target: zero) and " - " (owner also rejects space-hyphen-space)

| File:line | Current | Rewrite |
|---|---|---|
| `components/home/HomeExperience.tsx:55` | "See why the math is true — not just that it is." | "See why the math is true, not just that it is." |
| `components/ui/RigorBlock.tsx:12` | "Full derivation available - switch to Rigor in settings" | "Full derivation available. Switch to Rigor in settings." |
| `components/layout/LessonShell.tsx:179` | "Got it - mark lesson complete" | "Got it: mark lesson complete" |

Full-codebase grep confirms these are the **only three** occurrences in `src/**/*.{ts,tsx}` (1 em dash, 2 space-hyphen-space). No en dashes, no other punctuation-substitute dashes found. Taglines in `content/courses.ts` and every `content/{math53,math3d}/*.tsx` lesson file were checked and are already dash-free, sentence-case, period-terminated — no changes needed there.

---

## 4. Scene HUD standard (the app currently runs three incompatible systems)

**Worst inconsistency in the app:** the two courses render every on-scene readout with completely different code paths, split almost exactly down the middle — 18 math53 scene files call `math53/shared/canvas.ts:drawReadout` (plain white mono text, no background, fixed position `(16,16)`, 20px line height), while 19 math3d scene files call `math3d/shared/canvas.ts:drawReadout` → `drawReadoutPanel` (boxed panel: `#2B2B2B` fill + `rgba(221,221,221,0.22)` 1px border, padded, default position `(12,12)`). These are two unrelated implementations that happen to share a function name. A third, DOM-based pattern also exists (`SurfaceSlicer.tsx` prints its readout as a plain `<div className="font-mono text-xs text-[var(--text-dim)]">` *below* the canvas rather than overlaid on it), and a fourth appears in `ProductRuleReverse.tsx`/`EquationToPolynomial.tsx`, which hand-roll a top-left caption `<div>` with no box at all instead of calling the already-available `drawCaption` helper.

**Recommended single spec** (boxed panel wins: 19 vs. 18 sites, better legibility over colorful contour/field backgrounds, and it already has a matching `drawCaption` sibling for a coherent HUD family):

- **Readout panel:** boxed, anchored top-left inset `16px` from both edges (round to match math53's existing offset). Background `var(--bg-panel)`, border `1px solid var(--border)` at reduced opacity (~0.3) if a hairline is wanted, `13px` mono font, white/`var(--text)` fill, `20px` line height, `12px` internal padding. Read panel/border colors from `getComputedStyle(document.documentElement)` (as `clear()` already does) so it re-themes correctly — do not hardcode hex.
- **Caption pill** (only when a scene needs a short status string, e.g. "3 solution curves"): centered pill, `top: 12px` or `bottom: 12px`, same background/border as the readout panel, `13px` mono, lowercase sentence-fragment copy with no trailing period (matches existing captions like "pinwheel parked" / "tangent kiss").
- **Number format inside readouts:** generic math quantities (dot products, magnitudes, areas, curl/div) → 3dp (`0.xxx`); angles → 1dp with `°`; explicit units like temperature or counts → 0-1dp as the quantity dictates, but pick one decimal count per quantity and use it everywhere that quantity appears (e.g. `ChordLimit.tsx`'s lone `toFixed(4)` should drop to `toFixed(3)` to match every other length/area readout).
- **DOM-overlay scenes** (react-three-fiber, or anything that can't paint to a 2D canvas context) should render the same visual panel as a `<div>` using the shared tokens (`bg-[var(--bg-panel)] border border-[var(--border)] font-mono text-xs`), positioned to match the canvas convention, instead of inventing new styling per scene.
- **Every scene's mini status caption** should call the shared `drawCaption`/DOM-panel helper rather than a bespoke absolutely-positioned `<div>` — currently only 3 of ~19 math3d files use it even though it's already built and available to all.
