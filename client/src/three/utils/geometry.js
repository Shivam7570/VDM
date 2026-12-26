import * as THREE from 'three';

/**
 * Create a BufferGeometry backed by an `info` attribute and optional `size` attribute.
 */
export function createAttributeGeometry(infoData, itemSize, sizeData) {
  const geometry = new THREE.BufferGeometry();
  const vertexCount = infoData.length / itemSize;

  geometry.setAttribute(
    'position',
    new THREE.BufferAttribute(new Float32Array(vertexCount * 3), 3)
  );
  geometry.setAttribute(
    'info',
    new THREE.Float32BufferAttribute(infoData, itemSize)
  );
  geometry.setAttribute(
    'size',
    new THREE.Float32BufferAttribute(
      sizeData || new Float32Array(vertexCount),
      1
    )
  );

  return geometry;
}

/**
 * Create a crisp circular sprite CanvasTexture for point clouds.
 */
export function createRoundDotTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(16, 16, 14, 0, Math.PI * 2);
    ctx.fill();
  }
  return new THREE.CanvasTexture(canvas);
}

/**
 * Dispose all geometries, materials, and textures owned by a Three.js Object3D tree.
 */
export function disposeObject3D(root) {
  const disposedGeometries = new Set();
  const disposedMaterials = new Set();
  const disposedTextures = new Set();

  root.traverse((obj) => {
    if (obj.geometry && !disposedGeometries.has(obj.geometry)) {
      obj.geometry.dispose();
      disposedGeometries.add(obj.geometry);
    }

    if (!obj.material) return;
    const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const mat of materials) {
      if (disposedMaterials.has(mat)) continue;
      for (const tex of [mat.map, mat.emissiveMap]) {
        if (tex && !disposedTextures.has(tex)) {
          tex.dispose();
          disposedTextures.add(tex);
        }
      }
      mat.dispose();
      disposedMaterials.add(mat);
    }
  });
}
