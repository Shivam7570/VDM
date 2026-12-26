import * as THREE from 'three';
import { disposeObject3D } from '../utils/geometry';

// ---------- Text and settings you can change ----------
// icon: 'home' | 'chat' | 'calendar' | 'growth'
const SCREEN_SLIDES = [
  { text: 'GET MORE BUYERS', icon: 'home', colors: ['#ff8a34', '#c23a12'] },
  { text: 'AI REPLIES FAST', icon: 'chat', colors: ['#7a5cf0', '#2a1a70'] },
  { text: 'BOOK SITE VISITS', icon: 'calendar', colors: ['#2f6fe0', '#142a66'] },
];
const TAG_TEXT = { left: 'New lead', right: 'AI replied', bottom: 'Visit booked' };
const LEAD_LINES = 13;
const LEAD_COLOR = 0xff6a24;
const SPEED = 1;        // 1.3 = faster intro
const EXPOSURE = 1.1;   // overall brightness
const SLIDE_SECONDS = 3.4;

const PITCH = 1.5;       // distance between city blocks
const VIEW_ANGLE = 0.6;  // final camera direction
const STILL_FRAME = 13;  // shown when reduced motion is on

// time, angle, distance, height angle, look-at height
const CAMERA_PATH = [
  [0, -1.1, 22, 0.05, 3],
  [2.6, -0.5, 15.5, 0.13, 3],
  [4.9, 0.02, 12.8, 0.4, 2.1],
  [7, 0.32, 13, 0.2, 2.7],
  [10, 0.6, 20.6, 0.27, 2.6],
];

// ---------- Helpers ----------
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const clamp01 = (n) => clamp(n, 0, 1);
const mix = (a, b, k) => a + (b - a) * k;
const smooth = (x) => x * x * x * (x * (6 * x - 15) + 10);
const easeOut = (x) => 1 - Math.pow(1 - x, 4);
const easeBack = (x) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
const step = (t, start, duration, ease = smooth) => ease(clamp01((t - start) / duration));
const vec = (x, y, z) => new THREE.Vector3(x, y, z);

