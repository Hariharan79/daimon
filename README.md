# daimon

Interactive math lessons in the style of 3Blue1Brown, covering UC Berkeley's Math 53 (multivariable calculus) and UC Irvine's Math 3D (differential equations). Each lesson is a scrollytelling page: the argument unfolds as you scroll, and every scene gives you something to drag, slide, or toggle. Formulas appear only after the idea that produces them.

Built with Next.js (fully static, no backend), a custom 2D canvas engine, React Three Fiber for the 3D scenes, KaTeX for typesetting, and Zustand for state. It also packages as a native macOS app with Tauri v2.

## Lessons

**Math 53: multivariable calculus (9 lessons)**

| # | Lesson | Core idea |
|---|---|---|
| 1 | Curves that move | Parametrization decouples shape from traversal; polar cell area `r dr dθ` |
| 2 | The geometry of multiplication | Dot product = projection; cross product = parallelogram area with a direction |
| 3 | Slicing surfaces | ∂f/∂x is the slope of a 1D slice; differentiability = "flat when zoomed" |
| 4 | Why steepest ascent | D_u f = \|∇f\|cosθ is maximized at θ=0 |
| 5 | The kissing curves | Lagrange multipliers: optimum = level curve tangent to constraint |
| 6 | Why the stretch factor | The Jacobian determinant is the area of the image parallelogram |
| 7 | Work along a path | Line integrals as a running dot product; conservative fields imply path independence |
| 8 | Spin and stretch | Curl as paddlewheel spin; divergence as inflation |
| 9 | The boundary tells all | Green's, Stokes', and Divergence as one meta-theorem: interior contributions cancel |

**Math 3D: differential equations (9 lessons)**

| # | Lesson | Core idea |
|---|---|---|
| 1 | The local rule | A DE is a local rule; slope fields; uniqueness means curves never cross |
| 2 | Reverse-engineering the product rule | Integrating factors make the left side collapse into (μy)′ |
| 3 | The phase line | Autonomous systems: read the whole story off a 1D diagram |
| 4 | Why e^rt | The characteristic equation; complex roots are rotation, which is oscillation |
| 5 | The spring knows algebra | The discriminant's cases ARE "oozes back vs. overshoots and rings" |
| 6 | Pushing in rhythm | Resonance as repeated-root logic; sweeping ω builds the amplitude curve live |
| 7 | Straight lines hidden in the swirl | Eigen-portraits (flagship): linked matrix ⇄ eigenvalues ⇄ phase portrait |
| 8 | The two worlds | Laplace transforms: calculus becomes algebra in the s-domain |
| 9 | The coefficient factory | Series solutions: the DE dictates coefficients via recurrence |

## Development

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm test         # vitest suite
pnpm check:katex  # validates every KaTeX prop in the lesson content
pnpm check:routes # boots the static export and walks every route headlessly
pnpm build        # static export to out/
```

## Run as a Mac app

daimon packages as a local macOS `.app` with Tauri. It is meant as a personal tool you keep in `/Applications`, not an App Store distribution.

```bash
export PATH="$HOME/.cargo/bin:$PATH"
pnpm tauri build
```

The built app lands in `build/daimon.app`. It is unsigned, so on another machine Gatekeeper may require right-clicking the app and choosing **Open** the first time.

## License

[MIT](LICENSE)
