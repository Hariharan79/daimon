TASK: Phase E of "The Why Axis" — polish + defect sweep. All 18 lessons are built. Fix the following, in priority order. Read the relevant code first; keep changes surgical.

P0 — DEFECTS
1. WriteOnEquation renders invalid LaTeX chunks: `\mathbf{x}(t)=\mathbf{v}e^{\lambda t}` shows as raw red text on /math3d/eigen-portraits §Formalize. Cause: the per-token stagger splits the TeX string in a way that breaks macros/braces. Fix properly: render the FULL string with katex ONCE, then stagger the reveal over the produced DOM spans (katex output children) instead of splitting the source string. Audit every WriteOnEquation usage across all 18 lessons for parse errors afterwards (a quick node script that runs katex.renderToString on every tex prop with throwOnError:true would do — put it in scripts/check-katex.mjs and run it; also add it as `pnpm check:katex`).
2. Sticky scene panel fails to switch scenes on scroll: on /math3d/eigen-portraits the panel keeps showing the "unroll" scene even deep into sections wired to sceneId "explorer" (LessonShell.tsx crossfade state machine around lines 81–109 — a tween-completion dependency can stall, e.g. when RAF is throttled or sections change quickly). Make switching robust: drive the crossfade from a plain CSS transition or a setTimeout-backed state change (not RAF tween completion), always converging to the latest activeSceneId; scrolling fast or jumping via anchor must always land on the right scene. Verify with a scripted scroll through eigen-portraits and gradient.
3. Scene corner readouts overlap their captions in several scenes (BasisMixer, Unrolling, SpringLab etc.: top-left "c2 = -0.80" collides with center-top caption text). Create one shared ReadoutPanel helper (stacked mono lines, semi-transparent panel bg, consistent 12px padding, top-left) and a separate caption slot (top-center or bottom-center, never overlapping), and migrate the offending scenes to it.

P1 — TYPOGRAPHY/CONTENT POLISH
4. Missing spaces around inline <Katex> in prose: e.g. "involving𝑦″" and "likee^{λt}" on eigen-portraits (sections 02/04). Sweep ALL content files for `<Katex`/`/>` adjacent to word characters without whitespace and fix (a grep for `[a-z]<Katex` and `/>[a-z]` catches most).
5. Lesson titles containing math render as plain text ("Why e^rt"). Add optional `titleTex?: string` to Lesson (e.g. `Why $e^{rt}$` semantics: title string with a single inline TeX span, or simplest: `titleParts: (string | {tex})[]`). Render it in the lesson header H1 and course-page lesson cards. Apply to `characteristic-equation` ("Why e^{rt}") — keep plain `title` for everything else and as fallback (also used in <title> metadata, keep plain there).
6. Home hero: replace the hyphen in "See why the math is true - not just that it is." with an em dash "—"; tighten hero subtitle color (one step brighter than current dim grey).

P2 — THEME & A11Y VERIFICATION (fix what fails)
7. Scene canvases must stay dark (#333333 / --bg-scene stays dark) in ALL themes — that is the authentic 3b1b look and manim colors are tuned for it. In 'light' and 'high-contrast' themes, only page chrome/text/panels change; verify scene canvases + their readouts/captions remain legible (scene text uses scene-local colors, not page --text). Fix any scene that reads page CSS vars for in-canvas text.
8. Verify reducedMotion 'on': scenes render final states without autoplay, WriteOnEquation reveals instantly, crossfades are instant. Verify speed multiplier actually scales tween durations (spot-check one Timeline-driven scene).
9. Mobile (390px wide): nav usable, lesson pages readable, scenes render inline per section at full width, sliders draggable. Fix layout breaks only — no redesign.

P3 — FINAL SWEEP
10. Script scripts/check-routes.mjs: start `pnpm start` (or reuse dev server), fetch all routes (/, /settings, /demo, both course pages, all 18 lesson pages), and via Playwright-less CDP or simple fetch assert HTTP 200; then (you already have headless Chrome CDP capability) capture console errors on every lesson route — assert zero errors. Wire as `pnpm check:routes`. Fix anything it finds.

CONSTRAINTS: strict TS; no new runtime deps (devDeps for scripts OK if truly needed — prefer none); keep all tests passing; files ≤ ~400 lines; do NOT modify .planning/.

VERIFY: `pnpm build`, `pnpm lint`, `pnpm test`, `pnpm check:katex`, `pnpm check:routes` all pass. No commits.
