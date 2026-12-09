import { createFacePose } from './faceGeometry';
import type { FaceExpression, FaceLandmark } from '../types/face';
import { CHARACTER_RIGS } from './characterRigs';

const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));

const characterArtwork = new Map<string, HTMLImageElement>();
const artworkRequested = new Set<string>();
function drawCharacterArtwork(ctx: CanvasRenderingContext2D, character: string): boolean {
  const image = characterArtwork.get(character);
  if (image?.complete && image.naturalWidth > 0) {
    ctx.drawImage(image, -0.72, -0.80, 1.44, 1.60);
    return true;
  }
  if (!artworkRequested.has(character)) {
    artworkRequested.add(character);
    const imageToLoad = new Image();
    imageToLoad.onload = () => characterArtwork.set(character, imageToLoad);
    imageToLoad.src = `/characters/${character}/head-base.svg`;
  }
  return false;
}

function makeGradient(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  r0: number,
  x1: number,
  y1: number,
  r1: number,
  stops: Array<[number, string]>,
): CanvasGradient {
  const gradient = ctx.createRadialGradient(x0, y0, r0, x1, y1, r1);
  stops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
  return gradient;
}

function roundedHeadPath(ctx: CanvasRenderingContext2D): void {
  ctx.beginPath();
  ctx.moveTo(0, -0.57);
  ctx.bezierCurveTo(0.30, -0.63, 0.51, -0.43, 0.55, -0.16);
  ctx.bezierCurveTo(0.61, 0.14, 0.47, 0.43, 0.22, 0.55);
  ctx.bezierCurveTo(0.12, 0.60, -0.12, 0.60, -0.22, 0.55);
  ctx.bezierCurveTo(-0.47, 0.43, -0.61, 0.14, -0.55, -0.16);
  ctx.bezierCurveTo(-0.51, -0.43, -0.30, -0.63, 0, -0.57);
  ctx.closePath();
}

function drawEar(ctx: CanvasRenderingContext2D, side: -1 | 1): void {
  ctx.save();
  ctx.translate(side * 0.47, -0.20);
  ctx.rotate(side * -0.14);
  ctx.beginPath();
  ctx.ellipse(0, 0, 0.17, 0.235, 0, 0, Math.PI * 2);
  ctx.fillStyle = makeGradient(ctx, -0.06, -0.12, 0.01, 0.02, 0.02, 0.25, [
    [0, '#e9c58d'], [0.55, '#ad7940'], [1, '#68452d'],
  ]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(74,45,27,.65)';
  ctx.lineWidth = 0.012;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0.005, 0.108, 0.165, 0, 0, Math.PI * 2);
  ctx.fillStyle = makeGradient(ctx, -0.035, -0.08, 0.005, 0.01, 0.02, 0.18, [
    [0, '#f5c3b2'], [0.75, '#d98f83'], [1, '#a96259'],
  ]);
  ctx.fill();
  ctx.restore();
}

