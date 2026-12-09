import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import type { FaceTrackingResult } from '../types/face';

export type Delegate = 'GPU' | 'CPU';

export class FaceLandmarkerService {
  private landmarker: FaceLandmarker | null = null;
  private activeDelegate: Delegate | null = null;

  async initialize(): Promise<Delegate> {
    if (this.landmarker) return this.activeDelegate ?? 'CPU';

    const wasmPath = `${import.meta.env.BASE_URL}mediapipe/wasm/`;
    const modelPath = `${import.meta.env.BASE_URL}models/face_landmarker.task`;
    const modelCheck = await fetch(modelPath, { method: 'HEAD' });
    if (!modelCheck.ok) {
      throw new Error('The local face model is missing. Run "npm run setup:assets" after npm install.');
    }

    const vision = await FilesetResolver.forVisionTasks(wasmPath);
    const common = {
      runningMode: 'VIDEO' as const,
      numFaces: 1,
      outputFaceBlendshapes: true,
      outputFacialTransformationMatrixes: true,
      minFaceDetectionConfidence: 0.55,
      minFacePresenceConfidence: 0.55,
      minTrackingConfidence: 0.55,
    };

    let lastError: unknown;
    for (const delegate of ['GPU', 'CPU'] as const) {
      try {
        this.landmarker = await FaceLandmarker.createFromOptions(vision, {
          ...common,
          baseOptions: { modelAssetPath: modelPath, delegate },
        });
        this.activeDelegate = delegate;
        return delegate;
      } catch (error) {
        lastError = error;
      }
    }

    const reason = lastError instanceof Error ? lastError.message : String(lastError ?? 'Unknown error');
    throw new Error(`MediaPipe could not start with GPU or CPU. ${reason}`);
  }

  detect(video: HTMLVideoElement, timestampMs: number): FaceTrackingResult {
    if (!this.landmarker) throw new Error('Face Landmarker has not been initialized.');
    return this.landmarker.detectForVideo(video, timestampMs) as FaceTrackingResult;
  }

  close(): void {
    this.landmarker?.close();
    this.landmarker = null;
    this.activeDelegate = null;
  }

  get delegate(): Delegate | null {
    return this.activeDelegate;
  }
}
