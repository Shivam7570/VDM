import * as THREE from 'three';
import { PALETTE, hexToGlslVec3 } from '../config';
import { createAttributeGeometry } from '../utils/geometry';

const LAVENDER = hexToGlslVec3(PALETTE.lavender);
const SILVER = hexToGlslVec3(PALETTE.silver);
const WHITE = hexToGlslVec3(PALETTE.white);

const LIVE_ENVELOPE_GLSL = `
  uniform float time, px, rise, fall;
  float ez(float x) {
    x = clamp(x, 0.0, 1.0);
    return x * x * x * (x * (x * 6.0 - 15.0) + 10.0);
  }
  float liveAt(float u) {
    return ez(rise * 1.7 - u * 0.7) * (1.0 - ez(fall * 1.7 - u * 0.7));
  }
`;

const RIBBON_VERTEX_GLSL = `
  ${LIVE_ENVELOPE_GLSL}
  attribute vec3 info;
  attribute float size;
  varying vec3 vC;
  varying float vW, vA;

  void main() {
    float u = info.x;
    float k = info.z;
    if (size > 0.0 && size < 30.0) u = fract(u + time * 0.018);
    float e = pow(max(sin(3.14159 * (u * 0.88 + 0.06)), 0.0), 0.5);
    float l = liveAt(u);
    float y = e * (0.24 * sin(u * (7.0 + k * 0.5) + k * 1.3 + time * 0.55) + 0.12 * sin(u * 13.0 - k * 2.1 - time * 0.4));
    vec3 p = vec3(
      (u - 0.5) * 5.2,
      -0.42 - k * 0.125 + y * l + smoothstep(0.86, 1.0, u) * 0.25 * l - info.y * (0.34 + 0.2 * sin(u * 8.0 + k)),
      0.55 + k * 0.07
    );
    vC = mix(mod(k, 2.0) < 0.5 ? ${WHITE} : ${SILVER}, ${LAVENDER}, smoothstep(0.15, 0.7, u));
    if (size > 0.0) {
      float j = mod(floor(size * 7.0), 3.0);
      vC = j < 0.5 ? ${LAVENDER} : j < 1.5 ? ${SILVER} : ${WHITE};
    }
    vW = info.y;
    vA = l * smoothstep(0.0, 0.1, u);
    vec4 m = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * m;
    gl_PointSize = px * size / max(-m.z, 0.5);
  }
`;

/**
 * Create the Stage 2 Data Waves scene (wireframe peak terrain, silk ribbons, drops, and bar stems).
 */
