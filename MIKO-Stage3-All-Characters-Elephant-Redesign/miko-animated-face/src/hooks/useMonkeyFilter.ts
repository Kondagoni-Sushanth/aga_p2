import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { MonkeyFaceRenderer } from '../engine/MonkeyFaceRenderer';
import { readExpression, smoothLandmarks } from '../engine/faceGeometry';
import { CameraService } from '../services/CameraService';
import { FaceLandmarkerService } from '../services/FaceLandmarkerService';
import { PoseLandmarkerService } from '../services/PoseLandmarkerService';
import { NEUTRAL_EXPRESSION, type FaceLandmark, type FaceMetrics, type TrackingStatus } from '../types/face';

const ZERO_METRICS: FaceMetrics = { ...NEUTRAL_EXPRESSION, trackingConfidence: 0 };
const TARGET_FPS = 30;

function explainCameraError(error: unknown): string {
  if (error instanceof DOMException) {
    switch (error.name) {
      case 'NotAllowedError':
      case 'PermissionDeniedError':
        return 'Camera permission was denied. Allow camera access in your browser site settings and try again.';
      case 'NotFoundError':
        return 'No camera was found. Connect or enable a webcam and try again.';
      case 'NotReadableError':
        return 'The camera is being used by another application. Close that application and retry.';
      case 'AbortError':
        return 'The camera request was cancelled.';
      default:
        return error.message || 'The camera could not be started.';
    }
  }
  return error instanceof Error ? error.message : 'An unexpected camera or tracking error occurred.';
}

