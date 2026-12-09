# MIKO Stage 2 — layered character asset migration

## Implemented in this package

- Added transparent SVG head-base artwork for Elephant, Panda and Bunny.
- Elephant artwork includes broad ears and a rounded head; the trunk remains a separate animated canvas layer.
- Panda artwork includes its own round head, ears and dark eye patches.
- Bunny artwork includes a round head and two long ears with pink inner-ear details.
- Added per-character metadata with normalized facial anchors and declared animation layers.
- Added a character manifest that records which characters have migrated artwork and which still use the procedural fallback.
- Moved normalized facial anchors for all 19 characters into `src/engine/characterRigs.ts`.
- Shared live tracking still drives the independent Canvas eye, eyelid/blink, eyebrow, mouth and tear drawing layers.

## Runtime behavior

The renderer asynchronously loads `/characters/{id}/head-base.svg`. While an asset is loading, the existing procedural renderer remains as a fallback. This avoids a blank character during initial load or if an asset request fails. Once loaded, the transparent artwork is used as the head base; expression layers continue to animate over it.

## Remaining work

- Replace the procedural fallback artwork for the other 16 characters with individually illustrated transparent SVG/PNG assets.
- Split character-specific eye whites, pupils, eyelids, eyebrows, mouth interior, teeth and tongue into separately editable artwork where useful. At present these are separate animated Canvas drawing passes, not separate image files.
- Add rig-specific mouth geometry/viseme shapes and audio-driven lip synchronization. Current mouth motion is driven by face blendshapes (jaw opening/smile), not speech audio.
- Add automated browser visual fixtures and test each character with neutral, blink, smile, frown and jaw-open scenarios.
- Verify camera, pose and hand gesture behavior on a real webcam. Current pose integration follows body landmarks; it is not a full finger/hand rig.

## Validation honesty

This package was edited from the supplied Stage 1 ZIP. A fresh dependency install and full TypeScript/Vite build were not run in this environment. Run the commands in `docs/TESTING.md` locally and report any errors before treating this as production-ready.
