# UC Irvine Math 3D — Elementary Differential Equations
### Research Dossier for Interactive-Visualization Curriculum Design

---

## 1. Course Overview & Official Description

**Catalogue entry (catalogue.uci.edu):**

> **MATH 3D. Elementary Differential Equations. 4 Units.**
> Linear differential equations, variation of parameters, constant coefficient cookbook, systems of equations, Laplace transforms, series solutions.
> **Prerequisite:** MATH 3A and MATH 2D (multivariable calculus + introductory linear algebra).

A first ODE course for engineering/physical-science/CS students — the applied companion to UCI's
calc + linear algebra sequence. **Not** proof-based (that's Math 118). Math 3D is a "cookbook
methods" course: recognize the equation type, apply the matching technique, interpret the model.

**Format:** MWF lecture + weekly TA discussion. Typical grading: homework ~20%, quizzes ~20%,
midterm(s) ~20-30%, final ~40%.

### Textbook — verified, important correction

Older syllabi (2010–2012, Gorodetski/Guidotti) used **Zill, *Differential Equations*, UCI custom
edition**. Current and recent offerings (confirmed via Prof. Aaron Chen Spring 2017 and Prof. Nick
Donaldson **Winter 2026** — most current source) use the **free OER textbook**:

> **Jiří Lebl, *Notes on Diffy Qs: Differential Equations for Engineers*** — free at
> [jirka.org/diffyqs](https://www.jirka.org/diffyqs/).

The book's own adoption list names UC Irvine; the Winter 2026 UCI page says the course "loosely
follows the structure of the free text found here." Treat Lebl's section numbering as the canonical
topic map; Zill references in older materials are legacy.

### Confirmed scope (Lebl chapters Math 3D covers)

- **Ch. 0** (Intro) — partially
- **Ch. 1** (First-order) — fully, minus exact equations/PDEs in most offerings
- **Ch. 2** (Higher-order linear) — fully
- **Ch. 3** (Systems) — fully except deeper nonlinear treatment (qualitative only)
- **Ch. 6** (Laplace transform) — fully, incl. Dirac delta/impulse response — a defining feature
- **Ch. 7** (Power series) — ordinary-point case (7.1–7.2); Frobenius is enrichment

**NOT covered:** Ch. 4 (Fourier/PDEs), Ch. 5 (Sturm–Liouville), Ch. 8 (nonlinear/chaos — only
glancing qualitative phase-plane treatment).

---

## 2. Ordered Topic List, Grouped Into Units

Each entry: **what it is** → **the WHY** → **visualization idea**.

### UNIT 1 — First-Order ODEs (Lebl Ch. 0–1)

#### 1.1 What is a differential equation / classification (§0.2–0.3)
**What:** An equation relating a function to its own derivatives. Order, linearity, ODE vs PDE.
**WHY:** A DE is a *local rule* ("at every point, the slope must equal this") rather than a
formula. Solving = finding the *global* function consistent with the local rule everywhere at once
— the single biggest conceptual leap of the course; everything builds on it.
**Visualization:** A draggable point; at it, render the tangent-slope dictated by dy/dx = f(x,y)
as a short arrow; drag around and watch the arrow update — planting the idea before slope fields.

#### 1.2 Integrals as solutions & slope fields (§1.1–1.2)
**What:** dy/dx = f(x) solves by direct integration; slope fields visualize dy/dx = f(x,y) as a
grid of tangent segments; a solution curve is tangent to the field everywhere.
**WHY:** You can't always find a closed form, but you can always *see* the solution's shape by
going with the flow — slope fields turn algebra into geometry, and this qualitative reasoning is
what all numerical solvers (and phase portraits) secretly do.
**Visualization:** Interactive slope field for editable f(x,y) (presets + free input). Click to
drop an IC; the curve traces instantly by following arrows. Multiple ICs show the solution family
and that curves never cross (uniqueness, visually).

#### 1.3 Separable equations (§1.3) — growth/decay, Newton's cooling
**What:** dy/dx = g(x)h(y) → separate, integrate. Applications: dP/dt = kP, dT/dt = −k(T − T_amb).
**WHY:** Separability admits the DE secretly decouples into two independent 1-variable integration
problems — the "trick" is recognizing the 2-variable rate factors into pure-x times pure-y.
**Visualization:** Cooling-coffee-cup sim: sliders for ambient temperature and k; live decay curve
toward the asymptote; "race" mode comparing growth vs decay as the same equation with opposite k.

#### 1.4 Linear equations & integrating factor (§1.4) — mixing/tank problems
**What:** y' + p(x)y = q(x); multiply by μ(x) = e^∫p dx so the left side collapses into (μy)'.
**WHY (reverse-engineered product rule):** μ isn't magic — it's *chosen* so μy' + μpy matches the
product-rule expansion (μy)' = μy' + μ'y, which requires μ' = μp — itself a separable equation
giving μ = e^∫p dx. A beautiful "work backward from what you want" derivation.
**Visualization:** Side-by-side symbolic animation: raw equation with terms color-highlighted;
product-rule expansion of (μy)' morphing/sliding into alignment, snapping when μ' = μp is
substituted. Follow with a tank-mixing sim (inflow/outflow/concentration sliders, live solute curve).

#### 1.5 Substitution (§1.5) — Bernoulli & homogeneous
**What:** Nonlinear-looking equations become linear/separable after v = y^(1−n) or v = y/x.
**WHY:** Substitution is pattern-matching — recognizing a "new" equation as an "old" solvable one
wearing a disguise; the substitution is the un-disguising map. Same meta-skill as u-substitution
and change of basis: transform to the easy problem, solve, transform back.
**Visualization:** "Disguise removal": original equation → morph to substituted form → solve →
reverse-morph the solution back.

#### 1.6 Autonomous equations (§1.6) — logistic, equilibria, phase line
**What:** dy/dt = f(y). Equilibria where f(y) = 0; stability from the sign of f nearby. Logistic
dP/dt = kP(1 − P/M) is the flagship.
**WHY:** No t-dependence ⇒ the *entire* qualitative behavior reads off a 1-D picture (the phase
line) without solving anything. Arrows on a number line toward/away from equilibria = long-term
behavior. Seed idea for 2D phase portraits. First time "qualitative analysis beats explicit solving."
**Visualization:** Interactive phase line for parametrized f(y) (logistic w/ k, M sliders):
equilibrium dots, flow arrows, stable (sink) vs unstable (source) colors; paired P-vs-t panel with
several ICs updating simultaneously — the same story told in two dual representations.

#### 1.7 Existence & Uniqueness (Picard–Lindelöf)
**What:** Continuity of f and ∂f/∂y ⇒ exactly one solution near x₀. UCI notes highlight
counterexamples: y' = √y through y(0)=0 has infinitely many solutions.
**WHY:** This theorem is *why* solution curves never cross — a crossing would be a "fork" where the
future isn't determined by the present. It's the guarantee that makes deterministic modeling
coherent: same initial state ⟹ same future. The failure cases show where determinism breaks.
**Visualization:** Slope field for y' = √y near y=0: multiple distinct valid curves fan out from
the same initial point (incl. y≡0) — a visceral uniqueness counterexample; toggle to y' = y where
every IC gives exactly one curve.

#### 1.8 Numerical methods — Euler's method (§1.7)
**What:** y_{n+1} = y_n + h·f(x_n, y_n).
**WHY:** Literalizes the slope-field intuition into an algorithm — follow the arrows one small
step at a time. Teaches the fundamental tradeoff: smaller h → more accuracy, more computation; and
why numerical solving is necessary (most DEs have no closed form).
**Visualization:** Step-size slider h overlaid on the exact curve and the Euler polygon; as h
shrinks, the jagged polygon converges onto the smooth curve; drag the IC and watch error propagate.

### UNIT 2 — Second-Order Linear ODEs (Lebl Ch. 2)

#### 2.1 Second-order linear ODEs & superposition (§2.1)
**What:** ay'' + by' + cy = 0 (or = g(t)). Homogeneous solution space is 2-dimensional (Wronskian).
**WHY:** Linearity ⇒ solutions add and scale (superposition) — the structural fact making the unit
tractable: find just *two* independent building-block solutions and every solution is a combination.
The "basis" idea from linear algebra reappearing in function space.
**Visualization:** Two basis curves y₁, y₂ fixed in the background; sliders c₁, c₂ mix a live
foreground curve y = c₁y₁ + c₂y₂ — the 2D solution space as a literal 2-parameter family.

#### 2.2 Constant coefficients — the characteristic equation (§2.2)
**What:** Guess y = e^(rt) → ar² + br + c = 0. Three cases: real distinct, repeated, complex.
**WHY (why e^(rt) is the natural guess):** e^(rt) is the *only* family whose derivatives are
proportional to itself — substituting turns a differential equation into a polynomial in r.
Differentiation of e^(rt) is just multiplication by r. The deepest "aha" of the course; repeated
roots, complex roots, eigenvalues, and the s-domain are all this idea in new clothes.
**Visualization:** Equation→polynomial morph (y''→r², y'→r, y→1 sliding into place); then
draggable coefficients (a,b,c) showing (1) roots moving in the complex plane and (2) the solution
curve reshaping live — the *map* from root location to behavior as one continuous experience.

#### 2.3 Repeated & complex roots — deep dive
**What:** Repeated root: second solution t·e^(rt). Complex r = α ± βi: e^(αt)cos(βt), e^(αt)sin(βt).
**WHY — repeated:** One root gives only one independent solution but the space is 2-D; multiplying
by t is the minimal "nudge" that stays a solution while becoming independent (derivable as the
limit of two roots merging).
**WHY — complex ⇒ oscillation:** Euler's formula: e^(iβt) *is* rotation in the complex plane, and
rotation projected onto the real axis *is* oscillation. β = angular frequency; α = exponential
envelope. The most transferable idea in the course — identical in systems (Unit 3) and AC circuits.
**Visualization:** Complex-plane ↔ time-domain dual view: drag r = α + βi; paired panel shows
y(t) = e^(αt)cos(βt) live — left of the imaginary axis = decay envelope, right = blowup, up/down =
frequency, onto the real axis = un-rotated pure exponential; all three root cases as one family.

#### 2.4 Higher-order linear ODEs (§2.3)
**What:** Same machinery, more roots.
**WHY:** Proof the e^(rt)/characteristic-polynomial machinery *scales*: n independent basis
solutions, one per root. The whole unit is "one idea with sub-cases," not four topics.
**Visualization:** Root-plotter for adjustable degree-3/4 polynomials: all roots on the complex
plane, each with an inset sparkline of its contributed basis solution, plus the combined curve.

#### 2.5 Mechanical vibrations — free & damped (§2.4)
**What:** mx'' + cx' + kx = 0. Natural frequency ω₀ = √(k/m); under/over/critically damped by
discriminant — exactly mirroring the root cases.
**WHY:** The abstract discriminant condition is literally "does the spring overshoot and ring, or
ooze back to rest?" Mechanical vibration is the canonical physical embodiment of every root case —
the payoff for §2.2–2.3. (UCI's own course site has spring animations for exactly this.)
**Visualization:** Animated mass-spring-damper (rendered coil + mass) with m, k, c sliders; synced
x(t) curve drawing in real time; complex-plane root inset updating live — the same transition seen
simultaneously as (a) physical bounce, (b) decaying/oscillating curve, (c) roots crossing from
complex to real.

#### 2.6 Nonhomogeneous: undetermined coefficients & variation of parameters (§2.5)
**What:** General solution = complementary + particular. Undetermined coefficients: guess a form
matching g(t)'s family. Variation of parameters: let c₁, c₂ become functions u₁(t), u₂(t).
**WHY:** Undetermined coefficients works because differentiating polynomials/exponentials/sinusoids
stays within their family — the guess is closed under the equation's operations. Variation of
parameters is the deeper move: "what if the constants weren't constant?" — relax the constraint and
solve for exactly the freedom needed to absorb g(t). Same "reverse-engineer the derivative
bookkeeping" spirit as the integrating factor.
**Visualization:** Side-by-side recipe cards on the same g(t): the guess-table path (with a
"which row applies" indicator and the resonance t-bump) vs the always-works general formula,
ending with both landing on the exact same y_p curve.

#### 2.7 Forced oscillations & resonance (§2.6)
**What:** mx'' + cx' + kx = F₀cos(ωt). Undamped at ω = ω₀: unbounded growth (pure resonance);
damped: finite peak near ω₀ (practical resonance).
**WHY (why it blows up):** At ω = ω₀ the standard guess is already a homogeneous solution, so it
upgrades to t·A cos(ωt) — the same repeated-root logic as §2.3! The factor of t is why amplitude
grows linearly forever: every push is exactly in sync with the natural rhythm, adding energy that
never cancels. Constructive interference with yourself, forever. (Tacoma Narrows.)
**Visualization:** The §2.5 spring with a rhythmic driving-force arrow; sliders for ω (vs fixed
ω₀) and damping c; sweep ω to build the amplitude-vs-ω resonance curve live — sharp tall peak at
small c, broad hump at large c, and catastrophic off-screen growth at c=0, ω=ω₀. One of the
highest-payoff visualizations in the course.

### UNIT 3 — Systems of First-Order Linear ODEs (Lebl Ch. 3)

#### 3.1 Systems & converting higher-order to first-order (§3.1)
**What:** Any nth-order ODE rewrites as n first-order equations (x₁=y, x₂=y', ...). Systems also
arise directly (predator-prey, coupled circuits/springs).
**WHY:** A unifying reduction — one theory (first-order systems) covers all orders, because every
higher-order scalar equation *is* a first-order system in disguise.
**Visualization:** Animated "unfolding": y'' + ... splits into vector (y, y') with an arrow diagram
x₁' = x₂, x₂' = (solved equation) — the equation unrolling into coupled first-order pieces.

#### 3.2 Matrix review (§3.2)
**What:** Matrix algebra refresher bridging back to Math 3A.
**WHY:** Everything from here on is "linear algebra wearing a differential-equations costume";
students shaky on eigenvectors hit a wall here — which is why the review exists.
**Visualization:** 2×2 matrix-as-transformation: drag entries, watch the unit square/grid shear,
rotate, stretch live.

#### 3.3 Linear systems x' = Ax (§3.3)
**What:** Vector generalization of §2.1's theory; fundamental matrix solutions.
**WHY:** Superposition again, in vector space — "linear" gives the same structural guarantee in any
dimension. (Theory scaffolding; folds into §3.4/3.5 visualizations.)

#### 3.4 The Eigenvalue method — heart of Unit 3 (§3.4, §3.7)
**What:** Guess x = ve^(λt) → Av = λv. Each eigenpair gives a basis solution; repeated/complex
fixes mirror §2.3.
**WHY (eigenvectors are the straight-line solutions):** An eigenvector is a direction A doesn't
rotate — only stretches by λ. Start exactly on that direction and the flow can never push you off
it; you slide along it, scaling by e^(λt). Eigenvectors are the only directions where the swirling
flow degenerates into pure 1-D exponential motion — the straight lines hidden inside a curved
flow; every other solution is a blend. This explains (a) why e^(rt) was right in §2.2 (a 2nd-order
scalar ODE is secretly a 2D system), (b) why complex eigenvalues give spirals (no real invariant
direction — the flow never stops rotating), (c) why phase portraits look the way they do (the
eigenvector lines are the skeleton everything bends around).
**Visualization (FLAGSHIP of the whole unit):** Phase-plane canvas: full vector field of x' = Ax,
eigenvector directions as bold lines through the origin. Drag A's entries (or drag eigenvalues
directly on a complex-plane inset) and watch live: (1) eigenvector lines rotate/vanish (complex),
(2) dropped trajectories curve along the eigen-skeleton, (3) a classification badge
(node/saddle/spiral/center/degenerate) updating as eigenvalues cross regions. Matrix sliders +
complex-plane + phase plane, all three linked — the single richest "why" payoff of the course.

#### 3.5 Phase portraits — the taxonomy (§3.5)
**What:** Classification by eigenvalue type: node (real same-sign), saddle (real opposite-sign),
degenerate node (repeated), spiral (complex, α≠0), center (pure imaginary).
**WHY:** The 2D generalization of the 1D phase line; every named case is just "what pattern do the
eigenvector-guided trajectories trace" — a portrait gallery of the eigenvalue method's outputs,
not a list to memorize.
**Visualization:** Gallery/explorer built on §3.4's tool: preset buttons snap the matrix to
canonical examples; "free drag" morphs the phase portrait continuously between all cases —
one continuous family parametrized by eigenvalue location.

#### 3.6 Repeated eigenvalues (§3.7) & matrix exponential (§3.8)
**What:** Defective matrices need a generalized eigenvector: x₂ = (vt + w)e^(λt). e^(At) packages
the fundamental solution: x(t) = e^(At)x(0).
**WHY:** The vector version of the repeated-root t-fix. e^(At) is defined by the same power series
as e^x with matrix powers — "treat matrices like numbers when the algebra allows" is legitimate.
**Visualization:** Degenerate-node close-up: single eigenvector highlighted, generalized
eigenvector as a dashed guide, showing why degenerate nodes bend distinctively.

#### 3.7 Nonhomogeneous systems (§3.9)
**What:** x' = Ax + g(t) via matrix variation of parameters.
**WHY:** §2.6's idea lifted to vector form — new ideas are old ideas in higher dimensions.
(Lower visualization priority.)

### UNIT 4 — The Laplace Transform (Lebl Ch. 6)

#### 4.1 Definition & basic transforms (§6.1)
**What:** L{f(t)} = F(s) = ∫₀^∞ e^(−st) f(t) dt; build a table for common functions.
**WHY:** A "change of representation" turning *calculus operations* (differentiation, integration,
convolution) into *algebraic operations* (multiply by s, divide by s, multiply) — the same meta-idea
as logarithms turning × into +. Move to the world where the hard operation is easy, then move back.
**Visualization:** Two-world diagram: t-domain graph on the left, s-domain expression on the right,
animated L{·} arrow between; clicking presets (step, exponential, sine, ramp) animates both and
builds a "dictionary" of pairs — the table constructed, not memorized.

#### 4.2 Transforms of derivatives & solving IVPs (§6.2)
**What:** L{f'} = sF(s) − f(0); L{f''} = s²F(s) − sf(0) − f'(0). IVP → algebra in s → invert
(partial fractions).
**WHY:** The §4.1 payoff: differentiation becomes multiplication by s with the ICs baked in
automatically — the Laplace method solves the *entire IVP in one pass*, no separate
solve-for-constants step. The reason engineers reach for it for circuits and control.
**Visualization:** Three-panel pipeline (ODE+ICs in t-space → transformed algebra in s-space with
IC terms highlighted → solve for F(s), invert, graph f(t)); step through with a "next" button.

#### 4.3 Convolution (§6.3)
**What:** L⁻¹{F(s)G(s)} = (f∗g)(t) = ∫₀^t f(τ)g(t−τ) dτ.
**WHY:** "If I know the response to a single sharp kick, how does the system respond to arbitrary
force?" — treat the force as infinitely many tiny kicks and sum the delayed responses. Superposition
across time; the foundation of linear systems theory. Once you have the impulse response, you have
everything.
**Visualization:** "Sum of many small kicks" builder: a smooth forcing function approximated as
impulse spikes; each spike overlays a shifted, scaled copy of the impulse-response curve; summing
reconstructs the full output live.

#### 4.4 Dirac delta & impulse response (§6.4)
**What:** δ(t−a), L{δ(t−a)} = e^(−as); solving x'' + ... = δ gives the impulse response.
**WHY:** The limit of taller, narrower pulses of area 1 — "all the force in zero time." Laplace
handles this limit gracefully where ordinary calculus struggles — a genuine advantage for
impulsive/discontinuous forcing.
**Visualization:** "Pulse width" slider shrinking a unit-area rectangle toward the delta spike;
alongside, a spring responding to progressively sharper hits, converging to the clean impulse
response (decaying sinusoid starting at the kick).

#### 4.5 Discontinuous forcing — Heaviside step & shifts
**What:** u(t−a) and the second shift theorem for piecewise forcing ("step-function force applied
to a spring" — UCI's own flagged example).
**WHY:** Where Laplace's superiority is starkest: switching forces on/off mid-flight is clumsy with
undetermined coefficients (solve per-interval, match boundaries) but nearly automatic in s-domain
(multiply by e^(−as)).
**Visualization:** Spring with a force toggleable at a draggable time marker; displacement curve
updates live with a visible kink exactly at the toggle.

### UNIT 5 — Power Series Methods (Lebl Ch. 7)

#### 5.1 Power series review (§7.1)
**What:** Taylor series, radius of convergence, term-by-term differentiation, index shifting.
**WHY:** Scaffolding — series solutions require manipulating infinite sums like polynomials.
**Visualization:** Truncated-series-vs-true-function demo with a "number of terms" slider; watch
the polynomial hug the curve, and break down outside the radius of convergence.

#### 5.2 Series solutions (§7.2)
**What:** For non-constant coefficients (characteristic equation fails), assume y = Σaₙxⁿ,
substitute, derive a **recurrence relation** generating coefficients.
**WHY:** When you can't guess a closed form, use the most general ansatz and let the DE itself
dictate the coefficients one at a time. A fundamentally different *kind* of solving: not finding a
formula but building an algorithm that generates the answer term by term.
**Visualization:** "Coefficient factory": recurrence as a conveyor/domino chain; set a₀, a₁
(draggable), watch each coefficient computed and appended, partial-sum curve redrawing after each
term, converging to the true solution.

---

## 3. Student Pain Points (r/UCI, course reviews, RateMyProfessors)

1. **Laplace transforms are consistently the single hardest unit** (transform/inverse bookkeeping,
   partial-fraction matching, shift theorems). Series solutions second when covered.
2. **The textbook draws complaints** ("difficulty mostly comes from the poor textbook... few,
   poorly explained practice problems") — students lean on lecture notes and TA problem sets.
3. **Difficulty is highly professor-dependent** — "depends entirely on who you get." A consistent,
   professor-independent explanation tool has outsized value here.
4. **Math 3D "mashes together" prior courses** — gaps in integration technique or eigenvectors
   (Math 3A) resurface painfully in Unit 3.
5. **Procedural overload, not conceptual difficulty, is the recurring theme** — too many distinct
   recipes to keep straight under time pressure (which characteristic-equation case, which
   guess-table row, which Laplace entry). Strongly supports visualizations that unify "cases" into
   one continuously-parametrized experience (the complex-plane views) rather than checklists.
   UCI instructors' own notes agree: "don't memorize all the formulas."
6. **Systems/eigenvalue methods and 2nd-order existence-uniqueness flagged as hard by instructors
   themselves** (UCI resource page labels its handout "hard!").
7. **Comparative difficulty:** between 3A (more abstract) and 2E — but with a much higher volume of
   distinct techniques, and both prerequisites compound at once.

---

## 4. Design Implications for Interactive Visualizations

- **Make the complex plane the spine of the course, not a footnote.** "Root/eigenvalue location
  determines qualitative behavior" governs §2.2–2.3, §2.5, §2.7, §3.4–3.5. One well-built
  "draggable point on the complex plane linked to a live solution curve / phase portrait / spring
  animation" component, reused and re-skinned across units, does more pedagogical work than any
  other single visualization.
- **Show "cases" as one continuous family, not a memorized list.** Every 3-case presentation
  (real/repeated/complex; node/saddle/spiral/center; guess-table rows) should be one draggable
  parameter space with visible case boundaries.
- **Pair every abstract manipulation with a physical or geometric dual.** Springs and mixing tanks
  are the built-in anchors UCI instructors already lean on; lead with them.
- **Make the "reverse-engineer the product rule" trick visible** where it recurs (integrating
  factor §1.4, variation of parameters §2.6) — the same strategy taught twice under different names.
- **Prioritize Laplace and systems/eigenvalue units for the most polished builds** — hardest per
  students and instructors, and where good visualization replaces professor-quality variance.

---

## 5. Sources

- https://catalogue.uci.edu/allcourses/math/ — official course listing
- https://www.math.uci.edu/~ndonalds/math3d/math3d.html — current (Winter 2026) course page, Lebl text
- https://www.math.uci.edu/~ndonalds/math3d/springs/springs.html — UCI's own spring animations
- https://www.math.uci.edu/sites/math.uci.edu/files/syllabus/lower_division/3D_f12syllabus.pdf — suggested 30-lecture syllabus
- https://www.jirka.org/diffyqs/ — Lebl, Notes on Diffy Qs (current text)
- https://www.jirka.org/diffyqs/html/diffyqs.html — full table of contents
- https://www.math.uci.edu/~gpatrick/source/3ds212/class.html — historical (Zill era)
- https://www.math.uci.edu/~asgor/Math3DSpring2010/ — historical (Zill custom edition)
- https://www.math.uci.edu/~aaronc8/Sp2017Math3D.html — confirms Lebl by 2017
- https://www.reddit.com/r/UCI/comments/a8qjrb/ — what to review for Math 3D
- https://www.reddit.com/r/UCI/comments/edxomo/ — tips for Math 3D
- https://www.reddit.com/r/UCI/comments/dgjq4v/ — difficulty vs 3A/2E
- https://www.ratemyprofessors.com/professor/2731748 — instructor reviews
- https://www.coursicle.com/uci/courses/MATH/3D/ — 174 aggregated reviews
