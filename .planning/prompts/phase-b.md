TASK: Phase B of "The Why Axis" — the lesson framework, course navigation, and home experience. Phase A (colors/easing/engine/stores/ui primitives/AppShell/demo) is complete and committed; build on top of it, reusing its components and conventions. Read `.planning/DESIGN.md` §4 (lesson experience), §5 (personalization), §7 (content plan — the two course tables define every lesson slug/title), and skim Phase A code in src/lib, src/state, src/components before writing anything.

DELIVERABLES:

1. `src/content/types.ts` + `src/content/courses.ts` — the content model and registry:
   - `LessonSection { id: string; title: string; body: ReactNode | (() => ReactNode); sceneId?: string }`
   - `Lesson { slug; title; tagline; marquee?: boolean; order; sections: LessonSection[]; scenes: Record<string, ComponentType<SceneProps>> }` where `SceneProps = { active: boolean }` (scenes read settings from the store themselves).
   - `Course { id: 'math53' | 'math3d'; title; institution; blurb; accentColor; lessons: Lesson[] }`
   - Registry populated from the DESIGN §7 tables: math53 = 9 lessons, math3d = 9 lessons, with correct slugs, titles, taglines, marquee flags. Each lesson gets a placeholder content file for now (see #2) — Phases C/D will replace placeholder sections/scenes.

2. `src/content/math53/*.tsx` and `src/content/math3d/*.tsx` — one file per lesson slug exporting its `Lesson`. For now each has 3 placeholder sections (intro / why / playground) with a paragraph of real teaser text drawn from the DESIGN §7 "Core WHY" column (write it as engaging 3b1b-style prose, direct address, not lorem ipsum) and one shared `PlaceholderScene` (animated: the lesson title written on with WriteOnEquation-style stagger over a subtle animated grid using the engine) so every route is fully navigable and animated today.

3. `src/components/layout/LessonShell.tsx` — the scrollytelling lesson experience:
   - Desktop (lg+): two-column — left: scrolling narrative sections (max-w prose); right: sticky scene panel (fills remaining width, aspect ~4:3 max-h-[80vh]) rendering the ACTIVE section's scene (sceneId), crossfading between scenes with smooth() timing. Sections activate via IntersectionObserver at ~40% viewport.
   - Mobile: scenes render inline inside their section.
   - Top: lesson header (course crumb, title, tagline, marquee ⭐ badge, progress dots for sections).
   - Scroll marks sections seen (progress store); bottom: "Got it — mark lesson complete" button (accent, checkmark when done) + prev/next lesson nav cards.
   - Respect fontScale (apply as CSS var multiplier on the prose) and reducedMotion (no crossfade).

4. Routes:
   - `src/app/[course]/page.tsx` — course overview: course title/institution/blurb, lesson list as cards (number, title, tagline, marquee star, per-lesson progress state: not started / in progress (n/N sections) / complete ✓). generateStaticParams for math53|math3d. Replace the Phase A placeholder /math53 and /math3d routes with this dynamic route (delete the old ones).
   - `src/app/[course]/[lesson]/page.tsx` — renders LessonShell. generateStaticParams over the registry.
   - 404 handling via notFound() for unknown slugs.

5. `src/app/page.tsx` — home page, replace scaffold content entirely:
   - Hero: "The Why Axis" wordmark large, subtitle "See why the math is true — not just that it is.", an ambient animated background canvas (sparse drifting vector-field particles using engine + colormap, very subtle, paused under reduced motion).
   - "Continue where you left off" card if progress store has lastVisited (client component).
   - Two course cards (Math 53 / Berkeley, Math 3D / UC Irvine) with lesson counts + overall progress bars + accent colors (BLUE for math53, TEAL for math3d).
   - A short "How this works" strip: three items (Why-first · Touch everything · Make it yours) with one sentence each.
   - Footer: "Inspired by the pedagogy of 3Blue1Brown. Not affiliated. Curricula mapped from UC Berkeley Math 53 & UC Irvine Math 3D."

6. `src/app/settings/page.tsx` — full settings page reusing the SettingsDrawer controls (shared component), plus a "Reset all progress" (confirm) and a live preview scene reacting to the settings.

CONSTRAINTS: TypeScript strict; no new runtime deps; reuse Phase A primitives everywhere (Katex, WhyCallout, Slider, engine, stores); no hardcoded hexes (palette/CSS vars); files ≤ ~400 lines; keep every existing test passing; do NOT modify .planning/.

VERIFY: `pnpm build` (all 20+ routes should statically generate), `pnpm lint`, `pnpm test` all pass. Fix all failures yourself. No commits.
