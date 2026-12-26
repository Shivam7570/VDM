import * as THREE from 'three';

export const PALETTE = {
  lavender: '#8F84E8',
  silver: '#B4B8C5',
  white: '#E8EAF2',
};

export const SCENE_COLORS = {
  dark: '#0B0B0B',
  dusk: '#0b0a12',
  violet: '#170c2e',
  navy: '#02040c',
};

export const PARTICLE_COUNTS = {
  mobile: 7000,
  desktop: 13000,
};

export const STAGE_COUNT = 6;

export const WAVE_PEAKS = [
  [0.53, 0.07, 1.65],
  [0.41, 0.06, 0.95],
  [0.3, 0.05, 0.62],
  [0.2, 0.045, 0.4],
  [0.64, 0.05, 0.6],
  [0.79, 0.055, 0.45],
];

export const GLOBE_CITIES = Array.from({ length: 9 }, (_, i) => {
  const y = 1 - (i + 0.5) / 4.5;
  const r = Math.sqrt(1 - y * y);
  const angle = i * 2.4;
  return [r * Math.cos(angle), y, r * Math.sin(angle)];
});

const Z_AXIS = new THREE.Vector3(0, 0, 1);

/**
 * Convert a hex color string (e.g. "#A78BFA") into a GLSL `vec3(r,g,b)` literal.
 */
export function hexToGlslVec3(hex) {
  const channels = [1, 3, 5].map((i) =>
    (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3)
  );
  return `vec3(${channels.join(',')})`;
}

export function pickRandom(array) {
  return array[Math.floor(Math.random() * array.length)];
}

export function randomSign() {
  return Math.random() < 0.5 ? -1 : 1;
}

/**
 * Compute an orthonormal frame (position, normal, binormal) along a 3D curve.
 */
export function getCurveFrame(curveFn, t) {
  const p = curveFn(t);
  const tangent = curveFn(t + 0.001).sub(p).normalize();
  const n = tangent.clone().cross(Z_AXIS).normalize();
  const b = tangent.cross(n).normalize();
  return { p, n, b };
}

/**
 * Parametric trefoil knot curve used by both dot particles and knot morph geometry.
 */
export function trefoilKnotPoint(t) {
  return new THREE.Vector3(
    Math.sin(t) + 2 * Math.sin(2 * t),
    2 * Math.cos(2 * t) - Math.cos(t),
    -0.9 * Math.sin(3 * t)
  ).multiplyScalar(0.6);
}
