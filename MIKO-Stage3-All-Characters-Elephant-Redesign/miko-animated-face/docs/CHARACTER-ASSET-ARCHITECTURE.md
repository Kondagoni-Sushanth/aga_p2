# MIKO character asset architecture

## Current implementation

The current renderer is a layered Canvas renderer. It already separates several drawing responsibilities (character silhouette, species details, face patch, brows, eyes, mouth, tears and tracked body), while one shared `FaceExpression` stream drives the live facial animation. This is a useful foundation, but the artwork is still procedurally drawn in TypeScript rather than loaded as independent transparent image assets.

## Target asset layout

The next asset-library iteration should use one folder per character and transparent, independently editable layers:

```text
public/characters/
  monkey/
    metadata.json
    head-base.png
    ears.png
    eyes-open.png
    eyelids.png
    eyebrows.png
    mouth-neutral.png
    mouth-open.png
    mouth-smile.png
    mouth-frown.png
    details.png
  elephant/ ...
  panda/ ...
  bunny/ ...
  cat/ ...
  puppy/ ...
  lion/ ...
  fruits-veg/ ...
  fantasy/ ...
```

## Runtime layering order

1. Rear accessories / ears
2. Head base and species-specific details
3. Eye sockets and eye whites
4. Pupils and eyelids (blink and gaze)
5. Eyebrows (raise / frown)
6. Mouth interior, teeth and tongue (jaw / smile / pucker)
7. Front accessories and effects

Each character should define its own anchor points and proportions. The shared tracking engine should output normalized expression values; each character rig maps those values to its own layer transforms. This keeps tracking consistent without forcing all characters to share the same face shape.

## Implementation sequence

- Stage 1 (this update): correct the requested round head proportions for elephant, panda and bunny only; preserve all other character silhouettes. Document the asset contract and layer order.
- Stage 2: add the character manifest/loader and migrate the first three characters (elephant, panda, bunny) to layered transparent assets.
- Stage 3: migrate remaining animals, fruit/vegetable and fantasy characters; keep per-character anchor maps.
- Stage 4: validate each character with camera fixtures and expression scenarios (neutral, blink, smile, jaw-open, frown, pucker), then body/arm pose scenarios.

## Important scope note

This update does not claim that all 19 characters have already been converted to separate PNG/SVG assets. The existing Canvas renderer remains active until each character's layered artwork and rig are available and tested.
