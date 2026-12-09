export interface CharacterRig {
  eyeX: number;
  eyeY: number;
  browY: number;
  mouthY: number;
  /** Per-character proportions keep the shared tracking signals from forcing one face shape. */
  eyeScale: number;
  browScale: number;
  mouthScale: number;
}

/** Independent normalized facial rigs. Shared MediaPipe signals drive each character's own geometry. */
export const CHARACTER_RIGS: Record<string, CharacterRig> = {
  monkey:     { eyeX:.205, eyeY:-.145, browY:-.285, mouthY:.340, eyeScale:1.00, browScale:1.00, mouthScale:1.00 },
  elephant:   { eyeX:.235, eyeY:-.205, browY:-.335, mouthY:.365, eyeScale:1.08, browScale:1.05, mouthScale:1.12 },
  cat:        { eyeX:.205, eyeY:-.165, browY:-.305, mouthY:.345, eyeScale:.92, browScale:.90, mouthScale:.82 },
  puppy:      { eyeX:.205, eyeY:-.155, browY:-.295, mouthY:.350, eyeScale:1.04, browScale:1.00, mouthScale:1.08 },
  panda:      { eyeX:.205, eyeY:-.155, browY:-.295, mouthY:.350, eyeScale:1.10, browScale:.92, mouthScale:.95 },
  lion:       { eyeX:.205, eyeY:-.135, browY:-.275, mouthY:.355, eyeScale:1.02, browScale:1.12, mouthScale:1.18 },
  bunny:      { eyeX:.195, eyeY:-.165, browY:-.305, mouthY:.355, eyeScale:.92, browScale:.90, mouthScale:.82 },
  tomato:     { eyeX:.205, eyeY:-.145, browY:-.285, mouthY:.340, eyeScale:1.00, browScale:1.00, mouthScale:1.00 },
  strawberry: { eyeX:.205, eyeY:-.155, browY:-.295, mouthY:.350, eyeScale:.96, browScale:.94, mouthScale:.92 },
  pineapple:  { eyeX:.205, eyeY:-.145, browY:-.285, mouthY:.345, eyeScale:.92, browScale:.90, mouthScale:.90 },
  broccoli:   { eyeX:.205, eyeY:-.135, browY:-.275, mouthY:.355, eyeScale:1.04, browScale:1.02, mouthScale:1.04 },
  orange:     { eyeX:.205, eyeY:-.145, browY:-.285, mouthY:.350, eyeScale:1.00, browScale:1.00, mouthScale:1.00 },
  avocado:    { eyeX:.195, eyeY:-.165, browY:-.305, mouthY:.355, eyeScale:.96, browScale:.94, mouthScale:.94 },
  alien:      { eyeX:.225, eyeY:-.165, browY:-.305, mouthY:.350, eyeScale:1.24, browScale:1.05, mouthScale:.92 },
  dinosaur:   { eyeX:.205, eyeY:-.135, browY:-.275, mouthY:.365, eyeScale:1.00, browScale:1.00, mouthScale:1.20 },
  monster:    { eyeX:.235, eyeY:-.155, browY:-.295, mouthY:.355, eyeScale:1.16, browScale:1.10, mouthScale:1.24 },
  robot:      { eyeX:.205, eyeY:-.145, browY:-.285, mouthY:.345, eyeScale:1.04, browScale:.90, mouthScale:1.08 },
  ghost:      { eyeX:.205, eyeY:-.155, browY:-.295, mouthY:.355, eyeScale:1.00, browScale:.90, mouthScale:.92 },
  dragon:     { eyeX:.215, eyeY:-.145, browY:-.285, mouthY:.360, eyeScale:1.02, browScale:1.04, mouthScale:1.14 },
};
