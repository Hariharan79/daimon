# 3Blue1Brown (Grant Sanderson) Visual & Pedagogical Style — Research Dossier

Purpose: exact constants and mechanisms behind the 3Blue1Brown look, pulled directly from
the `3b1b/manim` (ManimGL) source and cross-checked against `ManimCommunity/manim`, plus
Grant Sanderson's stated teaching philosophy and a survey of web technologies that can
reproduce the look/feel in a browser (no Python/manim rendering pipeline required).

---

## 1. Exact color constants

Source: `manimlib/default_config.yml` on the `master` branch of
[3b1b/manim](https://github.com/3b1b/manim) (fetched directly — this is the file
`manimlib/constants.py` reads via `manim_config.colors.*`).

### Background

| Name | Hex | Notes |
|---|---|---|
| `camera.background_color` | **`#333333`** | This is the actual default — a dark charcoal grey, **not pure black**. (`background_opacity: 1.0`, `fps: 30`, `resolution: 1920x1080`.) Many individual 3b1b video scripts override this per-project, but `#333333` is the library default and the safest "3b1b background" to ship. |
| `BLACK` | `#000000` | Available as a named color, used for text-on-light-background scenes and pure-black overlays, not as the default canvas. |

### Full palette (current `3b1b/manim` master — authoritative)

| Color | E (darkest) | D | C (default "median") | B | A (lightest) |
|---|---|---|---|---|---|
| **BLUE** | `#1C758A` | `#29ABCA` | `#58C4DD` | `#9CDCEB` | `#C7E9F1` |
| **TEAL** | `#49A88F` | `#55C1A7` | `#5CD0B3` | `#76DDC0` | `#ACEAD7` |
| **GREEN** | `#699C52` | `#77B05D` | `#83C167` | `#A6CF8C` | `#C9E2AE` |
| **YELLOW** | `#E8C11C` | `#F4D345` | `#FFFF00` | `#FFEA94` | `#FFF1B6` |
| **GOLD** | `#C78D46` | `#E1A158` | `#F0AC5F` | `#F9B775` | `#F7C797` |
| **RED** | `#CF5044` | `#E65A4C` | `#FC6255` | `#FF8080` | `#F7A1A3` |
| **MAROON** | `#94424F` | `#A24D61` | `#C55F73` | `#EC92AB` | `#ECABC1` |
| **PURPLE** | `#644172` | `#715582` | `#9A72AC` | `#B189C6` | `#CAA3E8` |
| **GREY** | `#222222` | `#444444` | `#888888` | `#BBBBBB` | `#DDDDDD` |

Median aliases (what you get when you just write `BLUE`, `RED`, etc. in manim code):
`BLUE = BLUE_C`, `TEAL = TEAL_C`, `GREEN = GREEN_C`, `YELLOW = YELLOW_C`, `GOLD = GOLD_C`,
`RED = RED_C`, `MAROON = MAROON_C`, `PURPLE = PURPLE_C`, `GREY = GREY_C`.

Other named colors:

| Name | Hex |
|---|---|
| `WHITE` | `#FFFFFF` |
| `BLACK` | `#000000` |
| `GREY_BROWN` | `#736357` |
| `DARK_BROWN` | `#8B4513` |
| `LIGHT_BROWN` | `#CD853F` |
| `PINK` | `#D147BD` |
| `LIGHT_PINK` | `#DC75CD` |
| `ORANGE` | `#FF862F` |
| `GREEN_SCREEN` | `#00FF00` |
| `PURE_RED` | `#FF0000` |
| `PURE_GREEN` | `#00FF00` |
| `PURE_BLUE` | `#0000FF` |

**`COLORMAP_3B1B = [BLUE_E, GREEN, YELLOW, RED]`** — this 4-stop gradient is the "signature
3b1b colormap" used for scalar fields / heatmaps (e.g. vector field magnitude, curvature
plots). Useful to hardcode as a CSS/canvas gradient for any heatmap-like visualization.

**Structural defaults** (from the same config file):

