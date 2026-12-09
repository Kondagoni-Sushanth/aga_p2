import type { BlendshapeCategory, FaceExpression, FaceLandmark } from '../types/face';

export const FACE_OVAL = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378,
  400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21,
  54, 103, 67, 109,
] as const;

export interface Point2D { x: number; y: number; }
export interface FacePose {
  centerX: number;
  centerY: number;
  width: number;
  height: number;
  roll: number;
  yaw: number;
  pitch: number;
}

const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));

export function blendshapeValue(categories: BlendshapeCategory[] | undefined, name: string): number {
  const score = categories?.find((entry) => entry.categoryName === name)?.score ?? 0;
  return clamp(Number.isFinite(score) ? score : 0);
}

export function readExpression(
  categories: BlendshapeCategory[] | undefined,
  landmarks?: FaceLandmark[],
): FaceExpression {
  const value = (name: string) => blendshapeValue(categories, name);
  const smile = Math.max(value('mouthSmileLeft'), value('mouthSmileRight'));
  const frown = Math.max(value('mouthFrownLeft'), value('mouthFrownRight'));
  const eyeWide = Math.max(value('eyeWideLeft'), value('eyeWideRight'));
  const eyeSquint = Math.max(value('eyeSquintLeft'), value('eyeSquintRight'), value('cheekSquintLeft'), value('cheekSquintRight'));
  const browRaise = Math.max(value('browInnerUp'), value('browOuterUpLeft'), value('browOuterUpRight'));
  const browDown = Math.max(value('browDownLeft'), value('browDownRight'));
  const mouthStretch = Math.max(value('mouthStretchLeft'), value('mouthStretchRight'));

  let lookX = 0;
  let lookY = 0;
  if (landmarks && landmarks.length >= 478) {
    // Iris centres are 468–472 (subject-left) and 473–477 (subject-right).
    // The raw, unmirrored camera image is used for inference; screen mirroring
    // happens equally to the video and canvas layers in CSS.
    const average = (ids: number[]) => ({
      x: ids.reduce((sum, id) => sum + landmarks[id].x, 0) / ids.length,
      y: ids.reduce((sum, id) => sum + landmarks[id].y, 0) / ids.length,
    });
    const subjectLeftIris = average([468, 469, 470, 471, 472]);
    const subjectRightIris = average([473, 474, 475, 476, 477]);
    const irisX = (subjectLeftIris.x + subjectRightIris.x) / 2;
    const irisY = (subjectLeftIris.y + subjectRightIris.y) / 2;
    const eyeCenterX = (landmarks[33].x + landmarks[133].x + landmarks[362].x + landmarks[263].x) / 4;
    const eyeCenterY = (landmarks[33].y + landmarks[133].y + landmarks[362].y + landmarks[263].y) / 4;
    lookX = clamp((irisX - eyeCenterX) * 9, -1, 1);
    lookY = clamp((irisY - eyeCenterY) * 12, -1, 1);
  }

  return {
    smile,
    frown,
    jawOpen: value('jawOpen'),
    leftBlink: value('eyeBlinkLeft'),
    rightBlink: value('eyeBlinkRight'),
    browRaise,
    browDown,
    eyeWide,
    eyeSquint,
    mouthPucker: value('mouthPucker'),
    mouthFunnel: value('mouthFunnel'),
    mouthStretch,
    lookX,
    lookY,
  };
}

export function smoothLandmarks(
  current: FaceLandmark[],
  previous: FaceLandmark[] | null,
  smoothing: number,
): FaceLandmark[] {
  const amount = clamp(smoothing, 0, 0.92);
  if (!previous || previous.length !== current.length || amount <= 0) {
    return current.map((point) => ({ ...point }));
  }
  const alpha = 1 - amount * 0.82;
  return current.map((point, index) => {
    const old = previous[index];
    if (!old) return { ...point };
    return {
      x: old.x + (point.x - old.x) * alpha,
      y: old.y + (point.y - old.y) * alpha,
      z: (old.z ?? 0) + ((point.z ?? 0) - (old.z ?? 0)) * alpha,
    };
  });
}

function mapCoverPoint(
  point: FaceLandmark,
  videoWidth: number,
  videoHeight: number,
  stageWidth: number,
  stageHeight: number,
): Point2D {
  // Mirrors CSS object-fit: cover so landmarks line up with the displayed video.
  const scale = Math.max(stageWidth / videoWidth, stageHeight / videoHeight);
  const renderedWidth = videoWidth * scale;
  const renderedHeight = videoHeight * scale;
  const cropX = (renderedWidth - stageWidth) / 2;
  const cropY = (renderedHeight - stageHeight) / 2;
  return {
    x: point.x * renderedWidth - cropX,
    y: point.y * renderedHeight - cropY,
  };
}

export function createFacePose(
  landmarks: FaceLandmark[],
  videoWidth: number,
  videoHeight: number,
  stageWidth: number,
  stageHeight: number,
): FacePose | null {
  if (landmarks.length < 468 || videoWidth <= 0 || videoHeight <= 0 || stageWidth <= 0 || stageHeight <= 0) return null;
  const outline = FACE_OVAL.map((index) => landmarks[index]).filter((point): point is FaceLandmark => Boolean(point));
  if (outline.length < 28) return null;
  const mapped = outline.map((point) => mapCoverPoint(point, videoWidth, videoHeight, stageWidth, stageHeight));
  const xs = mapped.map((point) => point.x);
  const ys = mapped.map((point) => point.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const width = maxX - minX;
  const height = maxY - minY;
  if (width < 35 || height < 35) return null;

  const leftEye = mapCoverPoint(landmarks[33], videoWidth, videoHeight, stageWidth, stageHeight);
  const rightEye = mapCoverPoint(landmarks[263], videoWidth, videoHeight, stageWidth, stageHeight);
  const roll = Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x);
  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;
  const nose = mapCoverPoint(landmarks[1], videoWidth, videoHeight, stageWidth, stageHeight);
  const eyeMidX = (leftEye.x + rightEye.x) / 2;
  const eyeMidY = (leftEye.y + rightEye.y) / 2;
  const eyeSpan = Math.max(1, Math.abs(rightEye.x - leftEye.x));
  const yaw = clamp((nose.x - eyeMidX) / eyeSpan * 2.4, -1, 1);
  const pitch = clamp(((nose.y - eyeMidY) / Math.max(1, height) - 0.12) * 4, -1, 1);

  return { centerX, centerY, width, height, roll, yaw, pitch };
}

export function clamp01(value: number): number {
  return clamp(value);
}