function cameraAt(t) {
  const last = CAMERA_PATH.length - 1;
  if (t >= CAMERA_PATH[last][0]) return CAMERA_PATH[last].slice(1);
  let i = 0;
  while (i < last - 1 && t > CAMERA_PATH[i + 1][0]) i++;
  const a = CAMERA_PATH[i];
  const b = CAMERA_PATH[i + 1];
  const before = CAMERA_PATH[i - 1];
  const after = CAMERA_PATH[i + 2];
  const h = b[0] - a[0];
  const u = clamp01((t - a[0]) / h);
  const u2 = u * u;
  const u3 = u2 * u;
  return [1, 2, 3, 4].map((j) => {
    const slopeA = before ? ((b[j] - before[j]) / (b[0] - before[0])) * h : 0;
    const slopeB = after ? ((after[j] - a[j]) / (after[0] - a[0])) * h : 0;
    return (2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * slopeA + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * slopeB;
  });
}

// Same city every time the page loads
function createRandom(seed) {
  let s = seed;
  const next = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return {
    next,
    range: (min, max) => min + (max - min) * next(),
    pick: (list) => list[Math.floor(next() * list.length)],
  };
}

function roundedPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ---------- Shaders ----------
const HASH = `
  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
`;
const HAZE = `
  vec3 haze(vec3 c, vec3 w) {
    float d = distance(w, cameraPosition);
    float edge = smoothstep(4.6, 8.4, length(w.xz));
    float k = max(edge, smoothstep(17.0, 34.0, d) * 0.55);
    float warm = 0.45 * exp(-max(w.y, 0.0) * 1.5) * (1.0 - smoothstep(5.0, 8.0, length(w.xz)));
    return mix(c, mix(vec3(0.055, 0.075, 0.114), vec3(0.20, 0.13, 0.10), warm), k);
  }
`;

// aInfo: seed, style, base height, share of lit windows
// styles: 0 glass, 1 residential, 2 office bands, 3 vertical fins, 9 plain
function createFacadeMaterial(isCylinder, uniforms) {
  const material = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.6,
    metalness: 0.1,
    envMapIntensity: 1.25,
  });
  const varyings = 'varying vec3 vLocal; varying vec3 vFace; varying vec3 vSize; varying vec3 vWorld; varying vec4 vInfo;\n';
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader =
      'attribute vec4 aInfo; attribute vec3 aSize;\n' +
      varyings +
      shader.vertexShader
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvLocal = position; vFace = normal; vSize = aSize; vInfo = aInfo;'
        )
        .replace(
          '#include <project_vertex>',
          '#include <project_vertex>\nvWorld = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;'
        );
    const wallCoordinates = isCylinder
      ? 'float bW = 6.2832 * vSize.x * 0.5; float bU = atan(vLocal.x, vLocal.z) / 6.2832; float bSide = 1.0;'
      : `float bX = step(0.5, abs(vFace.x));
         float bW = mix(vSize.x, vSize.z, bX);
         float bU = mix(vLocal.x, vLocal.z, bX);
         float bSide = bX * 2.0 + step(0.0, vFace.x + vFace.z);`;
    shader.fragmentShader =
      varyings +
      'uniform float uLights; uniform float uStreet;\n' +
      HASH +
      HAZE +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          float bRoof = step(0.5, abs(vFace.y));
          float bStyle = vInfo.y;
          float bPlain = step(8.5, bStyle);
          ${wallCoordinates}
          float bY = (vLocal.y + 0.5) * vSize.y + vInfo.z;
          vec2 bCell = bStyle < 0.5 ? vec2(0.058, 0.088) : bStyle < 1.5 ? vec2(0.078, 0.098) : bStyle < 2.5 ? vec2(0.12, 0.092) : vec2(0.05, 0.09);
          vec2 bGrid = vec2((bU + 0.5) * max(1.0, floor(bW / bCell.x + 0.5)), bY / bCell.y);
          vec2 bId = floor(bGrid);
          vec2 bF = fract(bGrid);
          vec2 bAA = fwidth(bGrid) * 0.7 + 0.001;
          vec2 bLo = bStyle < 0.5 ? vec2(0.045, 0.05) : bStyle < 1.5 ? vec2(0.24, 0.2) : bStyle < 2.5 ? vec2(0.02, 0.24) : vec2(0.2, 0.04);
          float bHi = bStyle < 0.5 ? 0.24 : bLo.y;
          float bWx = smoothstep(bLo.x - bAA.x, bLo.x + bAA.x, bF.x) * smoothstep(bLo.x - bAA.x, bLo.x + bAA.x, 1.0 - bF.x);
          float bWy = smoothstep(bLo.y - bAA.y, bLo.y + bAA.y, bF.y) * smoothstep(bHi - bAA.y, bHi + bAA.y, 1.0 - bF.y);
          float bFar = clamp(max(bAA.x, bAA.y) * 1.8 - 0.7, 0.0, 1.0);
          float bWin = mix(bWx * bWy, (1.0 - 2.0 * bLo.x) * (1.0 - bLo.y - bHi), bFar) * (1.0 - bRoof) * (1.0 - bPlain);
          float bMech = step(0.965, hash(vec2(floor(bId.y / 2.0), vInfo.x * 7.0))) * step(1.2, bY);
          bWin *= 1.0 - bMech;
          vec2 bSeed = vec2(vInfo.x * 31.7 + bSide * 13.0, vInfo.x * 11.3);
          float bH1 = hash(bId + bSeed);
          float bH2 = hash(bId * 1.37 + bSeed.yx + 7.0);
          float bH3 = hash(vec2(floor(bId.x / 5.0), bId.y) + bSeed * 1.9);
          float bH4 = hash(vec2(bId.y, 3.0) + bSeed);
          float bOffice = step(bH3, vInfo.w * 0.75) * step(0.18, bH1) + step(0.955, bH4) * step(0.1, bH1);
          float bHome = step(bH1, vInfo.w * 0.8);
          float bOn = clamp(bStyle > 0.5 && bStyle < 1.5 ? bHome : bOffice, 0.0, 1.0) * step(bH2, uLights);
          float bShop = step(bY, 0.13) * (1.0 - bRoof) * (1.0 - bPlain);
          float bPanel = hash(bId + 3.0);
          vec3 bWall = diffuseColor.rgb * (0.82 + 0.18 * hash(floor(vec2(bU * bW * 60.0, bY * 9.0))));
          bWall *= mix(1.0, 0.6, bMech * step(0.5, fract(bY * 60.0)));
          diffuseColor.rgb = mix(bWall, mix(vec3(0.018, 0.03, 0.045), vec3(0.03, 0.045, 0.06), bPanel), bWin);
          vec2 bEdge = (0.5 - abs(vLocal.xz)) * vSize.xz;
          float bParapet = 1.0 - step(0.022, min(bEdge.x, bEdge.y));
          vec3 bGravel = vec3(0.05, 0.052, 0.056) * (0.7 + 0.6 * hash(floor(vWorld.xz * 50.0))) + bParapet * 0.05;
          diffuseColor.rgb = mix(diffuseColor.rgb, bGravel, bRoof * (1.0 - bPlain));
          float bShade = mix(1.0, mix(0.35, 1.0, smoothstep(0.0, 1.5, bY)), uStreet);
          diffuseColor.rgb *= bShade;`
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
          roughnessFactor = mix(mix(bStyle < 0.5 ? 0.35 : 0.78, 0.045 + 0.05 * bPanel, bWin), 0.9, bRoof);`
        )
        .replace(
          '#include <metalnessmap_fragment>',
          `#include <metalnessmap_fragment>
          float bMetal = bStyle < 0.5 || (bStyle > 2.5 && bStyle < 4.0) ? 0.6 : 0.02;
          metalnessFactor = mix(bMetal, 0.0, bWin) * (1.0 - bRoof);`
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
          vec3 bTilt = vec3(hash(bId + bSeed + 1.0), hash(bId + bSeed + 2.0), hash(bId + bSeed + 4.0)) - 0.5;
          normal = normalize(normal + bTilt * 0.05 * bWin * (1.0 - bFar));`
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          vec3 bLamp = mix(mix(vec3(1.0, 0.56, 0.24), vec3(1.0, 0.76, 0.5), bH2), vec3(0.78, 0.88, 1.0), step(0.8, bH4) * step(bStyle, 0.5));
          float bRoom = mix(0.55, 1.0, smoothstep(0.1, 0.9, bF.y)) * (0.7 + 0.3 * hash(floor(bGrid * vec2(3.0, 2.0))));
          totalEmissiveRadiance += bWin * bOn * bLamp * (0.12 + 0.85 * bH2 * bH2) * mix(bRoom, 0.8, bFar);
          totalEmissiveRadiance += bShop * uStreet * mix(vec3(1.0, 0.6, 0.3), vec3(0.8, 0.9, 1.0), step(0.75, bH1)) * (0.25 + 0.6 * bH2);
          totalEmissiveRadiance += vec3(1.0, 0.42, 0.14) * 0.085 * exp(-bY * 2.6) * uStreet * (1.0 - bRoof) * (1.0 - bWin * 0.6);`
        )
        .replace(
          '#include <dithering_fragment>',
          `#include <dithering_fragment>
          vec3 bN = normalize(vNormal);
          float bFresnel = pow(1.0 - clamp(dot(bN, normalize(vViewPosition)), 0.0, 1.0), 3.0);
          gl_FragColor.rgb += vec3(0.16, 0.2, 0.28) * bWin * (0.25 + bFresnel) * (1.0 - bOn) * smoothstep(-0.2, 0.8, bN.y + 0.4) * 0.35 * bShade;
          gl_FragColor.rgb = haze(gl_FragColor.rgb, vWorld);`
        );
  };
  material.customProgramCacheKey = () => `city-facade-${isCylinder}`;
  return material;
}

