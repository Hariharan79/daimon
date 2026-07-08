TASK: Phase A of the "The Why Axis" math-learning platform — core visual system, animation engine, and UI primitives. This repo is a fresh Next.js 15 App Router + TypeScript + Tailwind v4 scaffold (pnpm; deps installed: katex, three, @react-three/fiber, @react-three/drei, zustand).

First read `.planning/DESIGN.md` (the spec, esp. §2, §3, §5, §6, §8) and `.planning/research/3b1b-style.md` (exact color hexes §1, easing formulas §3, write-on technique §6). Implement EXACTLY the 3b1b/manim constants from the research file — do not invent colors or easing curves.

DELIVERABLES (all under src/ unless noted):

1. `src/lib/colors.ts` — every manim color constant from research §1 (BLUE_A..E, TEAL_A..E, GREEN_A..E, YELLOW_A..E, GOLD_A..E, RED_A..E, MAROON_A..E, PURPLE_A..E, GREY_A..E, WHITE, BLACK, PINK, LIGHT_PINK, ORANGE, GREY_BROWN, plus median aliases BLUE=BLUE_C etc.), `COLORMAP_3B1B`, and a `colormap(t: number): string` sampling that 4-stop gradient (per-channel RGB lerp). Also THEMES: '3b1b-dark' (scene bg #333333, page #232323, panel #2b2b2b), 'midnight' (near-black variant), 'light', 'high-contrast' — each defining CSS custom properties (--bg-page, --bg-scene, --bg-panel, --text, --text-dim, --accent, --stroke-dim, etc.) and an `applyTheme(theme, accent)` helper that sets them on document.documentElement. Accent choices: 'blue' | 'teal' | 'yellow' | 'green' mapping to the palette.

2. `src/lib/easing.ts` — port verbatim from research §3: smooth (t³(10s²+5st+t²)), linear, rushInto, rushFrom, slowInto, doubleSmooth, thereAndBack, thereAndBackWithPause, wiggle, overshoot, exponentialDecay. Export `type RateFunc = (t: number) => number`.

3. `src/lib/math/` — pure, unit-tested: `vec.ts` (2D/3D add, sub, scale, dot, cross, norm, normalize, rotate2d, lerp), `num.ts` (clamp, lerp, invLerp, mapRange, meshgrid, numericGradient of f(x,y), linspace), `ode.ts` (rk4Step + rk4Trace for systems x'=f(t,x) with vector state, eulerTrace with step count), `complex.ts` (add, mul, exp, quadratic roots with complex output).

4. `src/lib/engine/` — the 2D canvas scene engine:
   - `space.ts`: CoordinateSpace class mapping math coords ↔ pixel coords. Manim convention: frame height = 8 math units mapped to canvas height, aspect from canvas, configurable center, devicePixelRatio support. Methods: toPx(p), toMath(px), scalePx(len), setCenter, setFrameHeight (zoom).
   - `animate.ts`: `tween(opts: {duration, rateFunc?, onUpdate(alpha), onComplete?})` driven by an external clock; `class Timeline` that plays tweens sequentially/in parallel with `.play(...)`, `.wait(s)`, honors a global `speed` multiplier and `skipToEnd()` for reduced motion; `stagger(items, lagRatio)` computing per-child start offsets (Write formula: lagRatio = min(4/(n+1), 0.2)).
   - `scene.ts`: `class Scene` owning a canvas: RAF loop, dt clock, playback speed, pause/resume/reset, auto-resize via ResizeObserver, dpr handling, `onFrame(cb)`. Also a React hook `useScene(draw: (ctx, space, t) => void, deps)` returning a ref for a <canvas>.
   - `draw.ts`: canvas helpers all taking (ctx, space): axes (ticks + optional labels), grid, functionCurve(f, xRange), parametricCurve, arrow/vector (manim-style triangular tip), dot, angleArc, vectorField(f, density, colored by magnitude via colormap), areaUnderCurve, dashedLine, label(text, mathPos). Default stroke ~4px-equivalent, colors from palette/CSS vars, round caps/joins, crisp on retina.

5. `src/state/settings.ts` — zustand + persist('why-axis-settings'): theme, accent, speed (0.25|0.5|1|1.5|2), reducedMotion ('auto'|'on'|'off') with an effectiveReducedMotion() selector respecting prefers-reduced-motion when 'auto', fontScale (0.9–1.3), detailLevel ('intuition'|'rigor'), angleUnits ('rad'|'deg'). `src/state/progress.ts` — persist('why-axis-progress'): sectionsSeen: Record<lessonId, string[]>, completed: Record<lessonId, boolean>, lastVisited, markSectionSeen, markComplete, resetProgress.

6. `src/components/ui/`:
   - `Katex.tsx` — client component rendering LaTeX via katex.render, props: tex, display?, color?. Never re-renders per animation frame.
   - `WriteOnEquation.tsx` — display equation revealing per-token with staggered opacity+clip using smooth() easing and the Write lagRatio formula, triggered on scroll into view (IntersectionObserver), instant when reduced motion.
   - `Slider.tsx` — labeled parameter slider: label (may contain KaTeX), mono value readout, min/max/step, onChange; accent-colored thumb/track per theme.
   - `Toggle.tsx`, `SegmentedControl.tsx`, `PlayButton.tsx` (play/pause/replay).
   - `WhyCallout.tsx` — the signature "Why is this true?" block: YELLOW left border, subtle yellow-tinted bg, "★ Why" eyebrow label.
   - `PauseAndPonder.tsx` — question block; answer behind a "reveal" button.

7. `src/components/layout/AppShell.tsx` — header with wordmark "The Why Axis" ("The Why " white + "Axis" in accent), nav links (Home, Math 53, Math 3D), settings gear opening `SettingsDrawer.tsx` (right drawer, all settings, live-applying). Minimal footer. Theme applied on mount + change via applyTheme; no flash of wrong theme (inline script in layout head reads localStorage before paint).

8. Wire globals: `src/app/layout.tsx` — next/font/google: STIX Two Text (--font-heading), Inter (--font-body), JetBrains Mono (--font-mono); import katex CSS; AppShell wraps children. `globals.css` — theme CSS custom properties (default 3b1b-dark values so SSR is dark), heading/body font assignment, focus-visible, selection color.

9. `/demo` page (src/app/demo/page.tsx) proving the engine: a scene where (a) axes draw themselves on, (b) a sine curve draws on with smooth easing, (c) a rotating vector on a unit circle traces the sine as its projection, with a frequency Slider + PlayButton; (d) below: WriteOnEquation of e^{i\theta} = \cos\theta + i\sin\theta, a WhyCallout sample, a PauseAndPonder sample.

10. Tests: add vitest as devDependency (pnpm add -D vitest) + "test": "vitest run" script. Unit tests for easing (endpoints, smooth monotonicity, thereAndBack symmetry), math/vec, math/ode (rk4 on x'=x matches e^t within tolerance), math/complex (quadratic roots incl. complex), engine/space (round-trip mapping), colors (colormap endpoints).

CONSTRAINTS: TypeScript strict; no new runtime dependencies; Tailwind for layout but visual identity via CSS custom properties + palette constants (no hardcoded hexes in components — import from colors.ts or use CSS vars); files ≤ ~400 lines; 'use client' only where needed; do NOT modify anything in .planning/.

VERIFY before finishing: `pnpm build`, `pnpm lint`, and `pnpm test` all pass. Fix all errors yourself. Commit nothing — leave the working tree for review.
