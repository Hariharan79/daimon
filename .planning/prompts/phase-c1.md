TASK: Phase C1 of "The Why Axis" — replace the placeholder content for Math 53 lessons 1–4 with real lessons + real interactive scenes. Read first: `.planning/prompts/content-style.md` (binding style guide), `.planning/DESIGN.md` §7 (Math 53 table), `.planning/research/math53.md` §3 (topic numbers cited below — these contain the full WHY arguments and scene specs), and the existing code in src/content, src/components, src/lib.

PRE-TASK BUGFIX: the app logs "The result of getServerSnapshot should be cached to avoid an infinite loop" (zustand persist + SSR). Find and fix properly (cached server snapshot / stable selectors), verify the console is clean on / and on a lesson page.

PRE-TASK COMPONENT: create `src/components/ui/RigorBlock.tsx` — renders its children (a derivation) only when detailLevel === 'rigor'; in 'intuition' mode shows a subtle one-line chip "Full derivation available — switch to Rigor in settings" . Use it in every lesson's Formalize section.

THEN build these four lessons (replace each placeholder file in src/content/math53/, add scenes under src/components/scenes/math53/<slug>/):

1. `parametric-curves` — "Curves that move" (research topics 1, 2, 4)
   Scenes: (a) ParametricTracer — editable preset curves (circle, Lissajous, spiral, cycloid via SegmentedControl), t-slider + play, moving dot with velocity arrow (tangent, scaled by speed), trail; (b) PolarWedge — polar grid, one highlighted wedge with dr and r·dθ edge labels, draggable r showing the wedge grow; (c) ChordLimit — arc length as segment-chain with segment-count slider, polygon length readout converging to true length.

2. `dot-cross` — "The geometry of multiplication" (topics 7, 8)
   Scenes: (a) DotProjection — two draggable vectors, live projection shadow of one onto the other, cosθ dial, dot-product readout, perpendicular flash when crossing zero; (b) CrossArea — two draggable vectors spanning a shaded parallelogram, live area number, the |a×b| bar matching the area, degenerate-to-zero when parallel. 2D canvas is fine (represent the cross product's magnitude + out-of-page/into-page indicator ⊙/⊗).

3. `partial-derivatives` — "Slicing surfaces" (topics 15, 16, 17)
   Scenes: (a) SurfaceSlicer — three.js/@react-three/fiber: a surface z = f(x,y) (preset picker: paraboloid, saddle, ripple) with TWO draggable slicing planes (x=a, y=b) showing the cross-section curves highlighted on the surface, and the partial-derivative slopes as tangent arrows at the intersection point; slow ambient rotation (research: manim camera conventions — fovy 45°, smooth eased orbits, ambient rotation ~1°/s, pause under reduced motion); (b) ZoomToFlat — canvas 2D: contour-map zoom slider at a point, contours becoming parallel evenly-spaced lines as you zoom (local linearity made visible).

4. `gradient` — "Why steepest ascent" ⭐ (topic 19 — the full cosine argument)
   Scene: GradientDial (the marquee) — contour map of a preset f (two-bump gaussian mix + saddle option), draggable point, a direction arrow the learner rotates by dragging (or auto-spin via PlayButton), and a live dial/graph plotting D_u f against the arrow angle θ tracing a cosine curve in real time; the peak of the dial visibly aligns exactly when the arrow matches the gradient arrow (drawn in blue); the gradient is visibly perpendicular to the level curve through the point; readouts for |∇f|, θ, D_u f. This is the flagship of C1 — spend the most care here.

Lesson narrative: follow the content-style.md section structure; pull the WHY arguments from the research file faithfully (they are correct and well-crafted; adapt the prose to lesson form, don't flatten it). KaTeX everywhere for math. Each lesson 5–7 sections wiring its scenes via sceneId (the LessonShell shows the active section's scene in the sticky panel).

CONSTRAINTS: strict TS; no new runtime deps; palette/CSS vars only (no hardcoded hexes); files ≤ ~400 lines; keep all existing tests passing; add tests only for new pure helpers (e.g., numeric gradient sampling used by GradientDial); do NOT modify .planning/.

VERIFY: `pnpm build`, `pnpm lint`, `pnpm test` pass; `pnpm dev` page loads for /math53/parametric-curves, /math53/dot-cross, /math53/partial-derivatives, /math53/gradient with zero console errors. No commits.
