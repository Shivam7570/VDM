import * as THREE from 'three';

export const EXPERTISE_COLORS = {
  lavender: '#A78BFA',
  pale: '#d9cffc',
  silver: '#C0C0C0',
  white: '#FFFFFF',
  dark: '#1d1829',
  bg: '#0b0a10',
  glow: '#c9b8ff',
  rim: '#b9a3ff',
  floorBase: '#231d33',
};

export const STATION_SPACING = 1.9;

/**
 * Create a rounded-corner extruded box centered at the origin.
 */
export function createRoundedBox(width, height, depth, radius) {
  const b = Math.min(radius, 0.05, depth * 0.3);
  const x = width / 2 - b;
  const y = height / 2 - b;
  const q = Math.min(radius, x * 0.95, y * 0.95);

  const shape = new THREE.Shape();
  shape.moveTo(-x + q, -y);
  shape.lineTo(x - q, -y);
  shape.quadraticCurveTo(x, -y, x, -y + q);
  shape.lineTo(x, y - q);
  shape.quadraticCurveTo(x, y, x - q, y);
  shape.lineTo(-x + q, y);
  shape.quadraticCurveTo(-x, y, -x, y - q);
  shape.lineTo(-x, -y + q);
  shape.quadraticCurveTo(-x, -y, -x + q, -y);

  return new THREE.ExtrudeGeometry(shape, {
    depth: depth - 2 * b,
    bevelEnabled: true,
    bevelSize: b,
    bevelThickness: b,
    bevelSegments: 3,
    curveSegments: 5,
  }).center();
}

/**
 * Convenience helper to create a mesh, position it, enable shadows for lit materials, and attach it.
 */
export function addMesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  const casts = !material.isMeshBasicMaterial;
  mesh.castShadow = casts;
  mesh.receiveShadow = casts;
  parent.add(mesh);
  return mesh;
}

/**
 * Paint an offscreen canvas and return a high-anisotropy sRGB CanvasTexture.
 */
export function createPaintedTexture(width, height, drawFn) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    drawFn(ctx, width, height);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/**
 * Create a soft additive glow plane centered beneath tracks or platforms.
 */
export function createFloorHalo(parent, texture, width, depth, x, y, z, opacity) {
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
