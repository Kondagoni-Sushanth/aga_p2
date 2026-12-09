# MIKO Animated Face Studio — Option B

A local-first browser application that places one of **19 distinct animated 2D character heads** over the user's live face. Each character has its own transparent SVG head artwork and facial rig. Live eyes, eyelids, brows and mouth are rendered as separate animated Canvas layers. The face overlay is head-only; a simple upper-body/arm layer can also be drawn when pose tracking is enabled.

The original webcam scene remains visible behind the face filter. That means the person's real body/clothes and room/background remain in the preview, while the selected character head replaces the visible facial area. This matches a Snapchat-style face lens. The app does not remove or replace the camera background.

## What is animated

- Head position, size and roll follow the detected face.
- Head width is adjusted slightly during yaw to suggest a side turn.
- Left and right eyes blink independently.
- Eye pupils shift using iris landmarks.
- Eyebrows raise/lower in response to blendshape signals.
- The mouth opens continuously with jaw movement, changes width with smiles, narrows for puckering/funnelling, and changes corner curvature for frowns.
- Teeth and tongue appear as the mouth opens.
- A small tear animation is used as an optional visual cue when a combination of visible frown, brow-down and eye-squint movements is strong. This is only an approximation from facial movements, not an emotion or crying detector.

## Technology

- React 18 + Vite 6 + TypeScript
- `@mediapipe/tasks-vision` 0.10.21
- MediaPipe Face Landmarker in VIDEO mode, one face, blendshape output enabled; Pose Landmarker for upper-body arm movement
- Canvas 2D renderer (no Three.js/WebGL required)
- Local WASM and model assets; no remote inference or upload endpoint

The Face Landmarker API provides 478 normalized facial landmarks, 52 blendshape coefficients and optional facial transformation matrices. This project uses landmarks and blendshape coefficients to animate the 2D character. The actual renderer is local Canvas 2D.

## Requirements

- Windows 10/11, macOS or Linux
- Node.js 20+ (Node.js 22 LTS recommended)
- npm 10+
- Webcam
- Chrome or Edge recommended

## Run on Windows

1. Extract the ZIP.
2. Open the extracted `miko-animated-face` folder.
3. Double-click `RUN-MIKO-WINDOWS.bat`.
4. On first run, the script installs npm packages, prepares the MediaPipe WASM/model assets, checks them and starts Vite.
5. Open `http://localhost:5173` in Chrome or Edge.
6. Click **Start camera** and allow camera permission.

First run requires internet for `npm install` and one-time MediaPipe asset preparation. After the dependencies and assets have been prepared, the application runtime uses local resources and can be tested offline on `localhost`.

## Manual commands

```powershell
node -v
npm -v
npm install
npm run setup:assets
npm run check:assets
npm test
npm run build
npm run dev
```

Open `http://localhost:5173`.

## Face and camera behavior

- The camera starts only after an explicit click.
- No microphone permission is requested.
- One face is tracked at a time.
- The preview uses the full live camera frame with the selected character head over the face. The camera body and background remain visible; the monkey asset itself has no body.
- Both the video and the overlay are mirrored together for a familiar selfie preview. The capture button saves the full filtered camera frame.
- Clicking Stop releases camera tracks and closes the Face Landmarker.
- Camera frames and landmarks are processed in the browser. The app does not upload video, images or landmarks.
- There is no database, user account, analytics SDK or remote inference endpoint.

## Expression mapping

| MediaPipe signal | Monkey animation |
|---|---|
| `jawOpen` | Continuous mouth opening |
| `mouthSmileLeft/Right` | Smile curvature and mouth width |
| `mouthFrownLeft/Right` | Downturned mouth corners and tear cue |
| `eyeBlinkLeft/Right` | Independent eyelid closing |
| `eyeWideLeft/Right` | Wider eyes |
| `eyeSquintLeft/Right` | Squinting |
| `browInnerUp`, `browOuterUpLeft/Right` | Eyebrow raising |
| `browDownLeft/Right` | Eyebrow lowering |
| Iris landmarks 468–477 | Pupil gaze movement |
| Face oval + eye corners | Head position, size and roll |

Left/right blendshape categories refer to the subject's face. This implementation runs inference on the raw unmirrored video and mirrors the video/canvas together in CSS, so the drawing maps subject-left to the positive local X side before the display mirror.

## Important limitations

- The first Option B release uses a procedural Canvas 2D cartoon face rather than a raster/PNG image sequence. Its features are independent drawing layers, allowing continuous expression changes without needing hundreds of pre-rendered images.
- Head yaw/pitch are approximated from facial geometry; the first release does not perform full 3D depth occlusion. Strong profile turns may look less natural than a native AR lens.
- A face tracker measures visible movements; it does not determine a person's actual internal emotional state. Tears are an optional effect driven by a heuristic combination of visible facial movement and can be false-positive/false-negative.
- This is not phoneme-accurate lip-sync. It follows visible jaw/mouth movement from the camera.
- Performance depends on camera, CPU/GPU, lighting and browser. The requested 30 FPS is a target, not a guarantee.
- Browser camera permission requires `localhost` or HTTPS.
- This development environment did not expose a physical webcam. Complete the local webcam acceptance checklist before deployment.