const GROUND_FRAGMENT = `
  varying vec3 vWorld;
  uniform float uTime;
  uniform float uOpen;
  uniform float uLights;
  ${HASH}
  ${HAZE}
  const float PITCH = ${PITCH.toFixed(2)};
  // Moving head lights and tail lights
  vec3 traffic(float d, float s, float id) {
    vec3 c = vec3(0.0);
    for (int k = 0; k < 4; k++) {
      float lane = float(k);
      float dir = k < 2 ? 1.0 : -1.0;
      float offset = dir * (k == 0 || k == 2 ? 0.045 : 0.105);
      float v = s * 1.15 * dir - uTime * (0.34 + 0.1 * hash(vec2(id, lane))) + hash(vec2(id, lane + 9.0)) * 20.0;
      float car = step(hash(vec2(floor(v), id * 3.0 + lane)), 0.62);
      float f = fract(v);
      float width = (d - offset) / 0.017;
      float streak = smoothstep(0.0, 0.05, f) * exp(-(1.0 - f) * 7.0) + 0.05;
      c += (k < 2 ? vec3(1.0, 0.84, 0.62) : vec3(1.0, 0.1, 0.05)) * exp(-width * width) * streak * car * 1.5;
    }
    return c;
  }
  void main() {
    vec2 c = vWorld.xz / PITCH;
    vec2 id = floor(c);
    vec2 d = (fract(c) - 0.5) * PITCH;
    float nearest = min(abs(d.x), abs(d.y));
    float road = 1.0 - smoothstep(0.19, 0.195, nearest);
    float n = hash(floor(vWorld.xz * 90.0));
    vec3 k = mix(vec3(0.075, 0.078, 0.085), vec3(0.028, 0.031, 0.038), road) * (0.85 + 0.3 * n);
    float crossing = step(abs(d.x), 0.19) * step(abs(d.y), 0.19);
    k += road * (1.0 - crossing) * 0.17 * (
      (1.0 - smoothstep(0.004, 0.008, abs(d.x))) * step(0.5, fract(vWorld.z * 7.0)) +
      (1.0 - smoothstep(0.004, 0.008, abs(d.y))) * step(0.5, fract(vWorld.x * 7.0)));
    k += 0.13 * step(0.2, abs(d.y)) * step(abs(d.y), 0.26) * step(abs(d.x), 0.17) * step(0.5, fract(d.x * 22.0));
    k += 0.13 * step(0.2, abs(d.x)) * step(abs(d.x), 0.26) * step(abs(d.y), 0.17) * step(0.5, fract(d.y * 22.0));
    vec2 l = vec2(abs(d.x) - 0.21, (fract(vWorld.z / 0.375) - 0.5) * 0.375);
    vec2 m = vec2(abs(d.y) - 0.21, (fract(vWorld.x / 0.375) - 0.5) * 0.375);
    k += uLights * vec3(1.0, 0.55, 0.25) * (exp(-dot(l, l) * 38.0) + exp(-dot(m, m) * 38.0)) * 0.2 * (0.6 + 0.5 * n);
    k += uLights * vec3(1.0, 0.5, 0.22) * 0.05 * exp(-nearest * 5.0);
    k += uLights * (traffic(d.x, vWorld.z, id.x) + traffic(d.y, vWorld.x, id.y + 40.0));
    k = haze(k, vWorld);
    k = mix(vec3(0.055, 0.075, 0.114), k, 1.0 - smoothstep(uOpen - 1.5, uOpen, length(vWorld.xz)));
    gl_FragColor = vec4(k, 1.0);
  }
`;
const UV_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// ---------- City layout ----------
function createLayout(random) {
  const { next, range, pick } = random;
  const boxes = [];
  const cylinders = [];
  const beacons = [];
  const concrete = [0x5b5854, 0x6a6259, 0x454b52, 0x544c46, 0x3a4149, 0x4b4640, 0x62605e];
  const glass = [0x1a222c, 0x202832, 0x171d25, 0x262c33];

  // order: when a flying piece lands (lower = earlier)
  const add = (list, x, z, base, w, h, d, style, lit, color, seed, flies, order, turn = 0) =>
    list.push({ x, y: base + h / 2, z, base, w, h, d, style, lit, color, seed, flies, order, turn });

  const addRoof = (x, z, y, w, d, count, order, flies) => {
    for (let i = 0; i < count; i++) {
      add(
        boxes, x + range(-0.3, 0.3) * w, z + range(-0.3, 0.3) * d, y,
        range(0.06, 0.2) * w + 0.02, range(0.03, 0.08), range(0.06, 0.22) * d + 0.02,
        9, 0, pick([0x3d4146, 0x55585c, 0x2d3034]), next(), flies, order
      );
    }
  };
  // steps: [[from height share, width scale], ...]. notched = recessed corners
  const addTower = (x, z, w, d, h, style, lit, color, steps, notched) => {
    const count = Math.max(2, Math.round(h / 0.62));
    const part = h / count;
    const seed = next() * 9;
    let k = 1;
    for (let i = 0; i < count; i++) {
      steps.forEach(([from, size]) => {
        if (i / count >= from) k = size;
      });
      add(boxes, x, z, i * part, w * k, part, d * k * (notched ? 0.76 : 1), style, lit, color, seed, true, i);
      if (notched) add(boxes, x, z, i * part, w * k * 0.76, part, d * k, style, lit, color, seed, true, i);
    }
    addRoof(x, z, h, w * k * 0.7, d * k * 0.7, 4, count, true);
  };
  const addMast = (x, z, y, h) => {
    add(boxes, x, z, y, 0.035, h * 0.55, 0.035, 9, 0, 0x7d8791, 1, true, 10);
    add(boxes, x, z, y + h * 0.5, 0.014, h * 0.5, 0.014, 9, 0, 0x8d97a1, 1, true, 10);
    beacons.push(x, y + h, z);
  };

  // Landmark towers
  addTower(0, 0, 1.05, 1.05, 5.6, 0, 0.42, 0x1b2530, [[0.62, 0.82], [0.86, 0.6]], true);
  addMast(0, 0, 5.6, 0.95);
  for (let i = 0; i < 17; i++) {
    const h = 4.9 / 17;
    const w = 0.92 - 0.012 * i;
    add(boxes, -PITCH, 0, i * h, w, h * 0.985, w, 0, 0.4, 0x2a333d, 3.3, true, i * 0.55, i * 0.075); // twisted tower
  }
  addRoof(-PITCH, 0, 4.9, 0.4, 0.4, 3, 10, true);
  for (let i = 0; i < 8; i++) {
    add(cylinders, 0, -PITCH, (i * 4.5) / 8, 1.06, 4.5 / 8, 1.06, 2, 0.45, 0x39434e, 5.1, true, i);
  }
  add(cylinders, 0, -PITCH, 4.5, 0.8, 0.22, 0.8, 9, 0, 0x2b3138, 5, true, 9);
  addRoof(0, -PITCH, 4.72, 0.4, 0.4, 3, 9, true);
  for (let i = 0; i < 12; i++) {
    const w = 0.98 * (1 - 0.045 * i - 0.0016 * i * i);
    add(boxes, PITCH, -PITCH, (i * 5.2) / 12, w, 5.2 / 12, w, 3, 0.4, 0x59626c, 7.7, true, i * 0.75);
  }
  addMast(PITCH, -PITCH, 5.2, 0.8);
  addTower(-PITCH, -PITCH, 0.72, 1.08, 5.15, 3, 0.36, 0x4e5862, [], false);
  addTower(-2 * PITCH, 0, 1.05, 1, 3.9, 1, 0.34, 0x6b5f52, [[0.5, 0.8], [0.75, 0.58], [0.9, 0.36]], true);
  addMast(-2 * PITCH, 0, 3.9, 0.45);
  addTower(PITCH, 0, 1, 0.9, 2.5, 2, 0.44, 0x565b61, [], true); // carries the LED screen
  addTower(-2 * PITCH, -PITCH, 0.96, 0.96, 4.2, 0, 0.36, 0x20303c, [[0.88, 0.7]], false);
  addTower(0, -2 * PITCH, 1, 0.8, 3.9, 1, 0.36, 0x57504a, [[0.8, 0.75]], true);

  const landmarks = new Set(['0,0', '-1,0', '0,-1', '1,-1', '-1,-1', '-2,0', '1,0', '-2,-1', '0,-2']);
  const wide = [[0, 0, 1.08, 1.08]];
  const halves = [[-0.275, 0, 0.52, 1.08], [0.275, 0, 0.52, 1.08]];
  const quarters = [[-0.275, -0.275, 0.52, 0.52], [0.275, -0.275, 0.52, 0.52], [-0.275, 0.275, 0.52, 0.52], [0.275, 0.275, 0.52, 0.52]];
  for (let i = -6; i <= 6; i++) {
    for (let j = -6; j <= 6; j++) {
      const cx = i * PITCH;
      const cz = j * PITCH;
      const r = Math.hypot(cx, cz);
      if (landmarks.has(`${i},${j}`) || r > 8.6) continue;
      const front = cx * Math.sin(VIEW_ANGLE) + cz * Math.cos(VIEW_ANGLE);
      const split = next();
      (split < 0.25 ? wide : split < 0.6 ? halves : quarters).forEach(([ox, oz, bw, bd]) => {
        let h = range(0.28, 0.75) + 3.1 * Math.exp((-r * r) / 14) * Math.pow(next(), 1.2);
        if (front > 0.8) h = Math.min(h, range(0.35, 0.95)); // keep the view open
        if (front > 3.6) h = Math.min(h, range(0.22, 0.5));
        const w = bw * range(0.86, 1);
        const d = bd * range(0.86, 1);
        const x = cx + ox;
        const z = cz + oz;
        const style = next() < 0.45 ? 1 : Math.floor(next() * 3.99);
        const lit = range(0.22, 0.42);
        const color = pick(style === 0 ? glass : concrete);
        if (h > 1.7) {
          addTower(x, z, w, d, h, style, lit, color, next() < 0.5 ? [[0.75, 0.8]] : [], next() < 0.5);
          return;
        }
        const seed = next() * 9;
        add(boxes, x, z, 0, w, h, d, style, lit, color, seed, false, 0);
        if (h > 0.6 && next() < 0.6) add(boxes, x, z, h, w * 0.62, range(0.1, 0.3), d * 0.62, style, lit, color, seed, false, 0);
        else addRoof(x, z, h, w, d, 3, 0, false);
      });
    }
  }
  return { boxes, cylinders, beacons };
}

