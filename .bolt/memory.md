# Project memory

## Product intent & audience

- Project: MIKO — animated face-tracking app: users' live facial expressions drive one of 19 characters in real time via camera.
- Core engine (pre-existing, stable): camera pipeline, MediaPipe face + pose tracking, renderer, `useMonkeyFilter` hook, 19 characters in three categories.
- Audience: general consumers, including non-technical users; AI explainer content also targets students learning how the AI works — plain, friendly language plus interactive/visual learning.
- App is multi-page (user explicitly requested separate pages instead of one scrolling page).

## Brand personality & voice

- Playful, friendly, premium. Hero copy: "Your expressions. Their personality."
- Plain-language AI explanations; honest framing (demonstration vs. future possibilities).
- Emphasizes on-device privacy (nothing uploaded) — stated explicitly on the AI Technology page.

## Visual design & UX direction

- Structure: separate pages with hash routing (`#home`, `#ai-technology`, `#studio`, `#impact`); nav highlights active page; "Try MIKO" jumps to Play.
- Home: hero with floating Elephant/Panda/Bunny characters (smile on hover), CTAs, "Three simple steps" walkthrough.
- AI Technology page (reordered per user): the interactive demo section "From your face to a living character" now comes FIRST so visitors engage before reading; "Try it in the Studio" CTA at top. Later sections: four-stage plain-language flow, each step paired with a real photograph of a child making an expression; on-device privacy statement.
- New "How the AI traces your face" visualization: animated face-dots component with tracking dots, connecting mesh lines, and moving scan line; beside it three short points (dots on face → lines form mesh → mesh drives character).
- User preference: interactive examples before/alongside content, especially for students — learners engage first, then read; favor real imagery over text-only sections.
- Play (Live Studio): dark premium backdrop, live camera stage, status pill states, 19-character selector, start/stop/capture/fullscreen/reset, motion smoothing, live expression meters, FPS + inference stats.
- Impact: four expandable application scenes.
- Navigation: floating glass pill nav, animated active indicator, mobile burger menu, "Try MIKO" always visible.

## Decisions, constraints & rationale

- App lives in `miko-animated-face` subfolder; root-level `npm` runs fail; local start via RUN-MIKO-WINDOWS.bat in that folder.
- Vitest config in its own file to avoid Vite 6 type clashes; `react()` plugin dropped from test config (plain TS tests).
- Do not modify the MIKO engine; UI built around it, verified by 5 existing tests.
- Routing implemented as lightweight hash-based pages (no router dependency added).
- New components follow engine boundary: face-dots viz and demo are pure UI, no engine changes.
- Status: build passes, all 5 engine tests pass after multi-page restructure and AI-page rework.

## Open questions & assumptions

- No `.bolt/prompt` exists yet; no explicit user global instructions recorded.
- Hash routing assumed sufficient; revisit if deep linking/real routes needed.
- Tests assumed to need no JSX transform; revisit if TSX tests are added.
- Live camera studio unverified in-browser (no webcam); user asked to confirm Play page works.
- Preview panel pickup of the subfolder dev server not yet confirmed by user.
- User hasn't yet reviewed the reordered AI page / face-dots viz; further tweaks likely.