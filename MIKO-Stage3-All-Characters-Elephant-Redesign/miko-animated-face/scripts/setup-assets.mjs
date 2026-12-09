import { cp, mkdir, rename, stat, access } from 'node:fs/promises';
import { createWriteStream } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const packageWasm = resolve(root, 'node_modules/@mediapipe/tasks-vision/wasm');
const publicWasm = resolve(root, 'public/mediapipe/wasm');
const modelPath = resolve(root, 'public/models/face_landmarker.task');
const tempModelPath = `${modelPath}.download`;
const poseModelPath = resolve(root, 'public/models/pose_landmarker_lite.task');
const poseModelUrl = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
const modelUrl = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

async function exists(path) {
  try { await access(path); return true; } catch { return false; }
}

if (!(await exists(packageWasm))) {
  throw new Error('MediaPipe WASM package files were not found. Run "npm install" first.');
}

await mkdir(publicWasm, { recursive: true });
await cp(packageWasm, publicWasm, { recursive: true, force: true });
console.log('Copied MediaPipe WASM files into public/mediapipe/wasm.');

if (await exists(modelPath) && (await stat(modelPath)).size > 500_000) {
  const current = await stat(modelPath);
  console.log(`Face Landmarker model already exists (${(current.size / 1_000_000).toFixed(2)} MB).`);
} else {
  console.log('Downloading the Face Landmarker model for local runtime…');
  const response = await fetch(modelUrl, { signal: AbortSignal.timeout(120_000) });
  if (!response.ok || !response.body) throw new Error(`Model download failed (HTTP ${response.status}). Check internet access and rerun npm run setup:assets.`);
  await mkdir(dirname(modelPath), { recursive: true });
  await pipeline(Readable.fromWeb(response.body), createWriteStream(tempModelPath));
  const downloaded = await stat(tempModelPath);
  if (downloaded.size < 500_000) throw new Error('The downloaded face model is unexpectedly small.');
  await rename(tempModelPath, modelPath);
  console.log(`Saved face model (${(downloaded.size / 1_000_000).toFixed(2)} MB).`);
}
console.log('Face model is ready.');

if (!(await exists(poseModelPath)) || (await stat(poseModelPath)).size < 500_000) {
  console.log('Downloading the Pose Landmarker model for upper-body and hand-position tracking…');
  const poseResponse = await fetch(poseModelUrl, { signal: AbortSignal.timeout(120_000) });
  if (!poseResponse.ok || !poseResponse.body) throw new Error(`Pose model download failed (HTTP ${poseResponse.status}).`);
  const poseTemp = `${poseModelPath}.download`;
  await pipeline(Readable.fromWeb(poseResponse.body), createWriteStream(poseTemp));
  const poseInfo = await stat(poseTemp);
  if (poseInfo.size < 500_000) throw new Error('Pose model download was incomplete.');
  await rename(poseTemp, poseModelPath);
  console.log(`Saved pose model (${(poseInfo.size / 1_000_000).toFixed(2)} MB).`);
} else { console.log('Pose Landmarker model already exists.'); }
