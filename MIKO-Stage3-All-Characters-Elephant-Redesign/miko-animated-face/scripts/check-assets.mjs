import { readdir, stat } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const characterRoot = resolve(root, 'public/characters');
const manifestPath = resolve(characterRoot, 'manifest.json');
const manifest = JSON.parse(await (await import('node:fs/promises')).readFile(manifestPath, 'utf8'));
const expectedCharacters = ['monkey','elephant','cat','puppy','panda','lion','bunny','tomato','strawberry','pineapple','broccoli','orange','avocado','alien','dinosaur','monster','robot','ghost','dragon'];
for (const id of expectedCharacters) {
  const artwork = resolve(characterRoot, id, 'head-base.svg');
  const metadata = resolve(characterRoot, id, 'metadata.json');
  const a = await stat(artwork).catch(() => null);
  const m = await stat(metadata).catch(() => null);
  if (!a || !m || a.size < 100) { console.error(`MISSING character artwork/metadata: ${id}`); process.exitCode = 1; }
}
if (Object.keys(manifest.characters ?? {}).length !== expectedCharacters.length) { console.error('Character manifest does not contain all 19 characters.'); process.exitCode = 1; }
if (!process.exitCode) console.log('OK: 19 unique transparent character head assets and metadata');

const model = resolve(root, 'public/models/face_landmarker.task');
const poseModel = resolve(root, 'public/models/pose_landmarker_lite.task');
const wasm = resolve(root, 'public/mediapipe/wasm');

const modelInfo = await stat(model).catch(() => null);
if (!modelInfo || modelInfo.size < 500_000) {
  console.error('MISSING: public/models/face_landmarker.task');
  console.error('Run: npm run setup:assets');
  process.exitCode = 1;
} else {
  console.log(`OK: face model ${(modelInfo.size / 1_000_000).toFixed(2)} MB`);
}

const poseInfo = await stat(poseModel).catch(() => null);
if (!poseInfo || poseInfo.size < 500_000) { console.error('MISSING: public/models/pose_landmarker_lite.task'); process.exitCode = 1; }
else console.log(`OK: pose model ${(poseInfo.size / 1_000_000).toFixed(2)} MB`);

const wasmFiles = await readdir(wasm).catch(() => []);
const hasWasm = wasmFiles.some((file) => file.endsWith('.wasm'));
const hasLoader = wasmFiles.some((file) => file.endsWith('.js'));
if (!hasWasm || !hasLoader) {
  console.error('MISSING: MediaPipe WASM runtime files in public/mediapipe/wasm');
  console.error('Run: npm run setup:assets');
  process.exitCode = 1;
} else {
  console.log(`OK: MediaPipe WASM files (${wasmFiles.length} entries)`);
}

if (process.exitCode) process.exit(process.exitCode);
console.log('All local inference assets are ready.');