export function useMonkeyFilter(videoRef: RefObject<HTMLVideoElement>, canvasRef: RefObject<HTMLCanvasElement>) {
  const cameraRef = useRef(new CameraService());
  const landmarkerRef = useRef(new FaceLandmarkerService());
  const poseLandmarkerRef = useRef(new PoseLandmarkerService());
  const rendererRef = useRef<MonkeyFaceRenderer | null>(null);
  const stopLoopRef = useRef<(() => void) | null>(null);
  const smoothingRef = useRef(0.30);
  const [status, setStatus] = useState<TrackingStatus>('idle');
  const [message, setMessage] = useState('Start the camera to try the animated monkey face.');
  const [delegate, setDelegate] = useState<'GPU' | 'CPU' | null>(null);
  const [trackingFps, setTrackingFps] = useState(0);
  const [inferenceMs, setInferenceMs] = useState(0);
  const [metrics, setMetrics] = useState<FaceMetrics>(ZERO_METRICS);
  const [smoothing, setSmoothing] = useState(0.30);
  const [selectedCharacter, setSelectedCharacter] = useState('monkey');
  useEffect(() => { rendererRef.current?.setCharacter(selectedCharacter); }, [selectedCharacter]);

  useEffect(() => { smoothingRef.current = smoothing; }, [smoothing]);

  const stop = useCallback(() => {
    stopLoopRef.current?.();
    stopLoopRef.current = null;
    cameraRef.current.stop(videoRef.current);
    landmarkerRef.current.close();
    poseLandmarkerRef.current.close();
    rendererRef.current?.clear();
    rendererRef.current = null;
    setStatus('idle');
    setMessage('Camera stopped. No frames are being processed.');
    setDelegate(null);
    setTrackingFps(0);
    setInferenceMs(0);
    setMetrics(ZERO_METRICS);
  }, [videoRef]);

  const start = useCallback(async () => {
    if (['requesting', 'loading', 'tracking', 'no-face'].includes(status)) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) {
      setStatus('error');
      setMessage('The camera preview is not ready. Reload the page and try again.');
      return;
    }

    let active = true;
    let rafId = 0;
    let previousLandmarks: FaceLandmark[] | null = null;
    let lastVideoTime = -1;
    let lastInferenceAt = 0;
    let lastUiAt = 0;
    let lastFaceAt = 0;
    let frames = 0;
    let fpsStart = performance.now();
    let lastTimestamp = 0;

    const stopLoop = () => {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
    };
    stopLoopRef.current = stopLoop;

    try {
      setStatus('requesting');
      setMessage('Waiting for camera permission…');
      setMetrics(ZERO_METRICS);
      await cameraRef.current.start(video);
      if (!active) return;

      setStatus('loading');
      setMessage('Loading the local face tracking model…');
      const selectedDelegate = await landmarkerRef.current.initialize();
      await poseLandmarkerRef.current.initialize();
      if (!active) {
        landmarkerRef.current.close();
        return;
      }
      setDelegate(selectedDelegate);
      rendererRef.current = new MonkeyFaceRenderer(canvas);
      rendererRef.current.setCharacter(selectedCharacter);
      setStatus('no-face');
      setMessage('Camera is ready. Move your face into view.');

      const frameLoop = (now: number) => {
        if (!active) return;
        if (
          video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA &&
          video.videoWidth > 0 &&
          video.currentTime !== lastVideoTime &&
          now - lastInferenceAt >= 1000 / TARGET_FPS
        ) {
          lastVideoTime = video.currentTime;
          lastInferenceAt = now;
          const startedAt = performance.now();
          try {
            const timestamp = Math.max(video.currentTime * 1000, lastTimestamp + 1);
            lastTimestamp = timestamp;
            const result = landmarkerRef.current.detect(video, timestamp);
            const poseLandmarks = poseLandmarkerRef.current.detect(video, timestamp);
            const elapsed = performance.now() - startedAt;
            const face = result.faceLandmarks?.[0];

            if (face && face.length >= 468) {
              previousLandmarks = smoothLandmarks(face, previousLandmarks, smoothingRef.current);
              const categories = result.faceBlendshapes?.[0]?.categories;
              const expression = readExpression(categories, previousLandmarks);
              const drawn = rendererRef.current?.draw(
                previousLandmarks,
                expression,
                video.videoWidth,
                video.videoHeight,
                now,
                poseLandmarks,
              ) ?? false;
              if (drawn) {
                lastFaceAt = now;
                setStatus('tracking');
                setMessage('Character face and upper-body pose are following you. Raise or lower your hands to move the character arms.');
              } else {
                setStatus('no-face');
                setMessage('Face detected, but the overlay could not be aligned. Face the camera and adjust lighting.');
              }
              if (now - lastUiAt > 180) {
                setMetrics({ ...expression, trackingConfidence: 1 });
                setInferenceMs(elapsed);
                lastUiAt = now;
              }
            } else {
              previousLandmarks = null;
              if (now - lastFaceAt > 160) {
                rendererRef.current?.clear();
                setStatus('no-face');
                setMessage('Looking for a face… keep your face inside the preview.');
                if (now - lastUiAt > 180) {
                  setMetrics(ZERO_METRICS);
                  setInferenceMs(elapsed);
                  lastUiAt = now;
                }
              }
            }
          } catch (error) {
            console.error('Monkey face tracking frame failed:', error);
            rendererRef.current?.clear();
            setStatus('error');
            setMessage('Tracking failed while processing a camera frame. Stop and restart the camera.');
            stopLoop();
            cameraRef.current.stop(video);
            landmarkerRef.current.close();
            return;
          }
          frames += 1;
          if (now - fpsStart >= 1000) {
            setTrackingFps(Math.round((frames * 1000) / (now - fpsStart)));
            frames = 0;
            fpsStart = now;
          }
        }
        rafId = requestAnimationFrame(frameLoop);
      };
      rafId = requestAnimationFrame(frameLoop);
    } catch (error) {
      stopLoop();
      cameraRef.current.stop(video);
      landmarkerRef.current.close();
      poseLandmarkerRef.current.close();
      rendererRef.current?.clear();
      if (!active) return;
      setStatus('error');
      setMessage(explainCameraError(error));
    }
  }, [canvasRef, selectedCharacter, status, videoRef]);

  const capture = useCallback(() => {
    const video = videoRef.current;
    const overlay = canvasRef.current;
    if (!video || !overlay || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
    const rect = overlay.getBoundingClientRect();
    const output = document.createElement('canvas');
    output.width = Math.max(1, Math.round(rect.width * 2));
    output.height = Math.max(1, Math.round(rect.height * 2));
    const ctx = output.getContext('2d');
    if (!ctx) return;
    const scale = Math.max(output.width / video.videoWidth, output.height / video.videoHeight);
    const renderedWidth = video.videoWidth * scale;
    const renderedHeight = video.videoHeight * scale;
    const offsetX = (output.width - renderedWidth) / 2;
    const offsetY = (output.height - renderedHeight) / 2;
    ctx.save();
    ctx.translate(output.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, offsetX, offsetY, renderedWidth, renderedHeight);
    ctx.drawImage(overlay, 0, 0, output.width, output.height);
    ctx.restore();
    output.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `miko-monkey-filter-${new Date().toISOString().replace(/[:.]/g, '-')}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  }, [canvasRef, videoRef]);

  useEffect(() => () => {
    stopLoopRef.current?.();
    cameraRef.current.stop(videoRef.current);
    landmarkerRef.current.close();
    poseLandmarkerRef.current.close();
  }, [videoRef]);

  return {
    status,
    message,
    delegate,
    trackingFps,
    inferenceMs,
    metrics,
    smoothing,
    setSmoothing,
    selectedCharacter,
    setSelectedCharacter,
    start,
    stop,
    capture,
  };
}