export function createDataWavesScene(sharedUniforms, roundTexture) {
  const group = new THREE.Group();
  const uniforms = {
    time: sharedUniforms.time,
    px: sharedUniforms.px,
    rise: { value: 0 },
    fall: { value: 0 },
  };

  // Terrain peak mesh
  const hill = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1, 260, 110),
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      side: THREE.DoubleSide,
      vertexShader: `
        ${LIVE_ENVELOPE_GLSL}
        varying vec2 vI;
        varying float vH, vL;
        varying vec3 vN, vP;

        float g(float u, float c, float w) {
          float d = (u - c) / w;
          return exp(-d * d);
        }

        float H(float u, float v) {
          float e = pow(max(sin(3.14159 * clamp(u, 0.0, 1.0)), 0.0), 0.6);
          float m = smoothstep(0.2, 0.6, v) * (1.0 - 0.6 * smoothstep(0.8, 1.0, v));
          float q = u - (v - 0.7) * 0.1;
          return e * (0.13 * sin(u * 12.0 + v * 6.0 + time * 0.5) + 0.08 * sin(u * 21.0 - v * 9.0 - time * 0.4))
            + m * (1.0 + 0.04 * sin(time * 0.7 + u * 9.0)) * (
              1.65 * g(q, 0.53, 0.07) +
              0.95 * g(q, 0.41, 0.06) +
              0.62 * g(q, 0.30, 0.05) +
              0.40 * g(q, 0.20, 0.045) +
              0.60 * g(q, 0.64, 0.05) +
              0.45 * g(q, 0.79, 0.055) +
              0.02 * sin(u * 70.0 + v * 25.0 + time)
            );
        }

        vec3 at(float u, float v) {
          return vec3((u - 0.5) * 5.2, -0.9 + v * 0.75 + H(u, v) * vL, 0.5 - v * 1.8);
        }

        void main() {
          float u = uv.x;
          float v = uv.y;
          vI = uv;
          vL = liveAt(u);
          vH = H(u, v);
          vec3 p = at(u, v);
          vN = normalMatrix * normalize(cross(at(u + 0.004, v) - p, at(u, v + 0.008) - p));
          vec4 m = modelViewMatrix * vec4(p, 1.0);
          vP = m.xyz;
          gl_Position = projectionMatrix * m;
        }
      `,
      fragmentShader: `
        varying vec2 vI;
        varying float vH, vL;
        varying vec3 vN, vP;

        void main() {
          float f = abs(dot(normalize(vN), normalize(-vP)));
          float L = vI.y * 62.0;
          float fw = max(fwidth(L), 0.0001);
          float ln = (1.0 - smoothstep(0.5, 1.5, abs(fract(L) - 0.5) / fw)) * min(1.0, 0.45 / fw);

          float C = vI.x * 120.0;
          float fc = max(fwidth(C), 0.0001);
          float cr = (1.0 - smoothstep(0.4, 1.3, abs(fract(C) - 0.5) / fc)) * min(1.0, 0.4 / fc);

          float hh = clamp(vH * 0.62, 0.0, 1.0);
          vec3 col = mix(${SILVER}, ${LAVENDER}, smoothstep(0.45, 0.75, vI.x + (1.0 - vI.y) * 0.18));
          col = mix(col, ${WHITE}, smoothstep(0.45, 0.95, hh));
          vec3 c = col * (0.025 + 0.1 * hh)
            + col * ln * (0.25 + 0.95 * hh)
            + col * cr * 0.22 * hh
            + col * pow(1.0 - f, 3.0) * (0.18 + 0.4 * hh);
          float a = vL * smoothstep(0.0, 0.07, vI.x) * (1.0 - smoothstep(0.93, 1.0, vI.x)) * smoothstep(0.0, 0.18, vI.y);
          gl_FragColor = vec4(c, a);
        }
      `,
    })
  );

  // Flowing additive silk ribbons + floating drops
  const createRibbonMaterial = (fragmentShader, blending) =>
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: RIBBON_VERTEX_GLSL,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide,
      blending,
    });

  const ribbonData = [];
  const dropData = [];
  const dropSizes = [];

  for (let k = 0; k < 10; k++) {
    for (let i = 0; i < 170; i++) {
      const a = i / 170;
      const b = (i + 1) / 170;
      ribbonData.push(
        a, 0, k,
        b, 0, k,
        a, 1, k,
        a, 1, k,
        b, 0, k,
        b, 1, k
      );
    }
    dropData.push(0.998, 0, k);
    dropSizes.push(22 + Math.random() * 12);
    for (let i = 0; i < 16; i++) {
      dropData.push(Math.random(), 0, k);
      dropSizes.push(6 + Math.random() * 6);
    }
  }

  const silk = new THREE.Mesh(
    createAttributeGeometry(ribbonData, 3),
    createRibbonMaterial(
      `varying vec3 vC; varying float vW, vA;
       void main() {
         float t = 1.0 - vW;
         gl_FragColor = vec4(vC * (pow(t, 16.0) * 0.8 + pow(t, 2.0) * 0.14) * vA, 1.0);
       }`,
      THREE.AdditiveBlending
    )
  );

  const drops = new THREE.Points(
    createAttributeGeometry(dropData, 3, dropSizes),
    createRibbonMaterial(
      `varying vec3 vC; varying float vA;
       void main() {
         float a = 1.0 - smoothstep(0.38, 0.5, length(gl_PointCoord - 0.5));
         if (a < 0.01) discard;
         gl_FragColor = vec4(vC, a * vA);
       }`,
      THREE.NormalBlending
    )
  );

  // Background chart stems, top dots, and highlight bars
  const backGroup = new THREE.Group();
  backGroup.position.set(0, -0.5, -1.45);

  const stemPositions = [];
  const topPositions = [];
  for (let k = 0; k < 46; k++) {
    const u = 0.02 + Math.random() * 0.46;
    const x = (u - 0.5) * 5.2;
    const h = 0.5 + u * 2.2 + Math.random() * 0.9;
    stemPositions.push(x, 0, 0, x, h, 0);
    topPositions.push(x, h, 0);
  }

  const stems = new THREE.LineSegments(
    new THREE.BufferGeometry().setAttribute(
      'position',
      new THREE.Float32BufferAttribute(stemPositions, 3)
    ),
    new THREE.LineBasicMaterial({
      color: PALETTE.silver,
      transparent: true,
      depthWrite: false,
    })
  );

  const tops = new THREE.Points(
    new THREE.BufferGeometry().setAttribute(
      'position',
      new THREE.Float32BufferAttribute(topPositions, 3)
    ),
    new THREE.PointsMaterial({
      color: PALETTE.lavender,
      size: 0.04,
      map: roundTexture,
      transparent: true,
      depthWrite: false,
    })
  );

  backGroup.add(stems, tops);

  const barSpecs = [
    [0.68, 2.7],
    [0.74, 2.4],
    [0.85, 1.95],
    [0.91, 2.3],
    [0.965, 1.8],
  ];
  const bars = barSpecs.map(([u, h], i) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.024, h),
      new THREE.MeshBasicMaterial({
        color: i % 2 ? PALETTE.white : PALETTE.lavender,
        transparent: true,
        depthWrite: false,
      })
    );
    mesh.position.set((u - 0.5) * 5.2, h / 2, 0);
    backGroup.add(mesh);
    return mesh;
  });

  [hill, silk, drops].forEach((obj, i) => {
    obj.frustumCulled = false;
    obj.renderOrder = i + 2;
    group.add(obj);
  });
  group.add(backGroup);

  return {
    group,
    uniforms,
    update(progress, followTarget) {
      uniforms.rise.value = THREE.MathUtils.smoothstep(progress, 1.3, 1.97);
      uniforms.fall.value = THREE.MathUtils.smoothstep(progress, 2.06, 2.6);
      group.visible = progress > 1.3 && progress < 2.6;
      followTarget(group);

      const barGrow =
        THREE.MathUtils.smoothstep(uniforms.rise.value, 0.35, 1) *
        (1 - THREE.MathUtils.smoothstep(uniforms.fall.value, 0, 0.7));
      backGroup.scale.y = Math.max(0.001, barGrow);
      stems.material.opacity = barGrow * 0.45;
      tops.material.opacity = barGrow * 0.9;
      for (const bar of bars) {
        bar.material.opacity = barGrow * 0.9;
      }
    },
  };
}
