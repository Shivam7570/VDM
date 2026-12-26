import * as THREE from 'three';
import {
  GLOBE_CITIES,
  WAVE_PEAKS,
  getCurveFrame,
  pickRandom,
  randomSign,
  trefoilKnotPoint,
} from './config';

const { PI, sin, cos, sqrt, floor, pow, exp, random: R } = Math;
const smoothstep = THREE.MathUtils.smoothstep;

/** Stage 0: Flowing lead funnel */
function sampleFunnel() {
  const q = R();
  const a = R() * 2 * PI;

  if (q < 0.2) {
    const r = 1.5 * sqrt(R());
    return [r * cos(a), 1.01 + R() * 1.85, r * sin(a)];
  }
  if (q < 0.3) {
    const r = 0.07 * R();
    return [r * cos(a), -1.9 + R() * 2.8, r * sin(a)];
  }
  if (q < 0.45) {
    const r = 0.4 + floor(R() * 6) * 0.34;
    return [r * cos(a), -1.95, r * sin(a)];
  }

  const t = q < 0.53 ? 1 : q < 0.66 ? floor(R() * 8) / 8 : R();
  const r = 0.12 + 1.98 * pow(t, 1.15);
  return [r * cos(a), -1.7 + 2.65 * t, r * sin(a)];
}

/** Stage 1: Flapping butterfly wings */
function sampleButterfly() {
  const q = R();
  const s = randomSign();

  if (q < 0.04) {
    const t = R() * 2 - 1;
    const a = R() * 2 * PI;
    const w = 0.07 * sqrt(1 - t * t);
    return [w * cos(a), t * 0.5, w * sin(a)];
  }
  if (q < 0.06) {
    const t = R();
    return [s * 0.65 * pow(t, 1.3), 0.45 + sin(t * 1.6), 0.1];
  }

  const upperWing = R() < 0.6;
  const e = R();
  const u = e < 0.3 ? floor(R() * 10) / 9 : R();
  const v = e > 0.62 ? 0.97 + R() * 0.03 : sqrt(R());
  const angle = ((upperWing ? -6 + 66 * u : -84 + 74 * u) * PI) / 180;
  const r = v * (upperWing ? 2.7 : 1.9) * pow(sin(PI * u) + 0.0001, 0.45);

  return [
    s * (0.05 + r * cos(angle)),
    r * sin(angle),
    0.35 * v * v + 0.12 * v * sin(u * 10),
  ];
}

/** Stage 2: Data waves terrain silhouette */
function sampleWaves() {
  const u = R();
  const v = R();
  const mask = smoothstep(v, 0.2, 0.6) * (1 - 0.6 * smoothstep(v, 0.8, 1));
  let h = 0.13 * sin(u * 12 + v * 6);

  for (const [center, width, amp] of WAVE_PEAKS) {
    h += mask * amp * exp(-pow((u - center - (v - 0.7) * 0.1) / width, 2));
  }

  return [(u - 0.5) * 5.2, -0.9 + v * 0.75 + h + 0.03, 0.5 - v * 1.8];
}

/** Stage 3: Orbital ring surrounding the infinity core */
function sampleRing() {
  const a = R() * 2 * PI;
  const r = 2 + 1.1 * sqrt(R());
  return [r * cos(a), r * sin(a), (R() - 0.5) * 1.4];
}

/** Stage 4: Trefoil knot tube surface */
function sampleKnot() {
  const frame = getCurveFrame(trefoilKnotPoint, R() * 2 * PI);
  const a = R() * 2 * PI;
  return frame.p
    .addScaledVector(frame.n, 0.34 * cos(a))
    .addScaledVector(frame.b, 0.34 * sin(a))
    .toArray();
}

/** Stage 5: Connected network globe with latitude/longitude rings and city arcs */
function sampleGlobe() {
  const q = R();
  const r = 1.65;
  const a = R() * 2 * PI;

  if (q < 0.28) {
    const theta = ((floor(R() * 7) + 1) * PI) / 8;
    return [r * sin(theta) * cos(a), r * cos(theta), r * sin(theta) * sin(a)];
  }
  if (q < 0.54) {
    const lon = (floor(R() * 12) * PI) / 6;
    const theta = R() * PI;
    return [r * sin(theta) * cos(lon), r * cos(theta), r * sin(theta) * sin(lon)];
  }
  if (q < 0.78) {
    const i = floor(R() * GLOBE_CITIES.length);
    const A = GLOBE_CITIES[i];
    const B = GLOBE_CITIES[(i + 2) % GLOBE_CITIES.length];
    const t = R();
    const p = A.map((v, k) => v + (B[k] - v) * t);
    const mag = Math.hypot(...p) || 1;
    const h = r + 0.55 * sin(PI * t);
    return p.map((v) => (v / mag) * h);
  }
  if (q < 0.88) {
    return pickRandom(GLOBE_CITIES).map((v) => v * r + (R() - 0.5) * 0.13);
  }
  return [2.35 * cos(a), 0.5 * cos(a), 2.35 * sin(a)];
}

export const DOT_SHAPE_SAMPLERS = [
  sampleFunnel,
  sampleButterfly,
  sampleWaves,
  sampleRing,
  sampleKnot,
  sampleGlobe,
];

/**
 * Generate a BufferGeometry holding all 6 morph-target point cloud positions and random seeds.
 */
export function buildMorphParticlesGeometry(count) {
  const buffers = DOT_SHAPE_SAMPLERS.map(() => new Float32Array(count * 3));
  const seeds = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    DOT_SHAPE_SAMPLERS.forEach((sampleFn, shapeIdx) => {
      const point = sampleFn().map((v) => v + (R() - 0.5) * 0.03);
      buffers[shapeIdx].set(point, i * 3);
    });

    seeds.set([R(), R(), R()], i * 3);
  }

  const geometry = new THREE.BufferGeometry();
  buffers.forEach((buffer, idx) => {
    geometry.setAttribute(
      idx === 0 ? 'position' : `p${idx}`,
      new THREE.BufferAttribute(buffer, 3)
    );
  });
  geometry.setAttribute('seed', new THREE.BufferAttribute(seeds, 3));

  return geometry;
}
