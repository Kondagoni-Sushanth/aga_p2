import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';
import type { FaceLandmark } from '../types/face';

export class PoseLandmarkerService {
  private landmarker: PoseLandmarker | null = null;
  async initialize(): Promise<void> {
    if (this.landmarker) return;
    const wasmPath = `${import.meta.env.BASE_URL}mediapipe/wasm/`;
    const modelPath = `${import.meta.env.BASE_URL}models/pose_landmarker_lite.task`;
    const check = await fetch(modelPath, { method: 'HEAD' });
    if (!check.ok) throw new Error('The local body tracking model is missing. Run npm run setup:assets.');
    const vision = await FilesetResolver.forVisionTasks(wasmPath);
    let lastError: unknown;
    for (const delegate of ['GPU', 'CPU'] as const) {
      try {
        this.landmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: modelPath, delegate },
          runningMode: 'VIDEO', numPoses: 1,
          minPoseDetectionConfidence: 0.45,
          minPosePresenceConfidence: 0.45,
          minTrackingConfidence: 0.45,
        });
        return;
      } catch (error) { lastError = error; }
    }
    throw new Error(`Body tracking could not initialize: ${lastError instanceof Error ? lastError.message : String(lastError)}`);
  }
  detect(video: HTMLVideoElement, timestampMs: number): FaceLandmark[] | null {
    if (!this.landmarker) return null;
    return (this.landmarker.detectForVideo(video, timestampMs).landmarks?.[0] as FaceLandmark[] | undefined) ?? null;
  }
  close(): void { this.landmarker?.close(); this.landmarker = null; }
}
