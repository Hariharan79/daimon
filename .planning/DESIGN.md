# Teacher — Math Visualizer/Learning Platform

**Goal:** A beautiful, highly personalizable web platform that teaches UC Berkeley Math 53 (multivariable calculus) and UC Irvine Math 3D (differential equations) the 3Blue1Brown way: every lesson answers *why* the equation/method is the way it is, with interactive animated visualizations — not just *what* it is.

**Status:** Architecture drafted 2026-07-07. Content plan + exact style constants filled from `.planning/research/*.md`.

**NOTE:** Canonical working copy is `/Users/hari7aran/Developer/teacher` (moved from `~/Desktop/personal_projects/teacher` because macOS Desktop privacy protection broke getcwd for spawned tooling mid-session).

---

## 1. Product principles

1. **Why-first.** Every lesson leads with the conceptual insight (the "aha"), then derives the formula from it. Formulas are never dropped in unexplained.
2. **Touch everything.** Every visualization has at least one thing the learner can drag, slide, or toggle. Watching is allowed; playing is encouraged.
3. **3b1b aesthetic, faithfully.** Dark charcoal background, the manim palette, smooth() easing, LaTeX equations that write themselves on.
4. **Personalizable.** Animation speed, theme, font scale, reduced motion, detail level (intuition ↔ rigor), and progress are all user-controlled and persisted.
5. **No backend.** Fully static Next.js app. Everything persists to localStorage. Deployable anywhere.

## 2. Tech stack

- Next.js 15 (App Router, static output), TypeScript, Tailwind v4
- **2D scenes:** custom HTML5 canvas engine (`src/lib/engine/`) — requestAnimationFrame + manim-style easing. SVG only for small inline diagrams.
- **3D scenes:** three.js via @react-three/fiber + drei (surfaces, 3D vector fields, gradient walks)
- **Equations:** KaTeX (client component wrapper; write-on effect for display equations)
- **State:** zustand with `persist` middleware (settings + progress stores)

## 3. Directory plan

```
src/
  lib/
    colors.ts        # manim palette constants + semantic aliases (see §6)
    easing.ts        # smooth(), rushInto(), rushFrom(), thereAndBack(), linear
    engine/          # 2D canvas scene engine
      scene.ts       # Scene: RAF loop, time, playback rate from settings, pause/resume, reduced-motion
      space.ts       # CoordinateSpace: math coords <-> pixel coords, pan/zoom
      draw.ts        # primitives: axes, grid, curve, vector/arrow, dot, field, area fill, angle arc, text label
      animate.ts     # tween/sequence helpers driven by easing
    math/            # pure math: vec2/vec3 ops, numeric grad, RK4 ODE solver, meshgrid, complex numbers
  state/
    settings.ts      # theme, animationSpeed (0.25–2x), reducedMotion, fontScale, detailLevel, persisted
    progress.ts      # per-lesson completion + last-visited section, persisted
  components/
    ui/              # Katex, WriteOnEquation, Slider, Toggle, SegmentedControl, Katex, LessonShell, SectionNav
    layout/          # AppShell (header/nav/settings drawer), LessonShell (scrollytelling), SectionNav, ProgressBadge
    scenes/          # one client component per visualization, named by concept
      math53/
      math3d/
  content/
    courses.ts       # course + lesson registry (id, title, order, description, sections)
    math53/*.tsx     # lesson content: narrative sections interleaved with scene components
    math3d/*.tsx
  app/
    page.tsx                     # home: course cards, resume-where-you-left-off
    settings/page.tsx            # full personalization page (also available as drawer)
    [course]/page.tsx            # course overview: unit list w/ progress
    [course]/[lesson]/page.tsx   # lesson page (LessonShell)
```

## 4. Lesson experience (the core UX)

