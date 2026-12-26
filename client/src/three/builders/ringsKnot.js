import * as THREE from 'three';
import { PALETTE, hexToGlslVec3 } from '../config';
import { createAttributeGeometry } from '../utils/geometry';

const { PI, pow, random: R } = Math;
const LAVENDER = hexToGlslVec3(PALETTE.lavender);
const SILVER = hexToGlslVec3(PALETTE.silver);
const WHITE = hexToGlslVec3(PALETTE.white);

const KNOT_VERTEX_GLSL = `
  uniform float time, px, join, morph;
  attribute vec4 info;
  attribute float size;
  varying vec3 vC;

  vec3 knot(float t) {
    return 0.6 * vec3(
      sin(t) + 2.0 * sin(2.0 * t),
      2.0 * cos(2.0 * t) - cos(t),
      -0.9 * sin(3.0 * t)
    );
  }

  void main() {
    float h = info.z;
    float s = h * 2.0 - 1.0;
    float u = info.x;
    if (size > 0.0) u = fract(u + time * 0.012);
    float a = info.y;

    float t = 3.14159265 * (u + h);
    vec3 c = knot(t);
    vec3 g = normalize(knot(t + 0.002) - c);
    vec3 n = normalize(cross(g, vec3(0.0, 0.0, 1.0)));
    vec3 b = cross(g, n);
    vec3 K = c + (n * cos(a) + b * sin(a)) * 0.34 * info.w;

    float q = 6.2831853 * u;
    vec3 r = vec3(cos(q), sin(q), 0.0);
    vec3 P = r * 1.2 + (r * cos(a) + vec3(0.0, 0.0, 1.0) * sin(a)) * 0.29 * info.w;
    float x = s * 0.95 + (1.0 - join) * s * 2.5;
    float y = s * 0.5;
    P = vec3(P.x, P.y * cos(x) - P.z * sin(x), P.y * sin(x) + P.z * cos(x));
    P = vec3(P.x * cos(y) + P.z * sin(y), P.y, P.z * cos(y) - P.x * sin(y));
    P.x += s * (0.62 + (1.0 - join) * 9.0);

    float m = smoothstep(0.0, 1.0, clamp(morph * 1.35 - u * 0.35, 0.0, 1.0));
    vec3 p = mix(P, K, m);
    p += (n * cos(a) + b * sin(a)) * sin(m * 3.14159) * 0.18 * info.w;

    float k = 0.5 + p.z * 0.62;
    vC = k > 0.68 ? ${WHITE} : k > 0.38 ? ${SILVER} : ${LAVENDER};
    vec4 v = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * v;
    gl_PointSize = px * size / max(-v.z, 0.5);
  }
`;

/**
 * Create the Stage 4 Dual Rings -> Trefoil Knot morph scene (wireframe mesh + orbiting beads).
 */
export function createRingsKnotScene(sharedUniforms) {
  const group = new THREE.Group();
  const uniforms = {
    time: sharedUniforms.time,
    px: sharedUniforms.px,
    join: { value: 0 },
    morph: { value: 0 },
    fade: { value: 1 },
  };

  const createMaterial = (fragmentShader) =>
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: KNOT_VERTEX_GLSL,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    });

  const lineData = [];
  const beadData = [];
  const beadSizes = [];

  for (const h of [0, 1]) {
    for (let k = 0; k < 24; k++) {
      for (let i = 0; i < 150; i++) {
        for (const j of [i, i + 1]) {
          lineData.push(j / 150, (k / 24) * 2 * PI, h, 1);
        }
      }
    }
    for (let k = 0; k < 18; k++) {
      for (let i = 0; i < 150; i++) {
        for (const j of [i, i + 1]) {
          lineData.push(j / 150, (k / 18) * 2 * PI + (j / 150) * 6 * PI, h, 1);
        }
      }
    }
    for (let k = 0; k < 85; k++) {
      for (let i = 0; i < 22; i++) {
        for (const j of [i, i + 1]) {
          lineData.push(k / 85, (j / 22) * 2 * PI, h, 1);
        }
      }
    }
    for (let k = 0; k < 2800; k++) {
      beadData.push(R(), R() * 2 * PI, h, 1 + 0.38 * pow(R(), 3));
      beadSizes.push(8.5 + 12.0 * pow(R(), 2.5));
    }
  }

  const mesh = new THREE.LineSegments(
    createAttributeGeometry(lineData, 4),
    createMaterial(
      'uniform float fade; varying vec3 vC; void main() { gl_FragColor = vec4(vC, 0.3 * fade); }'
    )
  );
  const beads = new THREE.Points(
    createAttributeGeometry(beadData, 4, beadSizes),
    createMaterial(
      `uniform float fade; varying vec3 vC;
       void main() {
         float a = 1.0 - smoothstep(0.4, 0.5, length(gl_PointCoord - 0.5));
         if (a < 0.01) discard;
         gl_FragColor = vec4(vC, a * fade);
       }`
    )
  );

  mesh.frustumCulled = false;
  beads.frustumCulled = false;
  mesh.renderOrder = 1;
  beads.renderOrder = 2;
  group.add(mesh, beads);

  return {
    group,
    uniforms,
    update(progress, followTarget) {
      uniforms.join.value = THREE.MathUtils.smoothstep(progress, 3.28, 3.64);
      uniforms.morph.value = THREE.MathUtils.smoothstep(progress, 3.6, 3.97);
      uniforms.fade.value = 1 - THREE.MathUtils.smoothstep(progress, 4.15, 4.42);
      group.visible = progress > 3.28 && progress < 4.42;
      followTarget(group);
    },
  };
}
