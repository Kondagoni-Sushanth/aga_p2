import { describe, expect, it } from 'vitest';
import { createFacePose, readExpression, smoothLandmarks } from '../src/engine/faceGeometry';
import type { FaceLandmark } from '../src/types/face';

function sampleFace(): FaceLandmark[] {
  const points = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5, z: 0 }));
  const oval = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
  oval.forEach((id, index) => {
    const angle = (index / oval.length) * Math.PI * 2;
    points[id] = { x: 0.5 + Math.cos(angle) * 0.19, y: 0.5 + Math.sin(angle) * 0.28, z: 0 };
  });
  points[33] = { x: 0.40, y: 0.44, z: 0 };
  points[263] = { x: 0.60, y: 0.44, z: 0 };
  points[1] = { x: 0.50, y: 0.51, z: 0 };
  points[133] = { x: 0.45, y: 0.44, z: 0 };
  points[362] = { x: 0.55, y: 0.44, z: 0 };
  [468, 469, 470, 471, 472].forEach((id) => { points[id] = { x: 0.55, y: 0.44, z: 0 }; });
  [473, 474, 475, 476, 477].forEach((id) => { points[id] = { x: 0.45, y: 0.44, z: 0 }; });
  return points;
}

describe('Option B face engine', () => {
  it('maps tracked landmarks into a cover-cropped camera stage', () => {
    const pose = createFacePose(sampleFace(), 1280, 720, 800, 600);
    expect(pose).not.toBeNull();
    expect(pose!.width).toBeGreaterThan(100);
    expect(pose!.height).toBeGreaterThan(100);
    expect(Number.isFinite(pose!.roll)).toBe(true);
  });

  it('rejects missing or invalid face input', () => {
    expect(createFacePose([], 1280, 720, 800, 600)).toBeNull();
    expect(createFacePose(sampleFace(), 0, 720, 800, 600)).toBeNull();
  });

  it('maps MediaPipe blendshapes to live character controls', () => {
    const expression = readExpression([
      { categoryName: 'jawOpen', score: 0.72 },
      { categoryName: 'mouthSmileLeft', score: 0.61 },
      { categoryName: 'mouthSmileRight', score: 0.54 },
      { categoryName: 'eyeBlinkLeft', score: 0.93 },
      { categoryName: 'browInnerUp', score: 0.48 },
      { categoryName: 'mouthFrownLeft', score: 0.12 },
    ], sampleFace());
    expect(expression.jawOpen).toBe(0.72);
    expect(expression.smile).toBe(0.61);
    expect(expression.leftBlink).toBe(0.93);
    expect(expression.browRaise).toBe(0.48);
    expect(expression.frown).toBe(0.12);
  });

  it('clamps malformed blendshape values and supplies neutral defaults', () => {
    const expression = readExpression([
      { categoryName: 'jawOpen', score: 1.5 },
      { categoryName: 'eyeBlinkRight', score: -0.2 },
    ]);
    expect(expression.jawOpen).toBe(1);
    expect(expression.rightBlink).toBe(0);
    expect(expression.smile).toBe(0);
  });

  it('smooths the landmark stream without mutating detector output', () => {
    const first = [{ x: 0, y: 0, z: 0 }];
    const second = [{ x: 1, y: 1, z: 1 }];
    const result = smoothLandmarks(second, first, 0.5);
    expect(result[0].x).toBeGreaterThan(0);
    expect(result[0].x).toBeLessThan(1);
    expect(second[0].x).toBe(1);
  });
});