- **Scrollytelling layout:** narrative text sections on the left (or top on mobile); a sticky interactive scene canvas on the right that transitions as you scroll between sections. Each section can also mount its own inline scene.
- **Scene contract:** every scene component gets `{ speed, reducedMotion, colors }` from the settings store and exposes its own parameter controls (sliders/drag handles) rendered beneath the canvas.
- **WhyCallout:** a visually distinct block ("Why is this true?") — the signature element of the platform.
- **PauseAndPonder:** 3b1b-style question block that hides its answer until clicked.
- **Detail level:** `intuition` shows narrative + visuals only; `rigor` additionally reveals derivation blocks. Toggleable globally and per-lesson.
- **Progress:** scroll-through marks sections seen; explicit "Got it" button marks lesson complete.

## 5. Personalization (must-haves)

| Setting | Values | Effect |
|---|---|---|
| Theme | 3b1b dark (default), midnight, light, high-contrast | swaps CSS custom-property palette |
| Accent color | blue / teal / yellow / green | primary object color in scenes |
| Animation speed | 0.25x – 2x | multiplies all tween durations |
| Reduced motion | on/off (respects prefers-reduced-motion) | scenes render final states, no autoplay |
| Font scale | 0.9–1.3 | rem scaling |
| Detail level | intuition / rigor | shows/hides derivations |
| Angle units | rad / deg | labels in scenes |

All in a settings drawer reachable from every page + a full /settings page. Zustand persist → localStorage.

## 6. Visual system (locked — full detail in `.planning/research/3b1b-style.md`)

**Colors (from 3b1b/manim master, authoritative):**
- Scene background `#333333` (manim default — dark charcoal, NOT pure black). Page chrome slightly darker: `#232323`; panels `#2b2b2b`.
- Palette (C = default): BLUE `#58C4DD`, TEAL `#5CD0B3`, GREEN `#83C167`, YELLOW `#FFFF00`, GOLD `#F0AC5F`, RED `#FC6255`, MAROON `#C55F73`, PURPLE `#9A72AC`, PINK `#D147BD`, ORANGE `#FF862F`, WHITE, GREY_A `#DDDDDD` … GREY_E `#222222`. Full A–E variants per family in research file §1 — port ALL into `src/lib/colors.ts`.
- `COLORMAP_3B1B = [BLUE_E #1C758A, GREEN #83C167, YELLOW #FFFF00, RED #FC6255]` for heatmaps/field magnitude.
- Semantics: **blue = the subject**, **yellow = transient "look here" emphasis only** (Indicate default), green = secondary/positive, red = negative/warning, grey/white = scaffolding + text. Purple/teal/pink for 3rd/4th simultaneous quantities.

**Easing (port verbatim into `src/lib/easing.ts`):**
- `smooth(t) = t³(10s² + 5st + t²), s = 1−t` (≡ 6t⁵−15t⁴+10t³, zero 1st+2nd derivatives at both ends) — DEFAULT for every tween.
- Also: `linear`, `rushInto`, `rushFrom`, `slowInto`, `doubleSmooth`, `thereAndBack`, `thereAndBackWithPause`, `wiggle`, `overshoot`, `exponentialDecay` (formulas in research §3).
- Defaults: run_time 1.0s (2.0s for write/complex transforms), lagRatio for staggering children (Write uses `min(4/(n+1), 0.2)`). Indicate = scale 1.2 + YELLOW + thereAndBack. Camera/scenes NEVER hard-cut — everything eases.

**Typography:** KaTeX for all math (Computer Modern look, bundled fonts + katex CSS). Headings: STIX Two Text (TeX-flavored serif, Google Fonts). Body/UI: clean sans (Inter or Source Sans 3). Mono for numeric readouts.

**Equation write-on (v1):** render KaTeX once at mount; reveal per-token with staggered opacity/clip + smooth() easing (lag-ratio stagger reads left→right). Never re-typeset per frame; animate only transform/opacity. (True stroke-trace via MathJax SVG is a possible later upgrade — research §6.)

**Scene engine conventions:** frame height 8 "math units" mapped to canvas height (manim convention); default stroke width scales from it; static layers (axes/grids) pre-rendered to offscreen canvas; scenes respect `speed` multiplier and `reducedMotion` (skip to final state) from settings.

## 7. Content plan

### Math 53 (multivariable calculus) — from `.planning/research/math53.md`

9 lessons (⭐ = marquee). Full WHY + scene detail lives in the research file (§3, topic numbers cited).

