# MIKO Option B Testing

## Automated tests

Run:

```powershell
npm test
npm run build
```

The unit suite checks face bounds/crop mapping, invalid input handling, expression normalization, blink/jaw/smile mapping and landmark smoothing.

## Local webcam acceptance checklist

- [ ] App loads at `http://localhost:5173`.
- [ ] Camera is not requested before clicking Start.
- [ ] Camera permission is requested only after Start.
- [ ] Live camera preview shows the user's normal scene, including body/background.
- [ ] Selected character head appears on the user's face only; no monkey body/neck/clothes are rendered.
- [ ] Head tracks movement left/right/up/down and changes scale with distance.
- [ ] Head roll follows head tilt.
- [ ] Left and right blinks can be tested independently.
- [ ] Eyes widen and squint.
- [ ] Pupils move with gaze.
- [ ] Eyebrows raise/lower.
- [ ] Mouth responds continuously to jaw opening and closing.
- [ ] Smile widens and curves the mouth.
- [ ] Pucker/funnel narrows the mouth.
- [ ] Frown lowers mouth corners.
- [ ] Tear effect can appear from the configured visible-expression heuristic; verify whether it feels too sensitive.
- [ ] Camera Stop releases the camera indicator/light and clears the overlay.
- [ ] Camera permission denial, unavailable camera and camera-in-use errors are understandable.
- [ ] App runs after asset setup with internet disconnected.
- [ ] Capture saves the mirrored full camera frame with the selected character filter.

## Lighting/pose matrix

Test daylight, indoor light, low light, mild yaw both directions, pitch up/down, roll both directions, quick expressions, and temporary face loss/recovery.

A successful mock/unit test does not prove real-camera accuracy. Record the actual browser/device and result for each manual check.

## Multi-character asset checks

- [ ] `npm run check:assets` confirms 19 unique SVG head assets and metadata files.
- [ ] Test elephant: its silhouette is tapered with broad fan ears, not circular; the trunk bends with expression changes.
- [ ] Test all 19 characters for correct silhouette and facial anchor alignment.
- [ ] Verify upper-body arms follow shoulder, elbow and wrist movement. Finger articulation and audio/phoneme lip-sync are not part of this build.
