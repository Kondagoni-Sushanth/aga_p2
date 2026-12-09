# MIKO Option B Architecture

## Runtime data flow

```text
Webcam stream
  -> hidden-in-DOM? No: visible camera preview element
  -> MediaPipe Face Landmarker (local WASM + local model)
  -> 478 landmarks + 52 facial blendshape scores
  -> landmark smoothing + object-fit-cover coordinate mapping
  -> expression mapper
  -> MonkeyFaceRenderer (Canvas 2D)
  -> animated face-only head overlay over the original camera scene
```

## Layer separation

- `CameraService`: explicit camera permission, stream lifecycle and cleanup.
- `FaceLandmarkerService`: local model/WASM initialization with GPU then CPU fallback.
- `faceGeometry.ts`: expression coefficient normalization, landmark smoothing, camera crop mapping and head pose estimation.
- `MonkeyFaceRenderer`: independent Canvas 2D drawing layers for ears, head, face patch, brows, eyes, nose, muzzle, mouth, tongue, teeth and tears.
- `useMonkeyFilter`: owns camera/model/frame lifecycle and passes tracking output to the renderer.
- `App.tsx`: presentation, camera controls, smoothing and diagnostics.

## Character animation details

The character is drawn in normalized local coordinates relative to the tracked face bounds. On every tracking update, the renderer positions, scales and rotates the head. The face features are drawn as separate operations and receive continuous MediaPipe values; the renderer does not switch between a small number of static expression images.

- Eye height is controlled by the corresponding blink coefficient.
- Pupil offsets are calculated from the eye iris landmarks.
- Eyebrow curve positions respond to brow raise/down coefficients.
- Mouth cavity height responds to `jawOpen`.
- Mouth width/corner curvature responds to smile, frown, stretch, pucker and funnel coefficients.
- Tongue and teeth are drawn conditionally as the mouth opens.

## Coordinate convention

Face Landmarker processes the unmirrored camera frame. Video and canvas elements are mirrored together using CSS, preserving pixel alignment. The canvas renderer maps normalized landmark coordinates through the same `object-fit: cover` transform as the video. Subject-left/right blendshape mapping is handled before the CSS mirror.

## Privacy

The application has no network inference, upload endpoint, telemetry, analytics, user profile or database. The first-time setup downloads the runtime dependencies and model; the app uses only local paths after setup. Camera tracks and the Face Landmarker are closed when Stop is selected or the component unmounts.


## Character-specific artwork

Each selectable filter is rendered with its own head silhouette and identifying details (for example cat ears, puppy floppy ears, lion mane, tomato lobes and leaves, strawberry heart shape and seeds, pineapple crown, avocado pit, robot shell, ghost contour, dinosaur/dragon crests). Shared tracking drives the eyes, brows and mouth, but the base head is no longer a recoloured monkey head. The original camera body/background remain visible because only the face overlay is drawn.