/**
 * Night skyline that assembles itself, then shows ads, leads and bookings.
 * createCityScene({ container, canvas }) => { replay, dispose }
 */
export function createCityScene({ container, canvas }) {
  const isMobile = window.matchMedia('(pointer: coarse)').matches;
  const random = createRandom(4242);
  const { next, range, pick } = random;
  const textures = [];

  // ---------- Renderer ----------
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const dpr = window.devicePixelRatio || 1;
  let pixelRatio = isMobile ? Math.min(dpr, 2) : clamp(dpr, 1.75, 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = EXPOSURE;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0e131d);
  const camera = new THREE.PerspectiveCamera(28, 1, 0.5, 90);

  const canvasTexture = (w, h, paint, isColor = false) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    if (ctx) paint(ctx, w, h);
    const texture = new THREE.CanvasTexture(c);
    if (isColor) texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    textures.push(texture);
    return texture;
  };

  // ---------- Dusk sky, used for glass reflections ----------
  const sky = canvasTexture(1024, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    [[0, '#0c1a36'], [0.28, '#24406e'], [0.41, '#5d7398'], [0.475, '#c98f6c'], [0.5, '#f0a868'], [0.515, '#2a221f'], [1, '#07080a']]
      .forEach(([at, color]) => g.addColorStop(at, color));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 280; i++) {
      const y = range(105, 240);
      ctx.fillStyle = y > 190 ? 'rgba(255,190,140,.07)' : 'rgba(150,175,215,.08)';
      ctx.beginPath();
      ctx.ellipse(next() * w, y, range(30, 120), range(3, 10), 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#10151f';
    for (let i = 0; i < 120; i++) {
      const tall = range(6, 60);
      ctx.fillRect(next() * w, 258 - tall, range(6, 26), tall);
    }
    for (let i = 0; i < 500; i++) {
      ctx.fillStyle = next() < 0.7 ? 'rgba(255,190,110,.8)' : 'rgba(190,215,255,.7)';
      ctx.fillRect(next() * w, range(215, 300), 2, 2);
    }
  }, true);
  sky.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTarget = pmrem.fromEquirectangular(sky);
  scene.environment = envTarget.texture;
  pmrem.dispose();

  // ---------- Lights ----------
  scene.add(new THREE.HemisphereLight(0x7d9cd0, 0x2a1a10, 0.55));
  const dusk = new THREE.DirectionalLight(0xffc9a0, 2.2);
  dusk.position.set(-11, 6.5, 4);
  dusk.castShadow = true;
  dusk.shadow.mapSize.setScalar(isMobile ? 1024 : 2048);
  Object.assign(dusk.shadow.camera, { left: -9, right: 9, top: 9, bottom: -8, near: 0.5, far: 34 });
  dusk.shadow.bias = -0.0008;
  dusk.shadow.normalBias = 0.02;
  scene.add(dusk);

  // ---------- Buildings ----------
  const layout = createLayout(random);
  const facadeUniforms = { uLights: { value: 0.4 }, uStreet: { value: 0 } };
  const randomTurn = () => new THREE.Quaternion().setFromEuler(new THREE.Euler(next() * 6, next() * 6, next() * 6));
  const randomAxis = () => vec(range(-1, 1), range(-1, 1), range(-1, 1)).normalize();
  const UP = vec(0, 1, 0);

  const createBuildings = (geometry, list, isCylinder) => {
    const mesh = new THREE.InstancedMesh(geometry, createFacadeMaterial(isCylinder, facadeUniforms), list.length);
    const info = new Float32Array(list.length * 4);
    const size = new Float32Array(list.length * 3);
    const color = new THREE.Color();
    list.forEach((b, i) => {
      info.set([b.seed, b.style, b.base, b.lit], i * 4);
      size.set([b.w, b.h, b.d], i * 3);
      mesh.setColorAt(i, color.set(b.color));
      const a = next() * 6.28;
      const c = next() * 6.28;
      const r = range(0.7, 2.9);
      b.from = vec(Math.cos(a) * range(10, 17), range(-3, 10), Math.sin(a) * range(10, 17));
      b.swirl = vec(Math.cos(c) * r, range(0.8, 5.4), Math.sin(c) * r);
      b.home = vec(b.x, b.y, b.z);
      b.tumble = randomTurn();
      b.axis = randomAxis();
      b.rest = new THREE.Quaternion().setFromAxisAngle(UP, b.turn);
      b.delay = next() * 0.8;
      b.land = b.flies
        ? 2.7 + Math.min(b.order, 10) * 0.2 + Math.abs(b.x + b.z * 0.7) * 0.07
        : 2.6 + Math.hypot(b.x, b.z) * 0.17 + next() * 0.3;
    });
    geometry.setAttribute('aInfo', new THREE.InstancedBufferAttribute(info, 4));
    geometry.setAttribute('aSize', new THREE.InstancedBufferAttribute(size, 3));
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    scene.add(mesh);
    return { mesh, list };
  };
  const buildingSets = [
    createBuildings(new THREE.BoxGeometry(1, 1, 1), layout.boxes, false),
    createBuildings(new THREE.CylinderGeometry(0.5, 0.5, 1, 72), layout.cylinders, true),
  ];

  // Glass pieces in the intro
  const shardCount = isMobile ? 80 : 150;
  const shardMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.06, metalness: 0.85, clearcoat: 1, envMapIntensity: 1.8 }),
    shardCount
  );
  shardMesh.frustumCulled = false;
  scene.add(shardMesh);
  const flyingParts = layout.boxes.filter((b) => b.flies && b.style < 9);
  const shardColor = new THREE.Color();
  const shards = Array.from({ length: shardCount }, (_, i) => {
    const a = next() * 6.28;
    const c = next() * 6.28;
    const r = 0.5 + 2.8 * Math.sqrt(next());
    const goal = pick(flyingParts);
    shardMesh.setColorAt(i, shardColor.set(pick([0x9fb4cc, 0x5d7898, 0xd8c2ac, 0x33485f])));
    return {
      from: vec(Math.cos(a) * range(9, 16), range(-4, 11), Math.sin(a) * range(9, 16)),
      swirl: vec(Math.cos(c) * r, range(0.2, 6), Math.sin(c) * r),
      home: goal.home,
      tumble: randomTurn(),
      axis: randomAxis(),
      size: vec(range(0.05, 0.2), range(0.1, 0.45), 0.012),
      delay: next(),
      land: goal.land + next() * 0.5,
      speed: range(0.5, 1.2),
    };
  });

  // ---------- Streets ----------
  const groundUniforms = { uTime: { value: 0 }, uOpen: { value: 0 }, uLights: { value: 0 } };
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 22),
    new THREE.ShaderMaterial({
      uniforms: groundUniforms,
      vertexShader: `
        varying vec3 vWorld;
        void main() {
          vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
        }
      `,
      fragmentShader: GROUND_FRAGMENT,
    })
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  const glowMap = canvasTexture(64, 64, (ctx) => {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.2, 'rgba(255,255,255,.5)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  });
  const glowOptions = { map: glowMap, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false };
  const addPoints = (positions, size, color) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const points = new THREE.Points(geometry, new THREE.PointsMaterial({ ...glowOptions, size, color }));
    points.frustumCulled = false;
    scene.add(points);
    return points;
  };
  const lampPositions = [];
  for (let i = -4; i < 4; i++) {
    for (let j = -15; j <= 15; j++) {
      const a = (i + 0.5) * PITCH;
      const b = (j + 0.5) * 0.375;
      if (Math.hypot(a, b) > 5.8) continue;
      [-0.21, 0.21].forEach((s) => lampPositions.push(a + s, 0.13, b, b, 0.13, a + s));
    }
  }
  const lamps = addPoints(lampPositions, 0.095, 0xffb274);
  const beacons = addPoints(layout.beacons, 0.3, 0xff3522);

  // ---------- Rooftop LED screen ----------
  const drawScreenIcon = (ctx, name) => {
    ctx.fillStyle = ctx.strokeStyle = '#fff';
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.lineWidth = 18;
    if (name === 'home') {
      ctx.beginPath();
      [[-150, 10], [0, -125], [150, 10], [108, 10], [108, 125], [38, 125], [38, 40], [-38, 40], [-38, 125], [-108, 125], [-108, 10]]
        .forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.fill();
    } else if (name === 'chat') {
      roundedPath(ctx, -150, -115, 300, 190, 46);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-90, 60);
      ctx.lineTo(-90, 130);
      ctx.lineTo(-10, 60);
      ctx.fill();
      ctx.fillStyle = '#5a3fd0';
      [-70, 0, 70].forEach((x) => {
        ctx.beginPath();
        ctx.arc(x, -20, 19, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (name === 'calendar') {
      roundedPath(ctx, -125, -95, 250, 220, 30);
      ctx.stroke();
      ctx.fillRect(-125, -45, 250, 18);
      ctx.beginPath();
      ctx.moveTo(-65, -125);
      ctx.lineTo(-65, -70);
      ctx.moveTo(65, -125);
      ctx.lineTo(65, -70);
      ctx.moveTo(-50, 45);
      ctx.lineTo(-12, 82);
      ctx.lineTo(58, 8);
      ctx.stroke();
    } else {
      [60, 105, 155, 215].forEach((h, i) => ctx.fillRect(-150 + i * 80, 115 - h, 54, h));
    }
  };
  const slides = SCREEN_SLIDES.map(({ text, icon, colors }) =>
    canvasTexture(896, 502, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, colors[0]);
      g.addColorStop(1, colors[1]);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.translate(w / 2, 185);
      drawScreenIcon(ctx, icon);
      ctx.restore();
      ctx.fillStyle = '#fff';
      ctx.font = '700 100px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, w / 2, 415, 830);
    })
  );
  const screen = new THREE.Group();
  screen.position.set(PITCH, 2.5, 0.1);
  screen.rotation.y = VIEW_ANGLE;
  scene.add(screen);
  const steel = new THREE.MeshStandardMaterial({ color: 0x20252c, roughness: 0.5, metalness: 0.8 });
  const addSteel = (w, h, d, x, y, z) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), steel);
    mesh.position.set(x, y, z);
    screen.add(mesh);
  };
  addSteel(1.83, 1.06, 0.08, 0, 0.82, -0.045);
  addSteel(1.4, 0.025, 0.025, 0, 0.16, -0.05);
  [-0.6, -0.2, 0.2, 0.6].forEach((x) => addSteel(0.035, 0.5, 0.035, x, 0.2, -0.05));
  const ledUniforms = {
    uA: { value: slides[0] },
    uB: { value: slides[1 % slides.length] },
    uWipe: { value: 0 },
    uPower: { value: 0 },
  };
  const led = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 0.98),
    new THREE.ShaderMaterial({
      uniforms: ledUniforms,
      vertexShader: UV_VERTEX,
      fragmentShader: `
        uniform sampler2D uA;
        uniform sampler2D uB;
        uniform float uWipe;
        uniform float uPower;
        varying vec2 vUv;
        void main() {
          float edge = smoothstep(uWipe * 1.2 - 0.2, uWipe * 1.2, vUv.x);
          vec3 c = mix(texture2D(uB, vUv).rgb, texture2D(uA, vUv).rgb, edge);
          float x = (vUv.x - uWipe * 1.2 + 0.1) / 0.03;
          float line = exp(-x * x) * step(0.001, uWipe) * step(uWipe, 0.999);
          vec2 g = abs(fract(vUv * vec2(224.0, 126.0)) - 0.5);
          float pixels = 1.0 - 0.22 * smoothstep(0.25, 0.5, max(g.x, g.y));
          float on = smoothstep(0.0, 1.0, uPower * 2.2 - abs(vUv.y - 0.5) * 2.4);
          gl_FragColor = vec4((c * pixels + line * 0.6) * on * 0.95 + 0.01, 1.0);
        }
      `,
    })
  );
  led.position.set(0, 0.82, 0.002);
  screen.add(led);
  const screenGlow = new THREE.Sprite(new THREE.SpriteMaterial({ ...glowOptions, color: 0xff8a4a }));
  screenGlow.scale.set(3.6, 2.5, 1);
  screenGlow.position.set(0, 0.8, -0.3);
  const screenLight = new THREE.PointLight(0xff9a5a, 0, 3.5, 2);
  screenLight.position.set(0, 0.7, 1);
  screen.add(screenGlow, screenLight);

  // ---------- Leads flying to the main tower ----------
  const leadStarts = [];
  const leads = Array.from({ length: LEAD_LINES }, (_, i) => {
    const angle = VIEW_ANGLE - 1.9 + (3.8 * i) / Math.max(1, LEAD_LINES - 1) + range(-0.12, 0.12);
    const r = range(2.8, 4.9);
    const start = vec(Math.sin(angle) * r, 0.62, Math.cos(angle) * r);
    const end = vec(Math.sin(angle) * 0.5, 4.35 + range(-0.7, 0.7), Math.cos(angle) * 0.5);
    const middle = start.clone().lerp(end, 0.5);
    middle.set(middle.x * 1.12, Math.max(start.y, end.y) + range(0.2, 0.9), middle.z * 1.12);
    const uniforms = { uHead: { value: -1 }, uPower: { value: 0 }, uColor: { value: new THREE.Color(LEAD_COLOR) } };
    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(start, middle, end), 70, 0.0125, 6),
      new THREE.ShaderMaterial({
        uniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: UV_VERTEX,
        fragmentShader: `
          uniform float uHead;
          uniform float uPower;
          uniform vec3 uColor;
          varying vec2 vUv;
          void main() {
            float behind = uHead - vUv.x;
            float k = step(0.0, behind) * exp(-behind * 6.0);
            gl_FragColor = vec4(mix(uColor, vec3(1.0, 0.88, 0.7), k * k), (0.13 + k) * uPower * smoothstep(0.0, 0.05, vUv.x));
          }
        `,
      })
    );
    scene.add(mesh);
    leadStarts.push(start.x, start.y + 0.03, start.z);
    return { uniforms, speed: range(0.3, 0.42), offset: range(0, 1.7) };
  });
  const leadDots = addPoints(leadStarts, 0.34, 0xff8a3c);

  const half = 0.62;
  const ringPoints = [vec(-half, 0, -half), vec(half, 0, -half), vec(half, 0, half), vec(-half, 0, half)];
  const scanRings = [0, 1, 2].map(() => {
    const ring = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(ringPoints),
      new THREE.LineBasicMaterial({ color: 0xff9a50, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    scene.add(ring);
    return ring;
  });

  // ---------- Floating tags ----------
  const TAG_HEIGHT = 0.68;
  // x = right, y = up, z = towards the camera
  const fromView = (x, y, z) =>
    vec(x * Math.cos(VIEW_ANGLE) + z * Math.sin(VIEW_ANGLE), y, -x * Math.sin(VIEW_ANGLE) + z * Math.cos(VIEW_ANGLE));
  const drawTagIcon = (ctx, name) => {
    ctx.beginPath();
    if (name === 'person') {
      ctx.arc(0, -20, 23, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 54, 44, Math.PI * 1.08, Math.PI * 1.92);
    } else if (name === 'chat') {
      ctx.moveTo(-46, -38);
      ctx.lineTo(46, -38);
      ctx.lineTo(46, 24);
      ctx.lineTo(-8, 24);
      ctx.lineTo(-32, 48);
      ctx.lineTo(-32, 24);
      ctx.lineTo(-46, 24);
      ctx.closePath();
    } else {
      ctx.moveTo(-40, 2);
      ctx.lineTo(-10, 32);
      ctx.lineTo(42, -28);
    }
    ctx.stroke();
  };
  const tags = [
    { text: TAG_TEXT.left, icon: 'person', color: '#ff8a3c', at: fromView(-3.15, 5.35, -0.6), to: vec(-3, 4.3, 0), start: 7.5 },
    { text: TAG_TEXT.right, icon: 'chat', color: '#a48dff', at: fromView(3.3, 5.1, -0.4), to: vec(PITCH, 5.2, -PITCH), start: 8 },
    { text: TAG_TEXT.bottom, icon: 'check', color: '#4fd08a', at: fromView(-3.05, 2.75, 2.3), to: fromView(-2.6, 0.75, 2), start: 8.5 },
  ].map((tag) => {
    const measure = document.createElement('canvas').getContext('2d');
    const font = '600 124px system-ui, sans-serif';
    let textWidth = tag.text.length * 66;
    if (measure) {
      measure.font = font;
      textWidth = measure.measureText(tag.text).width;
    }
    const w = Math.ceil(260 + textWidth + 74);
    const map = canvasTexture(w, 272, (ctx) => {
      roundedPath(ctx, 8, 8, w - 16, 256, 128);
      ctx.fillStyle = 'rgba(16,20,30,.92)';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(255,255,255,.34)';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(136, 136, 92, 0, Math.PI * 2);
      ctx.fillStyle = tag.color;
      ctx.fill();
      ctx.save();
      ctx.translate(136, 136);
      ctx.strokeStyle = '#12141a';
      ctx.lineWidth = 17;
      ctx.lineCap = ctx.lineJoin = 'round';
      drawTagIcon(ctx, tag.icon);
      ctx.restore();
      ctx.font = font;
      ctx.fillStyle = '#fff';
      ctx.textBaseline = 'middle';
      ctx.fillText(tag.text, 260, 142);
    }, true);
    const label = new THREE.Mesh(
      new THREE.PlaneGeometry((TAG_HEIGHT * w) / 272, TAG_HEIGHT),
      new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false, depthWrite: false })
    );
    label.renderOrder = 6;
    const line = new THREE.Mesh(
      new THREE.CylinderGeometry(0.011, 0.011, 1, 6),
      new THREE.MeshBasicMaterial({ color: tag.color, transparent: true, opacity: 0.85, toneMapped: false })
    );
    const dot = new THREE.Sprite(new THREE.SpriteMaterial({ ...glowOptions, color: tag.color, opacity: 1 }));
    dot.position.copy(tag.to);
    scene.add(label, line, dot);
    return { ...tag, label, line, dot };
  });

  // ---------- State ----------
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = motionQuery.matches;
  let time = reducedMotion ? STILL_FRAME : 0;
  let cityReady = false;
  let yaw = 0;
  let yawVelocity = 0;
  let dragX = null;
  let targetX = 0;
  let targetY = 0;
  let mouseX = 0;
  let mouseY = 0;
  let isVisible = false;
  let lastTime = performance.now();
  let smoothDelta = 0.016;
  let averageDelta = 0.016;
  let frames = 0;
  const previousOpacity = canvas.style.opacity;
  const previousTouchAction = container.style.touchAction;
  container.style.touchAction = 'pan-y';

  const matrix = new THREE.Matrix4();
  const position = vec(0, 0, 0);
  const quaternion = new THREE.Quaternion();
  const scale = vec(1, 1, 1);
  const temp = vec(0, 0, 0);
  const swirlTo = (p, angle) => {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return temp.set(p.x * c + p.z * s, p.y, p.z * c - p.x * s);
  };

  // Moves every building part. Only runs until the city is finished.
  function assembleCity(t) {
    buildingSets.forEach(({ mesh, list }) => {
      list.forEach((b, i) => {
        if (b.flies) {
          const arrive = step(t, b.delay, 2.4, easeOut);
          const k = step(t, b.land, 1.55);
          const down = step(t, b.land + 0.45, 1.4);
          position.lerpVectors(b.from, swirlTo(b.swirl, 0.36 * t - (1 - arrive) * 2), arrive);
          const hover = position.y + 0.08 * Math.sin(t + b.order) * (1 - k);
          position.lerp(b.home, k);
          position.y = mix(mix(hover, Math.max(hover, b.home.y + 1.2), k), b.home.y, down);
          quaternion.setFromAxisAngle(b.axis, t * 0.5).multiply(b.tumble).slerp(b.rest, k);
          const size = mix(b.style > 8 ? 0.001 : 0.5, 1, k) * (0.3 + 0.7 * arrive);
          scale.set(b.w * size, b.h * size, b.d * size);
        } else {
          const k = step(t, b.land, 1.5);
          position.set(b.x, b.y * k - 0.002, b.z);
          quaternion.copy(b.rest);
          if (k > 0) scale.set(b.w, Math.max(0.0001, b.h * k), b.d);
          else scale.setScalar(0.0001);
        }
        mesh.setMatrixAt(i, matrix.compose(position, quaternion, scale));
      });
      mesh.instanceMatrix.needsUpdate = true;
    });
    shardMesh.visible = t < 6.8;
    if (shardMesh.visible) {
      shards.forEach((s, i) => {
        const arrive = step(t, s.delay, 2.3, easeOut);
        const k = step(t, s.land, 1.5);
        position.lerpVectors(s.from, swirlTo(s.swirl, 0.5 * t * s.speed - (1 - arrive) * 2.6), arrive);
        position.lerp(s.home, k);
        position.y += Math.sin(k * Math.PI) * 0.7;
        quaternion.setFromAxisAngle(s.axis, t * s.speed).multiply(s.tumble);
        const size = (1 - step(t, s.land + 0.8, 0.7)) * (0.4 + 0.6 * arrive);
        scale.copy(s.size).multiplyScalar(Math.max(0.0001, size));
        shardMesh.setMatrixAt(i, matrix.compose(position, quaternion, scale));
      });
      shardMesh.instanceMatrix.needsUpdate = true;
    }
    renderer.shadowMap.needsUpdate = true;
  }

  function draw() {
    const t = time;
    if (t < 8) cityReady = false;
    if (!cityReady) {
      assembleCity(t);
      cityReady = t >= 8;
    }

    // Lights come on
    facadeUniforms.uStreet.value = step(t, 4.4, 1.8);
    facadeUniforms.uLights.value = 0.4 + 0.7 * step(t, 5, 2.6);
    ground.visible = t > 2.3;
    groundUniforms.uTime.value = t;
    groundUniforms.uOpen.value = 0.01 + 11 * step(t, 2.3, 2.8);
    groundUniforms.uLights.value = step(t, 4.8, 1.6);
    lamps.material.opacity = 0.75 * step(t, 5, 1.4);
    beacons.material.opacity = step(t, 6.4, 0.8) * (0.45 + 0.45 * Math.sin(t * 2.2));

    // Camera
    const [angle, distance, tilt, lookY] = cameraAt(t);
    const idle = step(t, 9.4, 2.5);
    const fit = Math.max(1, 1.14 / camera.aspect); // moves back on narrow cards
    const az = angle + 0.09 * Math.sin((t - 9.4) * 0.16) * idle + mouseX * 0.26 - yaw;
    const el = clamp(tilt + 0.02 * Math.sin(t * 0.2) * idle + mouseY * 0.14, 0.05, 1.1);
    const far = distance * fit;
    camera.position.set(
      Math.sin(az) * Math.cos(el) * far,
      lookY + Math.sin(el) * far,
      Math.cos(az) * Math.cos(el) * far
    );
    camera.lookAt(0, lookY, 0);

    // LED screen
    const raise = step(t, 5.4, 1);
    const power = step(t, 6.4, 1.1);
    screen.visible = raise > 0;
    screen.scale.set(1, Math.max(0.001, raise), 1);
    ledUniforms.uPower.value = power;
    screenGlow.material.opacity = 0.22 * power;
    screenLight.intensity = 4 * power;
    const slideTime = Math.max(0, t - 7.2) / SLIDE_SECONDS;
    const slide = Math.floor(slideTime);
    ledUniforms.uA.value = slides[slide % slides.length];
    ledUniforms.uB.value = slides[(slide + 1) % slides.length];
    ledUniforms.uWipe.value = smooth(clamp01((slideTime - slide - 0.72) / 0.28));

    // Leads
    const leadsIn = step(t, 6.9, 1.4);
    leads.forEach(({ uniforms, speed, offset }) => {
      uniforms.uPower.value = leadsIn;
      uniforms.uHead.value = (Math.max(0, t - 6.9) * speed + offset) % 1.8;
    });
    leadDots.material.opacity = leadsIn * (0.55 + 0.3 * Math.sin(t * 2.4));
    scanRings.forEach((ring, i) => {
      const u = (t * 0.16 + i / 3) % 1;
      ring.position.y = u * 3.4;
      ring.material.opacity = 0.95 * Math.sin(u * Math.PI) * leadsIn;
    });

    // Tags always face the viewer
    tags.forEach(({ label, line, dot, at, to, start }, i) => {
      const lineIn = step(t, start - 0.35, 0.9);
      const y = at.y + 0.05 * Math.sin(t * 0.9 + i * 2);
      label.visible = t > start;
      line.visible = dot.visible = lineIn > 0;
      label.position.set(at.x, y, at.z);
      label.quaternion.copy(camera.quaternion);
      label.scale.setScalar(Math.max(0.001, step(t, start, 1.1, easeBack)));
      temp.set(at.x, y - TAG_HEIGHT / 2, at.z).sub(to);
      const length = temp.length() * lineIn;
      temp.normalize();
      line.quaternion.setFromUnitVectors(UP, temp);
      line.scale.set(1, Math.max(0.001, length), 1);
      line.position.copy(to).addScaledVector(temp, length / 2);
      dot.scale.setScalar(Math.max(0.001, 0.45 * lineIn * (1 + 0.2 * Math.sin(t * 3 + i))));
    });

    canvas.style.opacity = String(smooth(clamp01(t / 0.8)));
    renderer.render(scene, camera);
  }

  // ---------- Resize and controls ----------
  const handleResize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    draw();
  };
  const onPointerDown = (e) => {
    dragX = e.clientX;
    yawVelocity = 0;
    container.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (dragX !== null) {
      const move = (e.clientX - dragX) * 0.006;
      yaw += move;
      yawVelocity = clamp(move * 30, -2.5, 2.5);
      dragX = e.clientX;
      if (reducedMotion) draw();
      return;
    }
    if (reducedMotion || e.pointerType === 'touch') return;
    const rect = container.getBoundingClientRect();
    targetX = clamp((e.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5);
    targetY = clamp((e.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5);
  };
  const onPointerEnd = () => {
    dragX = null;
  };
  const onPointerLeave = () => {
    targetX = 0;
    targetY = 0;
  };
  const onMotionChange = (e) => {
    reducedMotion = e.matches;
    if (reducedMotion) {
      time = Math.max(time, STILL_FRAME);
      draw();
    }
  };
  container.addEventListener('pointerdown', onPointerDown);
  container.addEventListener('pointermove', onPointerMove);
  container.addEventListener('pointerup', onPointerEnd);
  container.addEventListener('pointercancel', onPointerEnd);
  container.addEventListener('pointerleave', onPointerLeave);
  motionQuery.addEventListener('change', onMotionChange);

  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);
  // The intro starts when the card scrolls into view
  const intersectionObserver = new IntersectionObserver(
    ([entry]) => {
      isVisible = entry.isIntersecting;
    },
    { threshold: 0.15 }
  );
  intersectionObserver.observe(container);
  handleResize();

  let rafId = 0;
  const loop = (now) => {
    rafId = requestAnimationFrame(loop);
    const dt = clamp((now - lastTime) / 1000, 0, 0.05);
    lastTime = now;
    if (!isVisible || reducedMotion || dt === 0) return;
    smoothDelta += (dt - smoothDelta) * 0.2;
    time += smoothDelta * SPEED;

    // Lowers the resolution a little if the device cannot keep up
    averageDelta += (dt - averageDelta) * 0.04;
    frames++;
    if (frames > 90 && averageDelta > 0.024 && pixelRatio > 1) {
      pixelRatio = Math.max(1, pixelRatio * 0.8);
      renderer.setPixelRatio(pixelRatio);
      handleResize();
      frames = 0;
      averageDelta = 0.016;
    }

    const follow = 1 - Math.exp(-smoothDelta * 3.5);
    mouseX += (targetX - mouseX) * follow;
    mouseY += (targetY - mouseY) * follow;
    if (dragX === null) {
      yaw += yawVelocity * smoothDelta;
      yawVelocity *= Math.exp(-smoothDelta * 1.8);
      yaw *= Math.exp(-smoothDelta * 0.25); // slowly returns to the best angle
    }
    draw();
  };
  rafId = requestAnimationFrame(loop);

  return {
    replay() {
      if (!reducedMotion) time = 0;
      yaw = 0;
      yawVelocity = 0;
      draw();
    },
    dispose() {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerup', onPointerEnd);
      container.removeEventListener('pointercancel', onPointerEnd);
      container.removeEventListener('pointerleave', onPointerLeave);
      motionQuery.removeEventListener('change', onMotionChange);
      canvas.style.opacity = previousOpacity;
      container.style.touchAction = previousTouchAction;
      [...buildingSets.map((set) => set.mesh), shardMesh].forEach((mesh) => mesh.dispose());
      disposeObject3D(scene);
      textures.forEach((texture) => texture.dispose());
      envTarget.dispose();
      dusk.dispose();
      renderer.dispose();
    },
  };
}