function drawHead(ctx: CanvasRenderingContext2D): void {
  roundedHeadPath(ctx);
  ctx.fillStyle = makeGradient(ctx, -0.22, -0.40, 0.02, 0.02, 0.02, 0.82, [
    [0, '#f0d49a'], [0.30, '#c99a5a'], [0.70, '#9a6539'], [1, '#70462c'],
  ]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(85,53,31,.42)';
  ctx.lineWidth = 0.012;
  ctx.stroke();

  // Soft forehead and cheek highlights give the 2D character a polished toy-like finish.
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.beginPath();
  ctx.ellipse(-0.12, -0.40, 0.26, 0.10, -0.18, 0, Math.PI * 2);
  ctx.fillStyle = '#fff0c7';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-0.36, 0.18, 0.10, 0.16, -0.3, 0, Math.PI * 2);
  ctx.ellipse(0.36, 0.18, 0.10, 0.16, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFacePatch(ctx: CanvasRenderingContext2D): void {
  ctx.beginPath();
  ctx.moveTo(0, -0.39);
  ctx.bezierCurveTo(0.17, -0.47, 0.37, -0.38, 0.37, -0.17);
  ctx.bezierCurveTo(0.39, -0.02, 0.31, 0.08, 0.27, 0.20);
  ctx.bezierCurveTo(0.24, 0.40, 0.12, 0.50, 0, 0.49);
  ctx.bezierCurveTo(-0.12, 0.50, -0.24, 0.40, -0.27, 0.20);
  ctx.bezierCurveTo(-0.31, 0.08, -0.39, -0.02, -0.37, -0.17);
  ctx.bezierCurveTo(-0.37, -0.38, -0.17, -0.47, 0, -0.39);
  ctx.closePath();
  ctx.fillStyle = makeGradient(ctx, -0.08, -0.27, 0.01, 0.03, 0.08, 0.65, [
    [0, '#fff5d6'], [0.45, '#f0ddb0'], [1, '#c7aa7d'],
  ]);
  ctx.fill();
}

function drawBrow(ctx: CanvasRenderingContext2D, x: number, y: number, side: -1 | 1, expression: FaceExpression): void {
  const raise = expression.browRaise * 0.055;
  const lower = expression.browDown * 0.035;
  const innerTilt = side * (expression.frown * 0.025);
  ctx.beginPath();
  ctx.moveTo(x - 0.105, y - raise + lower - innerTilt);
  ctx.quadraticCurveTo(x, y - 0.055 - raise + lower, x + 0.105, y - raise + lower + innerTilt);
  ctx.strokeStyle = '#56351f';
  ctx.lineWidth = 0.027;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 0.084, y - 0.008 - raise);
  ctx.quadraticCurveTo(x, y - 0.045 - raise, x + 0.084, y - 0.008 - raise);
  ctx.strokeStyle = 'rgba(241,207,148,.38)';
  ctx.lineWidth = 0.008;
  ctx.stroke();
}

function drawEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  blink: number,
  side: -1 | 1,
  expression: FaceExpression,
): void {
  const eyeOpen = clamp(1 - blink * 0.98);
  const wide = expression.eyeWide * 0.018;
  const squint = expression.eyeSquint * 0.025;
  const width = 0.085 + wide;
  const height = Math.max(0.006, (0.115 + wide - squint) * eyeOpen);

  // Warm shadow around each eye socket.
  ctx.beginPath();
  ctx.ellipse(x, y, width * 1.25, 0.145, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(129,91,51,.16)';
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(x, y, width, height, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#fffdf0';
  ctx.fill();
  ctx.strokeStyle = 'rgba(105,75,49,.42)';
  ctx.lineWidth = 0.008;
  ctx.stroke();

  if (eyeOpen > 0.08) {
    const pupilX = x + expression.lookX * 0.027;
    const pupilY = y + expression.lookY * 0.024;
    const pupilH = height * 0.76;
    ctx.beginPath();
    ctx.ellipse(pupilX, pupilY, 0.047, Math.max(0.004, pupilH), 0, 0, Math.PI * 2);
    ctx.fillStyle = makeGradient(ctx, pupilX - 0.012, pupilY - 0.03, 0.002, pupilX, pupilY, 0.07, [
      [0, '#4a4337'], [0.45, '#090b0e'], [1, '#000000'],
    ]);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(pupilX - 0.014, pupilY - pupilH * 0.42, 0.014, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(pupilX + 0.018, pupilY + pupilH * 0.32, 0.006, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,.72)';
    ctx.fill();
  }

  // The upper lid closes over the eye when the corresponding real eye blinks.
  const lidY = y - 0.11 + (1 - eyeOpen) * 0.10;
  ctx.beginPath();
  ctx.moveTo(x - width * 1.08, lidY);
  ctx.quadraticCurveTo(x, lidY + 0.055 * (1 - eyeOpen), x + width * 1.08, lidY);
  ctx.strokeStyle = '#9b6a3d';
  ctx.lineWidth = 0.014;
  ctx.lineCap = 'round';
  ctx.stroke();
  if (side === 1 && expression.eyeSquint > 0.1) {
    ctx.beginPath();
    ctx.moveTo(x - 0.07, y + 0.11);
    ctx.quadraticCurveTo(x, y + 0.12 + squint, x + 0.07, y + 0.11);
    ctx.strokeStyle = 'rgba(132,89,54,.36)';
    ctx.lineWidth = 0.008;
    ctx.stroke();
  }
}

function drawMuzzle(ctx: CanvasRenderingContext2D, expression: FaceExpression, character = 'monkey'): void {
  ctx.save();
  const smile = expression.smile;
  const frown = expression.frown;
  const cheekLift = smile * 0.025;
  ctx.beginPath();
  ctx.ellipse(-0.085, 0.205 - cheekLift, 0.145, 0.115, -0.08, 0, Math.PI * 2);
  ctx.ellipse(0.085, 0.205 - cheekLift, 0.145, 0.115, 0.08, 0, Math.PI * 2);
  const muzzlePalette: Record<string, string[]> = { cat:['#fff4e8','#e9d8ca','#c7b0a0'], puppy:['#fff0dc','#e2c9a9','#b99470'], panda:['#fffefa','#e9e9e5','#c9c9c4'], lion:['#ffe6b2','#e8c47e','#b8874c'], bunny:['#fff5ef','#f1d8d4','#d2aaa4'], tomato:['#ffd9c7','#f4a28c','#c96a59'], strawberry:['#ffe1e5','#f4b8c1','#cb7583'], pineapple:['#fff0b7','#e8d18a','#b59a54'], broccoli:['#e8f3d6','#c9dcae','#92b17b'], orange:['#ffe8c6','#f6c98d','#cf8d4b'], avocado:['#e7f2ce','#c5d99d','#8aa66b'], alien:['#e3f7ce','#b8dc9a','#7ba56c'], dinosaur:['#e4f0c9','#bfd39a','#829c64'], monster:['#f0ddff','#d3b4e8','#9875b2'], robot:['#e4edf5','#bdcbd7','#8297a8'], ghost:['#ffffff','#e8f3fa','#b7c9d7'], dragon:['#e4f0ce','#b6d19a','#7f9e66']};
  const mp = muzzlePalette[character] || ['#fff4d8','#ead5a8','#c6a779'];
  ctx.fillStyle = makeGradient(ctx, -0.06, 0.14, 0.005, 0.03, 0.24, 0.32, [[0,mp[0]],[0.62,mp[1]],[1,mp[2]]]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(160,126,81,.24)';
  ctx.lineWidth = 0.007;
  ctx.stroke();

  // Small button nose with two dark nostrils.
  ctx.beginPath();
  ctx.ellipse(0, 0.115, 0.075, 0.052, 0, 0, Math.PI * 2);
  ctx.fillStyle = makeGradient(ctx, -0.02, 0.09, 0.002, 0.02, 0.13, 0.085, [
    [0, '#f0d9b4'], [1, '#b98c62'],
  ]);
  ctx.fill();
  ctx.fillStyle = '#694a34';
  ctx.beginPath();
  ctx.ellipse(-0.026, 0.116, 0.010, 0.014, -0.18, 0, Math.PI * 2);
  ctx.ellipse(0.026, 0.116, 0.010, 0.014, 0.18, 0, Math.PI * 2);
  ctx.fill();

  // Mouth cavity expands continuously with jawOpen and changes corner curvature with smile/frown.
  const open = clamp(expression.jawOpen);
  const pucker = clamp(Math.max(expression.mouthPucker, expression.mouthFunnel));
  const width = (0.205 + smile * 0.055 + expression.mouthStretch * 0.025) * (1 - pucker * 0.30);
  const centerY = 0.355;
  const cornerY = centerY - smile * 0.042 + frown * 0.048;
  const mouthHeight = 0.008 + open * 0.145 + pucker * 0.018;

  ctx.beginPath();
  ctx.moveTo(-width, cornerY);
  ctx.quadraticCurveTo(-width * 0.38, centerY - mouthHeight * 0.45, 0, centerY - mouthHeight * 0.28);
  ctx.quadraticCurveTo(width * 0.38, centerY - mouthHeight * 0.45, width, cornerY);
  ctx.quadraticCurveTo(width * 0.82, centerY + mouthHeight * 0.88, 0, centerY + mouthHeight);
  ctx.quadraticCurveTo(-width * 0.82, centerY + mouthHeight * 0.88, -width, cornerY);
  ctx.closePath();
  ctx.fillStyle = open > 0.045 ? '#32171a' : '#69433b';
  ctx.fill();
  ctx.strokeStyle = '#8f5547';
  ctx.lineWidth = 0.009;
  ctx.stroke();

  if (open > 0.13) {
    const teethHeight = Math.min(0.055, 0.018 + open * 0.045);
    ctx.beginPath();
    ctx.moveTo(-width * 0.70, cornerY + 0.004);
    ctx.quadraticCurveTo(0, centerY - mouthHeight * 0.22 + 0.012, width * 0.70, cornerY + 0.004);
    ctx.lineTo(width * 0.58, cornerY + teethHeight);
    ctx.quadraticCurveTo(0, cornerY + teethHeight * 1.12, -width * 0.58, cornerY + teethHeight);
    ctx.closePath();
    ctx.fillStyle = '#fff8e7';
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(0, centerY + mouthHeight * 0.72, width * 0.43, Math.max(0.006, mouthHeight * 0.22), 0, 0, Math.PI * 2);
    ctx.fillStyle = '#d97582';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-width * 0.30, centerY + mouthHeight * 0.62);
    ctx.quadraticCurveTo(0, centerY + mouthHeight * 0.48, width * 0.30, centerY + mouthHeight * 0.62);
    ctx.strokeStyle = 'rgba(142,48,70,.65)';
    ctx.lineWidth = 0.008;
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-width * 0.72, cornerY + 0.006);
    ctx.quadraticCurveTo(0, cornerY + 0.018 + smile * 0.01, width * 0.72, cornerY + 0.006);
    ctx.strokeStyle = '#8c5148';
    ctx.lineWidth = 0.012;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

function drawTears(ctx: CanvasRenderingContext2D, expression: FaceExpression, time: number): void {
  // This is an optional visual cue based on visible facial movements only;
  // it does not classify or claim to detect an internal emotional state.
  const cue = clamp(expression.frown * 0.55 + expression.browDown * 0.22 + expression.eyeSquint * 0.18);
  if (cue < 0.57) return;
  const phase = (time % 900) / 900;
  for (const side of [-1, 1] as const) {
    const x = side * 0.205;
    const y = 0.005 + phase * 0.13;
    const alpha = 0.35 + cue * 0.55;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x - 0.035, y + 0.05, x - 0.027, y + 0.085, x, y + 0.092);
    ctx.bezierCurveTo(x + 0.027, y + 0.085, x + 0.035, y + 0.05, x, y);
    ctx.fillStyle = '#75c9f0';
    ctx.fill();
    ctx.strokeStyle = 'rgba(226,249,255,.8)';
    ctx.lineWidth = 0.006;
    ctx.stroke();
    ctx.restore();
  }
}


const CHARACTER_COLORS: Record<string, string[]> = {
  elephant:['#e3e8eb','#aeb9c1','#778590'],
  cat:['#f2c78f','#bd854f','#855b3d'], puppy:['#f6d6a5','#c89b68','#8f6848'], panda:['#f4f3ed','#d8d8d2','#858585'], lion:['#f8d18a','#d99a42','#965d27'], bunny:['#f8eee8','#d8b9ae','#a98980'],
  tomato:['#ff8a73','#e74736','#a92524'], strawberry:['#ff9aaa','#e94f68','#a92f4a'], pineapple:['#ffe28b','#d8ad45','#98732a'], broccoli:['#b9d98d','#639c48','#365d2e'], orange:['#ffc16c','#ed8c2d','#a95719'], avocado:['#b8d58a','#729d50','#416a35'],
  alien:['#b6e88f','#6ba85d','#3c7144'], dinosaur:['#a9cf8b','#648e57','#3c6242'], monster:['#d2a9e8','#9363b4','#583b75'], robot:['#b9d0e0','#718da5','#40586c'], ghost:['#f7fbff','#dcecf4','#9eb5c3'], dragon:['#9ed2a2','#548d68','#315c4b'],
};

function drawCharacterHead(ctx: CanvasRenderingContext2D, character: string): void {
  // Every selectable character now has its own transparent vector head asset.
  // Keep the original procedural renderer as a resilient fallback while assets load.
  if (drawCharacterArtwork(ctx, character)) return;
  if (character === 'monkey') {
    drawEar(ctx, -1); drawEar(ctx, 1); drawHead(ctx); return;
  }
  const c = CHARACTER_COLORS[character] || ['#d9bd91','#a67c52','#6e5038'];

  // Every character gets its own outer silhouette; these are not recoloured monkey heads.
  ctx.save();
  if (character === 'cat') {
    ctx.beginPath(); ctx.moveTo(-.49,-.18); ctx.lineTo(-.52,-.62); ctx.quadraticCurveTo(-.50,-.72,-.39,-.64);
    ctx.lineTo(-.18,-.45); ctx.quadraticCurveTo(0,-.53,.18,-.45); ctx.lineTo(.39,-.64);
    ctx.quadraticCurveTo(.50,-.72,.52,-.62); ctx.lineTo(.49,-.18);
    ctx.quadraticCurveTo(.53,.43,0,.55); ctx.quadraticCurveTo(-.53,.43,-.49,-.18); ctx.closePath();
  } else if (character === 'puppy') {
    ctx.beginPath(); ctx.moveTo(-.34,-.47); ctx.quadraticCurveTo(-.60,-.67,-.62,-.23);
    ctx.quadraticCurveTo(-.65,.12,-.43,.20); ctx.quadraticCurveTo(-.48,.56,0,.57);
    ctx.quadraticCurveTo(.48,.56,.43,.20); ctx.quadraticCurveTo(.65,.12,.62,-.23);
    ctx.quadraticCurveTo(.60,-.67,.34,-.47); ctx.quadraticCurveTo(0,-.62,-.34,-.47); ctx.closePath();
  } else if (character === 'panda') {
    for (const side of [-1,1] as const) { ctx.beginPath(); ctx.arc(side*.36,-.43,.19,0,Math.PI*2); ctx.fillStyle=c[1]; ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(0,-.015,.555,.555,0,0,Math.PI*2);
  } else if (character === 'lion') {
    ctx.beginPath(); ctx.moveTo(0,-.65); ctx.lineTo(.13,-.53); ctx.lineTo(.35,-.58); ctx.lineTo(.39,-.42);
    ctx.lineTo(.59,-.31); ctx.lineTo(.52,-.10); ctx.lineTo(.62,.10); ctx.lineTo(.43,.25);
    ctx.lineTo(.38,.49); ctx.lineTo(.14,.48); ctx.lineTo(0,.62); ctx.lineTo(-.14,.48);
    ctx.lineTo(-.38,.49); ctx.lineTo(-.43,.25); ctx.lineTo(-.62,.10); ctx.lineTo(-.52,-.10);
    ctx.lineTo(-.59,-.31); ctx.lineTo(-.39,-.42); ctx.lineTo(-.35,-.58); ctx.lineTo(-.13,-.53); ctx.closePath();
  } else if (character === 'bunny') {
    ctx.beginPath(); ctx.ellipse(-.27,-.53,.15,.36,-.20,0,Math.PI*2); ctx.ellipse(.27,-.53,.15,.36,.20,0,Math.PI*2);
    ctx.fillStyle=c[1]; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0,.015,.515,.515,0,0,Math.PI*2);
  } else if (character === 'tomato') {
    ctx.beginPath(); ctx.moveTo(0,-.52); ctx.bezierCurveTo(.20,-.65,.33,-.52,.43,-.47);
    ctx.bezierCurveTo(.67,-.34,.59,.02,.52,.27); ctx.bezierCurveTo(.44,.57,.20,.58,0,.54);
    ctx.bezierCurveTo(-.20,.58,-.44,.57,-.52,.27); ctx.bezierCurveTo(-.59,.02,-.67,-.34,-.43,-.47);
    ctx.bezierCurveTo(-.33,-.52,-.20,-.65,0,-.52); ctx.closePath();
  } else if (character === 'strawberry') {
    ctx.beginPath(); ctx.moveTo(0,-.50); ctx.bezierCurveTo(.22,-.64,.55,-.47,.55,-.18);
    ctx.bezierCurveTo(.55,.10,.25,.45,0,.60); ctx.bezierCurveTo(-.25,.45,-.55,.10,-.55,-.18);
    ctx.bezierCurveTo(-.55,-.47,-.22,-.64,0,-.50); ctx.closePath();
  } else if (character === 'pineapple') {
    ctx.beginPath(); ctx.moveTo(-.34,-.46); ctx.quadraticCurveTo(-.58,-.08,-.38,.38);
    ctx.quadraticCurveTo(0,.62,.38,.38); ctx.quadraticCurveTo(.58,-.08,.34,-.46);
    ctx.quadraticCurveTo(0,-.56,-.34,-.46); ctx.closePath();
  } else if (character === 'broccoli') {
    ctx.beginPath(); ctx.moveTo(-.42,.48); ctx.quadraticCurveTo(-.56,.27,-.48,.08);
    ctx.bezierCurveTo(-.70,-.20,-.47,-.46,-.25,-.40); ctx.bezierCurveTo(-.18,-.68,.18,-.68,.25,-.40);
    ctx.bezierCurveTo(.50,-.48,.68,-.18,.48,.08); ctx.quadraticCurveTo(.57,.30,.42,.48);
    ctx.quadraticCurveTo(0,.62,-.42,.48); ctx.closePath();
  } else if (character === 'orange') {
    ctx.beginPath(); ctx.ellipse(0,0,.55,.55,0,0,Math.PI*2);
  } else if (character === 'avocado') {
    ctx.beginPath(); ctx.moveTo(0,-.59); ctx.bezierCurveTo(.35,-.59,.57,-.22,.48,.16);
    ctx.bezierCurveTo(.40,.51,.17,.61,0,.61); ctx.bezierCurveTo(-.17,.61,-.40,.51,-.48,.16);
    ctx.bezierCurveTo(-.57,-.22,-.35,-.59,0,-.59); ctx.closePath();
  } else if (character === 'alien') {
    ctx.beginPath(); ctx.moveTo(0,-.64); ctx.bezierCurveTo(.35,-.62,.52,-.25,.48,.16);
    ctx.quadraticCurveTo(.43,.58,0,.57); ctx.quadraticCurveTo(-.43,.58,-.48,.16);
    ctx.bezierCurveTo(-.52,-.25,-.35,-.62,0,-.64); ctx.closePath();
  } else if (character === 'dinosaur') {
    ctx.beginPath(); ctx.moveTo(-.48,.45); ctx.lineTo(-.52,-.05); ctx.lineTo(-.35,-.36);
    ctx.lineTo(-.22,-.58); ctx.lineTo(-.10,-.39); ctx.lineTo(.02,-.62); ctx.lineTo(.15,-.39);
    ctx.lineTo(.29,-.55); ctx.lineTo(.39,-.28); ctx.quadraticCurveTo(.57,.05,.43,.43);
    ctx.quadraticCurveTo(0,.62,-.48,.45); ctx.closePath();
  } else if (character === 'monster') {
    ctx.beginPath(); ctx.moveTo(-.50,-.20); ctx.quadraticCurveTo(-.62,-.60,-.34,-.54);
    ctx.quadraticCurveTo(0,-.70,.34,-.54); ctx.quadraticCurveTo(.62,-.60,.50,-.20);
    ctx.quadraticCurveTo(.68,.35,.28,.55); ctx.quadraticCurveTo(0,.67,-.28,.55);
    ctx.quadraticCurveTo(-.68,.35,-.50,-.20); ctx.closePath();
  } else if (character === 'robot') {
    ctx.beginPath(); ctx.roundRect(-.49,-.48,.98,.96,.20);
  } else if (character === 'ghost') {
    ctx.beginPath(); ctx.moveTo(0,-.58); ctx.bezierCurveTo(.38,-.58,.49,-.25,.47,.10);
    ctx.lineTo(.48,.48); ctx.quadraticCurveTo(.34,.37,.22,.49); ctx.quadraticCurveTo(.10,.60,0,.48);
    ctx.quadraticCurveTo(-.12,.60,-.24,.49); ctx.quadraticCurveTo(-.36,.37,-.48,.48);
    ctx.lineTo(-.47,.10); ctx.bezierCurveTo(-.49,-.25,-.38,-.58,0,-.58); ctx.closePath();
  } else if (character === 'dragon') {
    ctx.beginPath(); ctx.moveTo(-.45,-.22); ctx.lineTo(-.60,-.58); ctx.quadraticCurveTo(-.30,-.55,-.18,-.40);
    ctx.quadraticCurveTo(0,-.60,.18,-.40); ctx.quadraticCurveTo(.30,-.55,.60,-.58);
    ctx.lineTo(.45,-.22); ctx.quadraticCurveTo(.60,.30,.25,.52);
    ctx.quadraticCurveTo(0,.65,-.25,.52); ctx.quadraticCurveTo(-.60,.30,-.45,-.22); ctx.closePath();
  } else {
    roundedHeadPath(ctx);
  }
  ctx.fillStyle = makeGradient(ctx,-.22,-.40,.02,0,.02,.82,[[0,c[0]],[.48,c[1]],[1,c[2]]]);
  ctx.fill();
  ctx.strokeStyle='rgba(35,30,25,.22)'; ctx.lineWidth=.012; ctx.stroke();

  // Species/food-specific details make the complete head recognizable before the face moves.
  if (character === 'tomato' || character === 'strawberry' || character === 'orange') {
    ctx.fillStyle='#4c9b51'; ctx.beginPath();
    ctx.moveTo(0,-.48); ctx.lineTo(-.08,-.63); ctx.lineTo(-.03,-.52); ctx.lineTo(-.22,-.57);
    ctx.lineTo(-.09,-.46); ctx.lineTo(0,-.54); ctx.lineTo(.12,-.64); ctx.lineTo(.10,-.49);
    ctx.lineTo(.24,-.55); ctx.lineTo(.10,-.44); ctx.closePath(); ctx.fill();
  }
  if (character === 'strawberry') {
    ctx.fillStyle='rgba(255,238,180,.9)';
    for (const [x,y] of [[-.30,-.22],[-.12,-.34],[.14,-.30],[.32,-.16],[-.36,.02],[-.18,.13],[.12,.10],[.31,.12],[0,.32]] as number[][]) {
      ctx.beginPath(); ctx.ellipse(x,y,.018,.032,-.2,0,Math.PI*2); ctx.fill();
    }
  }
  if (character === 'pineapple') {
    ctx.fillStyle='#4f9d55';
    for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*.07,-.45);ctx.quadraticCurveTo(i*.10,-.70-Math.abs(i)*.02,i*.17,-.78);ctx.quadraticCurveTo(i*.16,-.55,i*.12,-.43);ctx.fill();}
    ctx.strokeStyle='rgba(128,91,30,.55)';ctx.lineWidth=.012;
    for(let y=-.28;y<.38;y+=.15){ctx.beginPath();ctx.moveTo(-.32,y);ctx.lineTo(.32,y+.08);ctx.stroke();}
  }
  if (character === 'broccoli') {
    ctx.fillStyle='#3f8b42'; ctx.fillRect(-.12,.30,.24,.24);
    ctx.fillStyle='rgba(210,245,160,.28)';
    for(const [x,y,r] of [[-.30,-.20,.09],[0,-.35,.10],[.29,-.18,.09]] as number[][]){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
  }
  if (character === 'avocado') {
    ctx.fillStyle='#7b4b2d';ctx.beginPath();ctx.ellipse(0,.30,.16,.19,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#a96d43';ctx.beginPath();ctx.ellipse(-.04,.25,.06,.07,-.4,0,Math.PI*2);ctx.fill();
  }
  if (character === 'cat') {
    ctx.fillStyle='#f3a7a5';ctx.beginPath();ctx.moveTo(-.43,-.58);ctx.lineTo(-.22,-.45);ctx.lineTo(-.40,-.34);ctx.fill();
    ctx.beginPath();ctx.moveTo(.43,-.58);ctx.lineTo(.22,-.45);ctx.lineTo(.40,-.34);ctx.fill();
    ctx.strokeStyle='rgba(90,65,55,.65)';ctx.lineWidth=.009;
    for(const side of [-1,1] as const){ctx.beginPath();ctx.moveTo(side*.20,.20);ctx.lineTo(side*.48,.16);ctx.moveTo(side*.20,.25);ctx.lineTo(side*.46,.29);ctx.stroke();}
  }
  if (character === 'robot') {
    ctx.fillStyle='#526f85';ctx.fillRect(-.40,-.12,.80,.40);
    ctx.fillStyle='#69e7df';ctx.beginPath();ctx.arc(-.19,.02,.055,0,Math.PI*2);ctx.arc(.19,.02,.055,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#526f85';ctx.lineWidth=.035;ctx.beginPath();ctx.moveTo(-.54,-.12);ctx.lineTo(-.49,.18);ctx.moveTo(.54,-.12);ctx.lineTo(.49,.18);ctx.stroke();
  }
  if (character === 'dinosaur' || character === 'dragon') {
    ctx.fillStyle=c[2];ctx.beginPath();ctx.moveTo(-.28,-.42);ctx.lineTo(-.18,-.59);ctx.lineTo(-.08,-.42);ctx.fill();
    ctx.beginPath();ctx.moveTo(.08,-.42);ctx.lineTo(.18,-.59);ctx.lineTo(.28,-.42);ctx.fill();
  }
  if (character === 'lion') {
    ctx.fillStyle='#f8dda0';ctx.beginPath();ctx.ellipse(0,.15,.34,.31,0,0,Math.PI*2);ctx.fill();
  }
  if (character === 'panda') {
    ctx.fillStyle='#262a30';ctx.beginPath();ctx.ellipse(-.21,-.12,.13,.18,-.35,0,Math.PI*2);ctx.ellipse(.21,-.12,.13,.18,.35,0,Math.PI*2);ctx.fill();
  }
  if (character === 'ghost') {
    ctx.globalAlpha=.35;ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(-.18,-.35,.12,.07,-.5,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
  }
  ctx.restore();
}

function drawCharacterMouth(ctx: CanvasRenderingContext2D, expression: FaceExpression, character: string): void {
  const open=clamp(expression.jawOpen), smile=expression.smile, frown=expression.frown;
  const width=(['tomato','strawberry','pineapple','broccoli','orange','avocado'].includes(character)? .17:.19) + smile*.045;
  const y=.34, h=.012+open*.15;
  ctx.beginPath();ctx.moveTo(-width,y-smile*.035+frown*.035);
  ctx.quadraticCurveTo(0,y-h*.35,width,y-smile*.035+frown*.035);
  ctx.quadraticCurveTo(width*.85,y+h,0,y+h*1.05);
  ctx.quadraticCurveTo(-width*.85,y+h,-width,y-smile*.035+frown*.035);
  ctx.closePath();ctx.fillStyle=open>.05?'#35151b':'#733b3a';ctx.fill();
  if(open>.13){ctx.fillStyle='#fff7e8';ctx.fillRect(-width*.62,y-.005,width*1.24,.035);ctx.fillStyle='#d87583';ctx.beginPath();ctx.ellipse(0,y+h*.72,width*.40,Math.max(.008,h*.20),0,0,Math.PI*2);ctx.fill();}
  else {ctx.strokeStyle='#743c3b';ctx.lineWidth=.014;ctx.beginPath();ctx.moveTo(-width*.72,y);ctx.quadraticCurveTo(0,y+.018-smile*.025,width*.72,y);ctx.stroke();}
}
function drawElephantHead(ctx: CanvasRenderingContext2D, expression: FaceExpression): void {
  if (!drawCharacterArtwork(ctx, 'elephant')) {
    // Distinct elephant fallback: high domed forehead, broad fan ears and a tapered cheek line.
    ctx.fillStyle = '#9eacb6'; ctx.strokeStyle = '#71818c'; ctx.lineWidth = .018;
    for (const side of [-1, 1] as const) {
      ctx.save(); ctx.translate(side * .57, -.18); ctx.rotate(side * -.12);
      ctx.beginPath(); ctx.moveTo(0,-.34); ctx.bezierCurveTo(side*.18,-.48,side*.31,-.12,side*.24,.20);
      ctx.bezierCurveTo(side*.18,.43,side*.04,.42,0,.28); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    ctx.beginPath(); ctx.moveTo(0,-.67); ctx.bezierCurveTo(.39,-.66,.52,-.38,.48,-.02);
    ctx.bezierCurveTo(.45,.31,.28,.49,0,.52); ctx.bezierCurveTo(-.28,.49,-.45,.31,-.48,-.02);
    ctx.bezierCurveTo(-.52,-.38,-.39,-.66,0,-.67); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // Trunk remains a separately animated layer, driven by smile and jaw opening.
  const bend = expression.smile * .045 - expression.frown * .025 + expression.jawOpen * .018;
  ctx.beginPath();
  ctx.moveTo(-.025, .045);
  ctx.bezierCurveTo(-.12, .20, -.16, .40 + bend, -.07, .53 + bend);
  ctx.bezierCurveTo(.015, .64 + bend, .20, .59 + bend, .17, .46 + bend);
  ctx.bezierCurveTo(.16, .42 + bend, .13, .40 + bend, .11, .38 + bend);
  ctx.lineWidth = .155; ctx.lineCap = 'round'; ctx.strokeStyle = '#9ba8b1'; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-.025, .045);
  ctx.bezierCurveTo(-.12, .20, -.16, .40 + bend, -.07, .53 + bend);
  ctx.bezierCurveTo(.015, .64 + bend, .20, .59 + bend, .17, .46 + bend);
  ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = .018; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-.07, .11, .035, .022, 0, 0, Math.PI * 2);
  ctx.ellipse(.07, .11, .035, .022, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#66737d'; ctx.fill();
}
function drawElephantMuzzle(ctx: CanvasRenderingContext2D, expression: FaceExpression): void {
  const open=clamp(expression.jawOpen); const smile=expression.smile;
  ctx.beginPath();ctx.moveTo(-.18,.37);ctx.quadraticCurveTo(0,.34+smile*.035,.18,.37);ctx.quadraticCurveTo(.15,.47+open*.08,0,.48+open*.08);ctx.quadraticCurveTo(-.15,.47+open*.08,-.18,.37);ctx.fillStyle=open>.08?'#43252a':'#6f4445';ctx.fill();
  if(open>.15){ctx.fillStyle='#fff8ed';ctx.fillRect(-.09,.375,.18,.035);ctx.fillStyle='#d87986';ctx.beginPath();ctx.ellipse(0,.45,.07,.025,0,0,Math.PI*2);ctx.fill();}
  ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(-.25,.26);ctx.quadraticCurveTo(-.36,.17,-.30,.10);ctx.quadraticCurveTo(-.20,.13,-.20,.25);ctx.fill();ctx.beginPath();ctx.moveTo(.25,.26);ctx.quadraticCurveTo(.36,.17,.30,.10);ctx.quadraticCurveTo(.20,.13,.20,.25);ctx.fill();
}


function mapPosePoint(point: FaceLandmark, videoWidth: number, videoHeight: number, stageWidth: number, stageHeight: number) {
  const scale = Math.max(stageWidth / videoWidth, stageHeight / videoHeight);
  return { x: point.x * videoWidth * scale - (videoWidth * scale - stageWidth) / 2,
    y: point.y * videoHeight * scale - (videoHeight * scale - stageHeight) / 2 };
}

function drawTrackedBody(ctx: CanvasRenderingContext2D, pose: FaceLandmark[] | null | undefined,
  videoWidth: number, videoHeight: number, stageWidth: number, stageHeight: number, character: string) {
  if (!pose || pose.length < 25) return;
  const ids = [11,12,13,14,15,16,23,24];
  if (ids.some(i => !pose[i] || (pose[i].visibility ?? 1) < 0.25)) return;
  const p = (i: number) => mapPosePoint(pose[i], videoWidth, videoHeight, stageWidth, stageHeight);
  const ls=p(11), rs=p(12), le=p(13), re=p(14), lw=p(15), rw=p(16), lh=p(23), rh=p(24);
  const midShoulder={x:(ls.x+rs.x)/2,y:(ls.y+rs.y)/2};
  const midHip={x:(lh.x+rh.x)/2,y:(lh.y+rh.y)/2};
  const palette: Record<string,string> = { monkey:'#25b9a9', elephant:'#9caab4', cat:'#d9a56d', puppy:'#c99a68', panda:'#e9e9e5', lion:'#d99a42', bunny:'#f2dfdc', tomato:'#e74736', strawberry:'#e94f68', pineapple:'#d8ad45', broccoli:'#639c48', orange:'#ed8c2d', avocado:'#729d50', alien:'#6ba85d', dinosaur:'#648e57', monster:'#9363b4', robot:'#718da5', ghost:'#dcecf4', dragon:'#548d68' };
  const color=palette[character] || '#25b9a9';
  ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
  // Arms follow shoulder-elbow-wrist joints. Wrist height relative to shoulder is the hand-up/down signal.
  const arm=(a:{x:number,y:number},b:{x:number,y:number},c:{x:number,y:number})=>{
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);
    ctx.strokeStyle='rgba(9,17,27,.55)';ctx.lineWidth=Math.max(22,stageWidth*.038);ctx.stroke();
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);
    ctx.strokeStyle=color;ctx.lineWidth=Math.max(17,stageWidth*.030);ctx.stroke();
    ctx.beginPath();ctx.arc(c.x,c.y,Math.max(10,stageWidth*.018),0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=2;ctx.stroke();
  };
  arm(ls,le,lw); arm(rs,re,rw);
  // Rounded torso is placed between shoulder and hip landmarks.
  const torsoW=Math.max(70,Math.abs(rs.x-ls.x)*1.18);
  const torsoH=Math.max(90,Math.abs(midHip.y-midShoulder.y)*1.12);
  const top=midShoulder.y-torsoH*.08;
  ctx.beginPath();ctx.moveTo(midShoulder.x-torsoW*.46,top);ctx.quadraticCurveTo(midShoulder.x,top-18,midShoulder.x+torsoW*.46,top);
  ctx.lineTo(midShoulder.x+torsoW*.43,top+torsoH*.78);ctx.quadraticCurveTo(midShoulder.x,top+torsoH,midShoulder.x-torsoW*.43,top+torsoH*.78);ctx.closePath();
  ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='rgba(8,18,27,.55)';ctx.lineWidth=3;ctx.stroke();
  ctx.beginPath();ctx.ellipse(midShoulder.x,top+8,torsoW*.22,10,0,0,Math.PI*2);ctx.fillStyle='rgba(255,255,255,.14)';ctx.fill();
  // Hands are deliberately simple cartoon mitts; wrists are driven by real pose tracking.
  for(const w of [lw,rw]) { ctx.beginPath();ctx.arc(w.x,w.y,Math.max(11,stageWidth*.021),0,Math.PI*2);ctx.fillStyle='#e9b58f';ctx.fill();ctx.strokeStyle='rgba(70,43,34,.45)';ctx.lineWidth=2;ctx.stroke(); }
  ctx.restore();
}

export class MonkeyFaceRenderer {
  private readonly canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private lastPose: { centerX: number; centerY: number; width: number; height: number; roll: number } | null = null;
  private character = 'monkey';
  setCharacter(character: string): void { this.character = character; }

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: true, desynchronized: true });
  }

  draw(
    landmarks: FaceLandmark[],
    expression: FaceExpression,
    videoWidth: number,
    videoHeight: number,
    time = performance.now(),
    poseLandmarks?: FaceLandmark[] | null,
  ): boolean {
    if (!this.ctx) return false;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return false;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const pixelWidth = Math.round(rect.width * dpr);
    const pixelHeight = Math.round(rect.height * dpr);
    if (this.canvas.width !== pixelWidth || this.canvas.height !== pixelHeight) {
      this.canvas.width = pixelWidth;
      this.canvas.height = pixelHeight;
    }

    const pose = createFacePose(landmarks, videoWidth, videoHeight, rect.width, rect.height);
    if (!pose) return false;
    const ctx = this.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);

    // Retain a very small amount of pose smoothing without adding noticeable lag.
    const old = this.lastPose;
    const amount = old ? 0.30 : 1;
    const stable = {
      centerX: old ? old.centerX + (pose.centerX - old.centerX) * amount : pose.centerX,
      centerY: old ? old.centerY + (pose.centerY - old.centerY) * amount : pose.centerY,
      width: old ? old.width + (pose.width - old.width) * amount : pose.width,
      height: old ? old.height + (pose.height - old.height) * amount : pose.height,
      roll: old ? old.roll + (pose.roll - old.roll) * amount : pose.roll,
    };
    this.lastPose = stable;

    drawTrackedBody(ctx, poseLandmarks, videoWidth, videoHeight, rect.width, rect.height, this.character);

    ctx.save();
    ctx.translate(stable.centerX, stable.centerY);
    ctx.rotate(stable.roll);
    const yawCompression = 1 - Math.abs(pose.yaw) * 0.10;
    ctx.scale(stable.width * yawCompression, stable.height);

    // Character-specific head silhouettes. The elephant has broad ears and a live, curved trunk;
    // other entries use the shared expressive face rig with species/food themed styling.
    if (this.character === 'elephant') {
      drawElephantHead(ctx, expression);
    } else {
      drawCharacterHead(ctx, this.character);
      // Facial details are independent live Canvas layers, placed by the selected rig.
    }

    // Independent eyes and mouth stay attached to the selected character's own silhouette.
    const layout = CHARACTER_RIGS[this.character] ?? CHARACTER_RIGS.monkey;
    for (const side of [-1, 1] as const) {
      const x = side * layout.eyeX;
      ctx.save(); ctx.translate(x, layout.browY); ctx.scale(layout.browScale, layout.browScale); ctx.translate(-x, -layout.browY);
      drawBrow(ctx, x, layout.browY, side, expression); ctx.restore();
      ctx.save(); ctx.translate(x, layout.eyeY); ctx.scale(layout.eyeScale, layout.eyeScale); ctx.translate(-x, -layout.eyeY);
      drawEye(ctx, x, layout.eyeY, side === -1 ? expression.rightBlink : expression.leftBlink, side, expression); ctx.restore();
    }
    ctx.save(); ctx.translate(0, layout.mouthY); ctx.scale(layout.mouthScale, layout.mouthScale); ctx.translate(0, -0.34);
    if (this.character === 'elephant') drawElephantMuzzle(ctx, expression);
    else if (['monkey','cat','puppy','panda','lion','bunny'].includes(this.character)) drawMuzzle(ctx, expression, this.character);
    else drawCharacterMouth(ctx, expression, this.character);
    ctx.restore();
    drawTears(ctx, expression, time);

    ctx.restore();
    return true;
  }

  clear(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);
    this.lastPose = null;
  }
}
