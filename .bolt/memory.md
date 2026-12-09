# Project memory

## Product intent & audience

- Project: MIKO — an animated face-tracking app: users' live facial expressions drive one of 19 characters in real time via camera.
- Core engine (pre-existing, treated as stable): camera pipeline, MediaPipe face + pose tracking, renderer, `useMonkeyFilter` hook, 19 characters grouped in three categories.
- Audience: general consumers; demo/presentation oriented (some content framed as "demonstration" of AI pipeline).

## Brand personality & voice

- Playful, friendly, premium. Hero copy: "Your expressions. Their personality."
- Honest framing: AI pipeline pages label themselves as demonstration; future uses labelled as possibilities.

## Visual design & UX direction

- Home: hero with floating Elephant/Panda/Bunny characters that smile on hover; CTAs "Try MIKO" / "See the magic"; four-feature strip.
- How to use: three clickable step cards with animated character demo.
- AI Magic: four-stage pipeline (Camera sees → AI understands → Mapping → Responds), you-to-character transformation scene with pulsing AI node, six clickable expression choices.
- Play (Live Studio): dark premium backdrop, live camera stage, status pill states (Ready / Starting / Tracking Active / Find Your Face / Camera Unavailable), character selector (19, three categories), start/stop/capture/fullscreen/reset controls, motion smoothing, live expression meters, FPS + inference stats.
- Impact: four expandable scenes.
- Navigation: floating glass pill nav, compacts on scroll, animated active indicator, mobile burger menu; "Try MIKO" always visible.
- Interaction pattern: one camera stream, one tracking loop, resources cleaned up on stop.

## Decisions, constraints & rationale

- App lives in `miko-animated-face` subfolder; root-level `npm` runs are errors. Local start via RUN-MIKO-WINDOWS.bat in that folder.
- Vitest config split into its own file to avoid Vite 6 type clashes with the production build type-check; `react()` plugin dropped from test config (tests are plain TS, no JSX).
- Do not modify the MIKO engine; UI is built around it. Engine verified by 5 existing tests.
- Status: production TypeScript build succeeds, all engine tests pass; UI pages (Home, How to use, AI Magic, Play, Impact, Nav) implemented.

## Open questions & assumptions

- No `.bolt/prompt` exists yet; no explicit user global instructions recorded.
- Assumed tests run without JSX transform needs; revisit if TSX tests are added.
- Preview panel pickup of the subfolder dev server not yet confirmed by user.