## Project layout

```text
miko-animated-face/
├── public/
│   ├── mediapipe/wasm/       # populated by setup:assets
│   └── models/               # populated by setup:assets
├── scripts/
│   ├── setup-assets.mjs
│   └── check-assets.mjs
├── src/
│   ├── engine/
│   │   ├── faceGeometry.ts
│   │   └── MonkeyFaceRenderer.ts
│   ├── hooks/useMonkeyFilter.ts
│   ├── services/
│   │   ├── CameraService.ts
│   │   └── FaceLandmarkerService.ts
│   ├── types/face.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── styles.css
├── tests/faceEngine.test.ts
├── docs/
├── RUN-MIKO-WINDOWS.bat
├── package.json
└── README.md
```

## Multi-character face gallery (19 filters)

The studio now includes three selectable galleries: Animals (Monkey, Elephant, Cat, Puppy, Panda, Lion, Bunny), Fruits & Vegetables (Tomato, Strawberry, Pineapple, Broccoli, Orange, Avocado), and Fantasy (Alien, Dinosaur, Monster, Robot, Ghost, Baby Dragon). Select a face before or during camera use; the same local MediaPipe tracking and expression signals drive the selected head-only overlay. The elephant has a dedicated broad-ear head and trunk rendering path. The other new filters currently share the common expression rig with character-specific silhouettes, colors and decorative features; they are stylized procedural filters rather than individually hand-painted production-grade assets.

### Run on Windows

1. Install Node.js 20 or newer.
2. Extract the ZIP.
3. Open the extracted `miko-animated-face` folder in PowerShell.
4. Run `npm install` once.
5. Run `npm run setup:assets` once to fetch the local Face + Pose models and WASM assets.
6. Run `npm run dev` whenever you want to launch the studio, then open `http://localhost:5173`.
7. Allow camera permission, then select a character from the gallery. Keep your shoulders and wrists inside the camera frame for arm tracking.

Run `npm test` and `npm run build` when validating changes or preparing a release. Webcam access works on localhost; the camera is processed locally in the browser.


## Fix: `ERR_MODULE_NOT_FOUND` for `vitest`

The Vite configuration imports `defineConfig` from `vitest/config`. Therefore Vitest must be installed as a development dependency. From this project folder, run:

```powershell
npm install --include=dev
npm run dev
```

If the error remains, close the dev server and reinstall cleanly (this removes only generated dependencies and the npm lockfile, not your source code):

```powershell
Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue
Remove-Item -Force package-lock.json -ErrorAction SilentlyContinue
npm install --include=dev
npm run dev
```

Do not use `npm install --omit=dev` or production-only installation while running the Vite development server.


## Dependency installation note (Windows)

The MediaPipe Tasks Vision JavaScript package is pinned to `0.10.21`.
The previously specified `0.10.22` is not published on the npm registry, which causes
`npm install` to fail with `ETARGET`.

If installation was previously attempted, open PowerShell in this project folder and run:

```powershell
npm install --include=dev
npm run setup:assets
npm run check:assets
npm run dev
```

If `node_modules` does not exist, you can skip deleting it. That message only means
there is no existing dependency folder to remove.

## Face + upper-body character mode (updated)

The character renderer now draws a character-coloured torso and arms over the live camera view. MediaPipe Pose Landmarker tracks shoulders, elbows, wrists and hips; arm joints follow those landmarks so raising/lowering a hand moves the corresponding character arm. The face renderer retains character-specific head silhouettes and expression-driven eyes, brows and mouth. The elephant has broad ears and a longer curved trunk based on the supplied reference.

Run `npm run setup:assets` after installing dependencies to download both local models (Face Landmarker and Pose Landmarker Lite) and copy the WASM runtime. `npm run check:assets` verifies both models.

**Limitations:** this is an upper-body pose-following overlay, not a fully rigged, independent cartoon body with separate skeletal proportions. It uses the user's visible shoulder/elbow/wrist positions to position the stylized torso and arms. Hands are rendered as simple mitt shapes; individual finger articulation is not tracked. Face-based mouth movement follows visible jaw motion, not audio phonemes. Real webcam validation must be done on the target laptop.


## Stage 2 character assets

Elephant, Panda and Bunny now load transparent SVG head artwork from `public/characters/`. Their live facial expressions remain separate animated Canvas layers. All 19 facial anchor rigs are centralized in `src/engine/characterRigs.ts`. See `docs/STAGE-2-ASSET-MIGRATION.md` for implemented scope and remaining work.


## Character asset update (Stage 3)

All 19 selectable characters now have unique transparent SVG head artwork and independent facial rig proportions. The elephant uses a tall, tapered head with broad fan ears and a separately animated trunk; it is no longer a round face. Facial motion remains live Canvas layers driven by MediaPipe blendshapes. Arm movement follows pose landmarks; speech-audio lip-sync and finger-level hand articulation are not included in this build. See `docs/STAGE-3-CHARACTER-ASSETS.md`.
