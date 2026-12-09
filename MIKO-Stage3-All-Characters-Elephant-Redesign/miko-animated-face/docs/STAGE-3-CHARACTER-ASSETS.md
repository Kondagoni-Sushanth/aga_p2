# MIKO Stage 3 — character identity and rig completion

## Completed in this package

- Replaced the round elephant head with a purpose-built elephant silhouette: a high domed forehead, broad fan-shaped ears, tapered cheek/jaw profile and a separate animated trunk. The elephant's silhouette is no longer a circular head.
- Added an individually authored transparent SVG head-base for each of the 19 selectable characters. The SVGs use different silhouettes and species/food/fantasy-specific details rather than recolouring a single monkey head.
- Added per-character metadata and a manifest. The asset checker now verifies all 19 head assets and metadata files.
- Kept eyes, blinking eyelids, pupils, brows, mouth cavity, teeth and tongue as independent live Canvas drawing passes. They are separate from the static SVG artwork, so the shared MediaPipe expression stream can animate them continuously.
- Expanded the independent rig table with per-character eye position, eye scale, brow position/scale, mouth position and mouth scale.
- Kept a procedural fallback for each character while its SVG loads or if an asset fails.
- Retained body/arm tracking: shoulders, elbows and wrists drive a simple character-coloured upper body and arms. This is pose-landmark tracking, not individual finger tracking.

## What is not claimed as complete

- Speech-audio/phoneme lip-sync is not implemented. Mouth animation still follows facial jaw and expression blendshapes from the webcam.
- Full hand/finger articulation is not implemented; the current pose model tracks arm joints and wrists.
- Visual quality and alignment still require real-webcam acceptance testing on the target PC, with each of the 19 characters checked for neutral, blink, smile, frown and open-jaw expressions.
- The SVGs are editable transparent head artwork. Eye/eyelid/brow/mouth motion is rendered as separate Canvas layers, not as separate PNG/SVG files for every moving part.

## Local verification

```powershell
npm install
npm run setup:assets
npm run check:assets
npm test
npm run build
npm run dev
```

The asset checker verifies all 19 character SVGs. `npm run setup:assets` downloads the local MediaPipe models and WASM files. A successful TypeScript build and unit test run do not replace real webcam testing.