| # | Lesson (slug) | Core WHY | Primary interactive scene | Research topics |
|---|---|---|---|---|
| 1 | Curves that move (`parametric-curves`) | Parametrization decouples shape from traversal; polar cell area is `r dr dθ` because a wedge's arc edge is `r dθ` | Dot traces editable parametric curve w/ t-slider + live velocity arrow; polar wedge with labeled `dr`, `r dθ` edges, drag r outward | 1, 2, 4 |
| 2 | The geometry of multiplication (`dot-cross`) | Dot product = projection (cosθ); cross product = parallelogram area given a direction | Two draggable vectors: live projection shadow + cosθ dial; shaded parallelogram whose area = \|a×b\|, arrow pops perpendicular (3D) | 7, 8 |
| 3 | Slicing surfaces (`partial-derivatives`) | ∂f/∂x is the slope of a 1D slice; differentiability = "flat when zoomed" | 3D surface with two draggable slicing planes showing cross-section curves + slopes; zoom slider merging surface with tangent plane | 15, 16, 17 |
| 4 | ⭐ Why steepest ascent (`gradient`) | D_u f = \|∇f\|cosθ → maximized at θ=0; ⊥ to level curves falls out free | Contour map + draggable point + rotating direction arrow; live dial traces cosine of D_u f as arrow spins, peaking at ∇f | 19 |
| 5 | ⭐ The kissing curves (`lagrange`) | Optimum on a constraint = level curve tangent to constraint curve, i.e. ∇f ∥ ∇g | Point slides along g=c over contour plot of f; level curve through point visibly crosses-then-kisses at optimum; ∇f, ∇g arrows align | 21 |
| 6 | ⭐ Why the stretch factor (`jacobian`) | Tiny uv-square maps to a parallelogram spanned by ∂T/∂u, ∂T/∂v; \|J\| is its area — cross-product-as-area again | Linked dual grids (uniform uv ↔ warped xy); hover any cell to highlight square + image parallelogram with live area = \|J\| | 22, 23, 24, 25 |
| 7 | Work along a path (`line-integrals`) | Line integral = running dot product (only the along-path component counts); conservative fields ⇒ only endpoints matter (FTC lifted) | Quiver field + droppable leaf particle; animated dot on user path decomposing F into along/perpendicular with accumulating work graph; path-independence demo vs vortex field | 26, 27, 28 |
| 8 | Spin and stretch (`curl-divergence`) | Curl = would a paddlewheel spin; divergence = does a tiny box inflate | Draggable pinwheel probe (spins at curl rate) + draggable balloon probe (inflates/shrinks with div), numeric readouts match formulas | 30 |
| 9 | ⭐ The boundary tells all (`unifying-theorems`) | Green's/Stokes'/Divergence = one meta-theorem: interior contributions cancel pairwise on shared edges/faces; only boundary survives (FTC in every dimension) | Tiled region w/ circulating cell arrows, animated pairwise cancellation, resolution slider; Stokes: morphable disk↔dome w/ constant flux readout; capstone 4-panel FTC→Green→Stokes→Divergence | 29, 33, 34 |

### Math 3D (differential equations) — from `.planning/research/math3d.md`

9 lessons (⭐ = marquee). **Design spine: the complex plane** — root/eigenvalue location determines behavior, reused across lessons 4–8 as one continuously draggable family (never "three memorized cases"). Full detail in research file §2 (Lebl section numbers cited).

