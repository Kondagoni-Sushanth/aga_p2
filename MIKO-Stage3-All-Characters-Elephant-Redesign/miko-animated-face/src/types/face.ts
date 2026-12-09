export interface FaceLandmark {
  x: number;
  y: number;
  z?: number;
  visibility?: number;
  presence?: number;
}

export interface BlendshapeCategory {
  categoryName?: string;
  score?: number;
}

export interface FaceTrackingResult {
  faceLandmarks?: FaceLandmark[][];
  faceBlendshapes?: Array<{ categories?: BlendshapeCategory[] }>;
  facialTransformationMatrixes?: Array<{ data?: ArrayLike<number> }>;
}

export interface FaceExpression {
  smile: number;
  frown: number;
  jawOpen: number;
  leftBlink: number;
  rightBlink: number;
  browRaise: number;
  browDown: number;
  eyeWide: number;
  eyeSquint: number;
  mouthPucker: number;
  mouthFunnel: number;
  mouthStretch: number;
  lookX: number;
  lookY: number;
}

export interface FaceMetrics extends FaceExpression {
  trackingConfidence: number;
}

export type TrackingStatus = 'idle' | 'requesting' | 'loading' | 'tracking' | 'no-face' | 'error';
export type Delegate = 'GPU' | 'CPU';

export const NEUTRAL_EXPRESSION: FaceExpression = {
  smile: 0,
  frown: 0,
  jawOpen: 0,
  leftBlink: 0,
  rightBlink: 0,
  browRaise: 0,
  browDown: 0,
  eyeWide: 0,
  eyeSquint: 0,
  mouthPucker: 0,
  mouthFunnel: 0,
  mouthStretch: 0,
  lookX: 0,
  lookY: 0,
};