| Constant | Value | Meaning |
|---|---|---|
| `DEFAULT_MOBJECT_COLOR` | `WHITE` (`#FFFFFF`) | Default color for text, TeX, lines |
| `DEFAULT_LIGHT_COLOR` | `GREY_B` (`#BBBBBB`) | Default for axes, arrows, annuli — anything meant to recede |
| `DEFAULT_VMOBJECT_STROKE_COLOR` | `GREY_A` (`#DDDDDD`) | Default stroke if unspecified |
| `DEFAULT_VMOBJECT_FILL_COLOR` | `GREY_C` (`#888888`) | Default fill if unspecified |
| `DEFAULT_STROKE_WIDTH` | `4.0` | Default stroke width for vectorized objects (manim units, not px) |
| `FRAME_HEIGHT` | `8.0` | Height of the camera frame in manim's internal coordinate units — the master "zoom level" constant everything else is scaled against |
| `ASPECT_RATIO` | `16/9` | From default 1920×1080 resolution |

### ManimCommunity divergence (worth knowing, since most "manim tutorials" online use this fork)

`ManimCommunity/manim`'s palette forked from an older snapshot and has drifted slightly:
- `background_color` in Community defaults to pure **`#000000`** (not `#333333`).
- `BLUE_E` = `#236B8E` (vs. 3b1b's current `#1C758A`).
- `YELLOW_C` = `#F7D96F` (muted gold-yellow) vs. 3b1b's current `#FFFF00` (pure yellow).

**Recommendation:** use the `3b1b/manim` master table above as ground truth since that's
literally Grant Sanderson's own repo.

### Trivia

The channel name "3Blue1Brown" refers to Grant Sanderson's own eye color — not the palette.

---

## 2. Color semantic conventions

These aren't hard-coded rules in the library, but they're extremely consistent conventions
across 3b1b's actual videos and the default argument values baked into the animation classes:

- **Blue (`BLUE`/`BLUE_C` `#58C4DD`)** — the default/primary object color. Main curves,
  primary vectors, the "subject of the scene." Read as: "the thing we are studying."
- **Yellow (`YELLOW`)** — **emphasis and highlighting**. Baked directly into the library:
  `Indicate`'s default color argument is `color = YELLOW` — the built-in "look at this"
  animation turns the target yellow while it pulses. Yellow = "pay attention now."
- **Green (`GREEN`)** — secondary objects, positive results, "correct"/confirming outcomes,
  often the second of two compared quantities.
- **Red (`RED`) / Maroon** — negative values, errors, warnings, "wrong" branches, or a third
  contrasting quantity.
- **White** — default text, narration captions, and generic geometry (`DEFAULT_MOBJECT_COLOR`).
- **Grey tones** (`GREY_A`–`GREY_E`) — de-emphasized/background geometry: helper lines, axes,
  "scaffolding" (`DEFAULT_LIGHT_COLOR = GREY_B`).
- **Gold/Orange** — warmer alternate-emphasis, used where yellow would clash.
- **Purple/Teal/Pink** — third/fourth simultaneous quantities (multiple eigenvectors, bases),
  chosen for perceptual separation against `#333333`.

Rule of thumb: **blue = subject, yellow = "look here now" (transient pulse only), green =
second/positive quantity, red = third/negative quantity, grey/white = scaffolding and text.**

---

## 3. Animation grammar & easing math

### The core easing function: `smooth()`

From `manimlib/utils/rate_functions.py` (verbatim):

```python
def smooth(t: float) -> float:
    # Zero first and second derivatives at t=0 and t=1.
    # Equivalent to bezier([0, 0, 0, 1, 1, 1])
    s = 1 - t
    return (t**3) * (10 * s * s + 5 * s * t + t * t)
```

Expanded, this is algebraically identical to the classic **quintic "smootherstep"**:

```
smooth(t) = 6t^5 - 15t^4 + 10t^3        for t in [0, 1]
```

Both first and second derivatives are exactly zero at `t=0` and `t=1` — the soft
"ease in, ease out, no jerk at the ends" feel; objects glide to a stop rather than snapping.
**`smooth` is the default `rate_func` for the base `Animation` class.**

Other named easing functions (all worth porting verbatim):

```python
def linear(t): return t

def rush_into(t):       return 2 * smooth(0.5 * t)              # decelerate hard into the end
def rush_from(t):        return 2 * smooth(0.5 * (t + 1)) - 1   # accelerate hard from the start
def slow_into(t):        return sqrt(1 - (1 - t)**2)            # circular ease-out
def double_smooth(t):    # two back-to-back smooth() halves — used by DrawBorderThenFill
    return 0.5*smooth(2*t) if t < 0.5 else 0.5*(1 + smooth(2*t - 1))
def there_and_back(t):   # go forward then reverse, smoothed — used by Indicate/Wiggle
    new_t = 2*t if t < 0.5 else 2*(1 - t)
    return smooth(new_t)
def there_and_back_with_pause(t, pause_ratio=1/3):  # hold at the peak before returning
    ...
def running_start(t, pull_factor=-0.5):  # bezier([0,0,pull,pull,1,1,1]) — anticipation
def overshoot(t, pull_factor=1.5):       # bezier([0,0,pull,pull,1,1]) — overshoot then settle
def wiggle(t, wiggles=2):  return there_and_back(t) * sin(wiggles * pi * t)
def exponential_decay(t, half_life=0.1): return 1 - exp(-t / half_life)
```

### Animation base defaults

```python
DEFAULT_ANIMATION_RUN_TIME = 1.0     # seconds
DEFAULT_ANIMATION_LAG_RATIO = 0      # 0 = simultaneous; 1 = fully sequential per submobject
# default rate_func = smooth
```
`lag_ratio` staggers an animation across children — `0` = lockstep, `1` = each finishes
before the next starts; in between staggers start times proportionally. This single
parameter is what makes `Write` "type" left-to-right.

### Key animation classes, with exact defaults from source

| Animation | Default `run_time` | Default `rate_func` | Other defaults | What it does |
|---|---|---|---|---|
| **`Animation`** (base) | `1.0s` | `smooth` | `lag_ratio=0` | baseline |
| **`ShowCreation`/`Create`** | `1.0s` | `smooth` | `lag_ratio=1.0` | progressively traces a path from start to end |
| **`DrawBorderThenFill`** | `2.0s` | `double_smooth` | `stroke_width=2.0` | draws stroke outline (0→50%), then crossfades fill (50→100%) |
| **`Write`** (extends DrawBorderThenFill) | `1s` if < 15 sub-paths else `2s` | `linear` (stagger creates the ease) | `lag_ratio = min(4.0/(family_size+1), 0.2)` | the canonical "handwriting" reveal |
| **`Transform` family** | `1.0s` | `smooth` | — | morphs one mobject's points/style into another's |
| **`TransformMatchingTex`** | `2.0s` | `smooth` per sub-Transform | `lag_ratio=0` | see equation morphing below |
| **`FadeIn`/`FadeOut`** | `1.0s` | `smooth` | — | opacity transform, often with small positional shift |
| **`Indicate`** | `1.0s` | **`there_and_back`** | `scale_factor=1.2`, `color=YELLOW` | scales up 20% + recolors yellow, then reverses |
| **`Flash`** | `1.0s` | — | radiating line-segments from a point | "aha" emphasis |
| **`FlashAround`/`FlashUnder`** | — | — | transient rect/underline traced around an object | non-destructive emphasis |
| **`CircleIndicate`** | — | — | transient circle around object | emphasis |
| **`WiggleOutThenIn`** | `2.0s` | wiggle-family | — | jiggles for attention |
| **`ApplyWave`** | `1.0s` | — | Homotopy-based | ripples a wave through a mobject |

### The "Write" stroke-then-fill mechanism (exact)

`Write` = `DrawBorderThenFill` with computed timing. For every glyph: **phase 1 (first half
of its local timeline) traces the outline as a growing partial path** (like a pen drawing),
**phase 2 (second half) fades in the fill**. `lag_ratio` staggers each glyph's start so it
reads left-to-right. The outline stroke is temporarily forced to `stroke_width=2.0`, then
reset to native style at `finish()`.

### Equation morphing: `TransformMatchingTex`

1. Explicit `matched_keys`/`key_map` pairs match first.
2. `difflib.SequenceMatcher` finds longest common substrings between old/new LaTeX source —
   identical tokens like `a^2`, `=`, `\pi` survive between equations.
3. Still-unmatched pieces with the same shape get matched via shape comparison.
4. Every matched pair gets a real `Transform` (glides/morphs in place).
5. Leftovers: old pieces `FadeOutToPoint(target center)` (shrink toward new equation),
   new pieces `FadeInFromPoint(source center)` (grow from old) — "new terms born from old."
6. All run in one `AnimationGroup` (run_time=2.0, lag_ratio=0).

This diff-and-transform-matching-tokens approach (not a blind crossfade) is *the* signature
technique behind "equation A smoothly becomes equation B."

### Camera movement conventions

- `fovy` defaults to **45°**; frame zoom governed by `FRAME_HEIGHT = 8.0` math units.
- Orientation = Euler angles (theta, phi, gamma) via `reorient(...)`.
- `add_ambient_rotation(angular_speed=1*DEG)` — the slow continuous 3D rotation seen in
  3b1b 3D scenes (implied depth without interaction).
- **The camera never hard-cuts.** All pans/zooms/orbits are Animation-driven and inherit
  `smooth()` easing. Core to the cinematic feel: nothing instantaneous.

### Typical pacing

- Individual beats (one Write/Transform/Indicate): **1–2 seconds**.
- `default_wait_time = 1.0` between beats.
- After a key reveal: **2–4 seconds** of held pause — the deliberate "pause and ponder" beat.
- Many small chained animations, so the eye follows one clear change at a time.

---

## 4. Typography & equation rendering

- **Math (`Tex`)** compiles through real LaTeX (amsmath etc., no special math-font package →
  default **Computer Modern / Latin Modern**), converted to SVG (dvisvgm), parsed into
  bezier-path VMobjects — every glyph is a vector path, which is what makes stroke-by-stroke
  `Write` possible.
- `font_size_for_unit_height = 144` — internal calibration so Tex/Text scale consistently
  against the 8-unit frame.
- **Plain text** defaults to `font: "Consolas"` (library default; videos often override —
  don't over-index on Consolas as "the brand font").
- **Stroke widths:** `DEFAULT_STROKE_WIDTH = 4.0`; Write traces outlines at 2.0 then resolves
  to fill-only. Text/equations are *drawn as thin outlines* then *thicken into solid fill*.

---

## 5. Pedagogical principles (numbered, actionable)

Synthesized from Grant Sanderson's interviews (Lex Fridman, AoPS, Dwarkesh, IAPS) and the
Summer of Math Exposition rules he wrote (criteria: Motivation, Clarity, Novelty, Memorability).

1. **Concrete example before general formula.** Work a specific numeric/geometric instance
   fully before stating the general theorem — the specific case supplies the intuition the
   abstraction will later compress.
2. **"What would you have to invent?" framing.** Present each topic as a problem the viewer
   could plausibly solve, guiding a *re-invention* rather than delivering a finished result.
3. **Visual metaphor first, symbols second.** Build intuition with motion/shape/color; the
   notation is framed as a *compression* of something already understood.
4. **Layered reveals — one idea change at a time.** Construct diagrams/equations
   incrementally so every new term has an obvious "why is this here" at the moment it appears.
5. **Pause-and-ponder moments.** Explicitly invite the viewer to predict/derive the next
   step before revealing it, then hold the pause.
6. **Direct address, conversational voice.** "You," rhetorical questions, co-investigator tone.
7. **Motivation before mechanism.** Within the first 30–90s it must be clear why the topic
   matters and why to be excited (SoME criterion #1).
8. **"Explain," don't "educate."** Draw out understanding the viewer constructs ("educe" =
   to bring out), don't shove in facts.
9. **Fight the "Pedagogical Curse."** Experts default to the most compact/rigorous
   presentation; deliberately favor the messier intuitive path an inventor would stumble down.
10. **Multiple simultaneous representations.** Same idea geometrically, numerically,
    symbolically — side-by-side or in quick succession, cross-checking each other.
11. **One strong visual anchor per lesson.** A single iconic animation designed to be what
    sticks months later (Memorability).
12. **Empathy for the newcomer.** Define jargon the instant it's introduced; assume nothing
    beyond what was just built on-screen (Clarity).
13. **Concrete numeric sanity-checks.** Plug in small/extreme values on-screen, modeling
    healthy skepticism.
14. **Motivation over polish.** Spark the viewer's own active problem-solving; a lesson is a
    spark, not a substitute for doing problems.
15. **Willingness to follow a delightful tangent.** If a side-idea is beautiful, detour
    (Novelty) — delight sustains attention better than strict efficiency.

---

## 6. Web replication techniques & library recommendations

### Core animation engine

- **HTML5 Canvas 2D + requestAnimationFrame** is the right default for 2D scenes — handles
  hundreds of paths at 60fps, keeps the pipeline in your own code.
- **Port `smooth()` verbatim** as the default tween easing:
  ```js
  function smooth(t) { const s = 1 - t; return t*t*t * (10*s*s + 5*s*t + t*t); }
  ```
  Also port linear, rushInto, rushFrom, slowInto, doubleSmooth, thereAndBack,
  thereAndBackWithPause, wiggle, exponentialDecay — a tiny `easing.ts`, same names.
- **Build a small Animation abstraction mirroring manim's**: `{ target, from, to, duration,
  rateFunc, lagRatio }` where lagRatio staggers per-child start times. This one abstraction
  gives Write-like staggered reveals, Transform-like morphs, and Indicate-like pulses by
  choosing rate func + lag ratio + duration per the §3 tables.

### Equations

- **KaTeX** for the default case — render once at mount; animate the DOM node's
  transform/opacity (GPU-accelerated), never re-invoke katex.render per frame.
- **True stroke-by-stroke Write:** KaTeX HTML output has no path data. Options: MathJax SVG
  output (real `<path>` per glyph — the web equivalent of manim's pipeline), or opentype.js
  glyph outlines. Then the standard SVG trick: `stroke-dasharray = stroke-dashoffset =
  path.getTotalLength()`, animate dashoffset → 0 with smooth() (phase 1), crossfade a filled
  duplicate (phase 2), stagger per-glyph by index (lag_ratio).
- **Equation morphing (TransformMatchingTex analog):** render before/after, diff the LaTeX
  strings (Myers-diff / fast-diff), FLIP-animate matched tokens (First-Last-Invert-Play via
  CSS transforms); unmatched old tokens shrink-fade toward new centroid, new tokens grow in
  from old centroid.

### Existing libraries to survey

| Project | What it is | Fit |
|---|---|---|
| **Mafs** (mafs.dev) | Declarative React 2D interactive math | Great for lightweight draggable widgets; not for cinematic scene composition |
| **MathBox** | WebGL (Three.js) declarative math viz | Closest to 3b1b's 3D scenes; under-maintained — architecture reference |
| **maloyan/manim-web** | TS + Three.js manim-like port | Validates browser mobject-tree approach; read for design ideas, don't depend |
| **JazonJiao/Manim.js** | p5.js 3b1b-style emulation | Small reference implementation |

### 3D scenes

- Three.js for genuinely 3D scenes; mirror manim camera conventions: fovy ≈ 45°, orbit/zoom
  by animating angles with smooth() (never jump-cut), slow ambient rotation for depth.

### Color & rendering fidelity

- Hardcode the exact hex palette as CSS custom properties / a JS constants module.
- Lerp colors per-channel in RGB for color-change animations.
- COLORMAP_3B1B 4-stop gradient for heatmaps/scalar fields.

### Performance

- Canvas2D fine for hundreds of paths; go WebGL for thousands of instanced elements.
- Pre-render static layers (axes, grids) to an offscreen canvas, composite per frame.
- Typeset LaTeX once; animate only transform/opacity. Never re-typeset per frame.
- Batch DOM reads/writes (FLIP): read all rects first, then apply all transforms.

---

## 7. Sources

- https://github.com/3b1b/manim (default_config.yml, constants.py, rate_functions.py, animation/*.py, camera_frame.py, tex_mobject.py, tex_templates.yml)
- https://github.com/ManimCommunity/manim (comparison palette)
- https://some.3b1b.co/rules (SoME judging criteria)
- https://www.3blue1brown.com/lessons/manim-demo
- https://artofproblemsolving.com/blog/articles/becoming-a-renowned-youtube-educator-with-grant-sanderson
- https://www.dwarkesh.com/p/grant-sanderson
- https://iaps.info/2025/01/22/exploring-the-path-of-3blue1brown-a-conversation-with-grant-sanderson/
- https://lexfridman.com/grant-sanderson/
- https://www.antoinebuteau.com/lessons-from-grant-sanderson/
- https://en.wikipedia.org/wiki/3Blue1Brown
- https://mafs.dev/ · https://github.com/unconed/mathbox · https://github.com/maloyan/manim-web · https://github.com/JazonJiao/Manim.js/
- https://docs.mathjax.org/en/latest/output/svg.html
- https://css-tricks.com/how-to-get-handwriting-animation-with-irregular-svg-strokes/