| # | Lesson (slug) | Core WHY | Primary interactive scene | Research topics |
|---|---|---|---|---|
| 1 | The local rule (`slope-fields`) | A DE is a local rule ("slope must equal this here"); solving = finding the global curve consistent with it; uniqueness = curves never cross | Interactive slope field w/ editable f(x,y) presets; click to drop ICs, curves trace by following arrows; Euler step-size slider (jagged→smooth); √y counterexample where uniqueness breaks | 1.1, 1.2, 1.7, 1.8 |
| 2 | Reverse-engineering the product rule (`integrating-factor`) | Separable = the DE secretly decouples; integrating factor μ is *chosen* so the left side collapses into (μy)′ — work backward from what you want | Separable cooling-cup sim (k, T_ambient sliders); symbolic morph: (μy)′ expansion sliding into alignment with μy′+μpy, snapping when μ′=μp; mixing-tank sim | 1.3, 1.4 |
| 3 | The phase line (`phase-line`) | Autonomous ⇒ entire qualitative story readable from a 1D diagram without solving; stable/unstable equilibria; seed of phase portraits | Logistic f(y) w/ k, M sliders: phase line w/ equilibrium dots + flow arrows, paired live P-vs-t panel with multiple ICs | 1.6 |
| 4 | ⭐ Why e^rt (`characteristic-equation`) | e^rt is the only function whose derivatives are proportional to itself ⇒ DE becomes polynomial; repeated root needs the minimal nudge t·e^rt; complex roots: e^iβt is rotation, rotation projected = oscillation (Euler's formula) | Equation→polynomial morph (y″→r², y′→r, y→1); draggable root point α+βi on complex plane with live-updating y(t) panel — drag left = decay, right = blowup, up/down = frequency, onto real axis = un-rotated pure exponential | 2.1–2.4 |
| 5 | ⭐ The spring knows algebra (`springs`) | The discriminant's real-vs-complex cases ARE "oozes back vs. overshoots and rings" — algebra made physical | Animated mass-spring-damper (rendered coil + mass) w/ m, k, c sliders; synced x(t) curve + complex-plane root inset; drag through under/critical/overdamped as one continuous family | 2.5, 2.6 |
| 6 | ⭐ Pushing in rhythm (`resonance`) | At ω=ω₀ the guess collides with a homogeneous solution ⇒ t·cos(ωt) (repeated-root logic!) ⇒ linear unbounded growth: constructive interference with yourself, forever | Driven spring w/ ω slider vs fixed ω₀ + damping c; learner sweeps ω to build the amplitude-vs-ω resonance curve live; c=0 at ω=ω₀ swings catastrophically off-screen | 2.7 |
| 7 | ⭐⭐ Straight lines hidden in the swirl (`eigen-portraits`) — FLAGSHIP | Eigenvectors are directions A doesn't rotate ⇒ the only straight-line solutions; every trajectory is a blend; complex eigenvalues = no real invariant direction = must spiral; node/saddle/spiral/center = one family parametrized by eigenvalue location | Linked triple view: draggable 2×2 matrix ⇄ eigenvalues on complex plane ⇄ live phase portrait w/ eigenvector skeleton lines + droppable trajectories + classification badge; preset gallery (node/saddle/spiral/center/degenerate) that morphs continuously | 3.1, 3.4, 3.5 |
| 8 | ⭐ The two worlds (`laplace`) | Laplace = change of representation where calculus becomes algebra (like logs turn × into +); derivatives → multiplication by s with ICs baked in; delta kick + convolution = superposition across time | Two-world diagram (t-domain graph ⇄ s-domain expression) building a transform dictionary; 3-panel IVP pipeline (transform→solve algebra→invert); shrinking-pulse→delta demo; convolution as sum-of-shifted-impulse-responses | 4.1–4.5 |
| 9 | The coefficient factory (`series-solutions`) | When e^rt fails (non-constant coefficients), the most general ansatz Σaₙxⁿ lets the DE dictate coefficients via a recurrence — build the answer term by term | Recurrence conveyor: set a₀, a₁; watch coefficients generate one at a time while the partial-sum curve converges to the true solution; radius-of-convergence breakdown demo | 5.1, 5.2 |

## 8. Build phases (codex implements; Claude reviews each phase)

- **A. Core:** colors, easing, engine, math lib, settings store, ui primitives, AppShell. Verify: unit-testable math/easing + a demo scene renders.
- **B. Framework:** LessonShell scrollytelling, course registry, home/course/lesson routes, progress store, settings UI. Verify: navigable app with placeholder lesson.
- **C. Math 53 lessons** (scenes + narrative).
- **D. Math 3D lessons** (scenes + narrative).
- **E. Polish/QA:** build green, lint clean, browser screenshots of every lesson, responsive + reduced-motion checks.

Each phase = one codex run + `pnpm build` + Claude review + git commit checkpoint.
