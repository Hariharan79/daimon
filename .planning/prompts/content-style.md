# Lesson content style guide (shared by all content phases)

You are writing real teaching content in the voice and pedagogy of 3Blue1Brown (see `.planning/research/3b1b-style.md` §5 — all 15 principles). Non-negotiables:

**Voice & structure**
- Direct address ("you"), conversational, co-investigator tone. Never lecture-y, never lorem ipsum, never filler.
- Concrete example BEFORE general formula. Motivation in the first two sentences of every lesson: why should anyone care?
- "What would you have to invent?" framing where natural.
- One idea per section. Layered reveals: a new symbol appears only after the picture it compresses.
- Every lesson has ≥1 `WhyCallout` (the core why) and ≥1 `PauseAndPonder` (question with hidden answer that a motivated student could genuinely figure out).
- End every lesson with a short recap section that names the ONE thing to remember and hooks the next lesson.

**Math typography**
- ALL mathematical notation — every variable, formula, expression, even single letters like f or θ mid-sentence — renders through the `Katex` component (inline) or `WriteOnEquation` (display). Raw "D_u f" or "e^rt" as plain text is a defect.

**Sections per lesson (5–7), roughly:**
1. Hook — concrete scenario/question (no formulas yet)
2. Play — introduces the main interactive scene, tells the learner what to try ("Drag the point until…")
3. The Why — WhyCallout + the conceptual argument, PauseAndPonder
4. Formalize — the formula assembled piece by piece via WriteOnEquation; a `RigorBlock` for the full derivation (visible only at detailLevel 'rigor')
5. Sanity check — plug in a concrete number/extreme case on-screen
6. Recap & bridge

**Scenes (the soul of the product)**
- Implement per the visualization specs in the research dossier (exact section cited per lesson below). Fidelity to the spec matters — these were designed deliberately.
- Every scene: at least one draggable handle or slider; smooth() easing for every transition; NEVER hard-cut.
- Color semantics strictly: BLUE = the subject, YELLOW = transient emphasis only, GREEN = secondary/positive, RED = negative/third quantity, GREY = scaffolding. Import from `src/lib/colors.ts`.
- Numeric readouts in mono font, updating live.
- Respect reduced motion (render final state, no autoplay) and speed multiplier from settings via the engine.
- Scenes live in `src/components/scenes/<course>/<slug>/*.tsx`, one component per file, imported by the lesson file.
- Canvas scenes use the Phase A engine (`useScene`, `CoordinateSpace`, draw helpers, Timeline). Extend `src/lib/engine/draw.ts` with new shared helpers if ≥2 scenes need them (don't fork per-scene copies).

**Quality bar:** a Berkeley/UCI student stuck at 1am should leave a lesson saying "oh THAT's why." If a section doesn't move them toward that, cut it.
