# Project memory

## Product intent & audience

- Project: MIKO — animated face-tracking app: users' live facial expressions drive one of 19 characters in real time via camera.
- Core engine (pre-existing, stable): camera pipeline, MediaPipe face + pose tracking, renderer, `useMonkeyFilter` hook, 19 characters in three categories.
- Audience: general consumers, including non-technical users — AI explainer content is written in plain, friendly language for people who will actually use the app.
- App is now multi-page (user explicitly requested separate pages instead of one scrolling page).

## Brand personality & voice

- Playful, friendly, premium. Hero copy: "Your expressions. Their personality."
- Plain-language explanations of the AI for end users; honest framing (demonstration vs. future possibilities).
- Emphasizes privacy: everything runs on-device, nothing uploaded — stated explicitly on the AI Technology page.

## Visual design & UX direction

- Structure: real separate pages with hash routing (`#home`, `#ai-technology`, `#studio`, `#impact`); nav highlights active page; "Try MIKO" jumps to Play.
- Home: hero with floating Elephant/Panda/Bunny characters (smile on hover), CTAs, "Three simple steps" walkthrough.
- AI Technology (new dedicated page): four-stage plain-language flow (camera sees you → AI reads your face → expressions map to character → character responds live), on-device privacy statement, interactive expression demo, "Try it in the Studio" CTA.
- Play (Live Studio): dark premium backdrop, live camera stage, status pill states, 19-character selector, start/stop/capture/fullscreen/reset, motion smoothing, live expression meters, FPS + inference stats.
- Impact: four expandable application scenes.
- Navigation: floating glass pill nav, animated active indicator, mobile burger menu, "Try MIKO" always visible.

## Decisions, constraints & rationale

- App lives in `miko-animated-face` subfolder; root-level `npm` runs fail; local start via RUN-MIKO-WINDOWS.bat in that folder.
- Vitest config in its own file to avoid Vite 6 type clashes; `react()` plugin dropped from test config (plain TS tests).
- Do not modify the MIKO engine; UI built around it, verified by 5 existing tests.
- Routing implemented as lightweight hash-based pages (no router dependency added).
- Status: build passes, all 5 engine tests pass after multi-page restructure.

## Open questions & assumptions

- No `.bolt/prompt` exists yet; no explicit user global instructions recorded.
- Hash routing assumed sufficient; revisit if deep linking/real routes needed.
- Tests assumed to need no JSX transform; revisit if TSX tests are added.
- Preview panel pickup of the subfolder dev server not yet confirmed by user.