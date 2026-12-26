import * as THREE from 'three';
import { PALETTE, hexToGlslVec3 } from '../config';
import { buildMorphParticlesGeometry } from '../shapes';

const LAVENDER = hexToGlslVec3(PALETTE.lavender);
const SILVER = hexToGlslVec3(PALETTE.silver);
const WHITE = hexToGlslVec3(PALETTE.white);

/**
 * Create the primary scroll-driven morphing dot particle cloud spanning all 6 stages.
 */
export function createMorphParticles(count, initialProgress) {
  const geometry = buildMorphParticlesGeometry(count);

  const uniforms = {
    time: { value: 1 },
    progress: { value: initialProgress },
    px: { value: 1 },
    vel: { value: 0 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    vertexShader: `
      uniform float time, progress, px, vel;
      attribute vec3 p1, p2, p3, p4, p5, seed;
      varying vec3 vColor;
      varying float vAlpha;

      float stage(float i) {
        float d = seed.x * 0.3;
        return smoothstep(i + 0.08 + d, i + 0.68 + d, progress);
      }

      vec3 spin(vec3 p, float t) {
        return vec3(cos(t) * p.x + sin(t) * p.z, p.y, cos(t) * p.z - sin(t) * p.x);
      }

      void main() {
        float a = stage(0.0);
        float b = stage(1.0);
        float c = stage(2.0);
        float d = stage(3.0);
        float e = stage(4.0);

        // Stage 0: Funnel with falling stream
        vec3 f = position;
        if (f.y > 1.0) f.y = 1.0 + mod(f.y - 1.0 - time * 0.45, 1.9);
        f = spin(f, time * 0.2);
        f = vec3(f.x, f.y * 0.97 - f.z * 0.24, f.y * 0.24 + f.z * 0.97);

        // Stage 1: Flapping butterfly
        vec3 w = p1;
        float reach = abs(w.x);
        float flap = 0.25 + 0.5 * sin(time * 2.6 - reach * 0.8);
        w.z += reach * sin(flap);
        w.x *= cos(flap);
        w.y += 0.09 * sin(time * 2.6 + 2.5);

        // Blend across all 6 stages
        vec3 p = mix(f, w, a);
        p = mix(p, p2, b);
        p = mix(p, p3, c);
        p = mix(p, p4, d);
        p = mix(p, spin(p5, time * 0.25), e);

        // Turbulent swirl during transitions
        float melt = 4.0 * (
          a * (1.0 - a) +
          b * (1.0 - b) +
          c * (1.0 - c) +
          d * (1.0 - d) +
          e * (1.0 - e)
        );
        p = spin(p, melt * (seed.x - 0.3));
        vec3 q = p * 1.3 + time * 0.3;
        p += vec3(
          sin(q.y * 1.7 + q.z),
          sin(q.z * 1.5 + q.x),
          sin(q.x * 1.6 + q.y)
        ) * melt * 0.3;
        p += (seed - 0.5) * melt * 0.55;

        // Scroll velocity drift + micro-shimmer
        p.y += vel * (seed.z - 0.2) * 0.4;
        p += vec3(sin(time + seed.x * 40.0), cos(time + seed.y * 40.0), 0.0) * 0.012;

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float z = max(-mv.z, 0.5);
        gl_PointSize = px * (9.5 + 11.5 * pow(seed.z, 2.5)) / z * (1.0 - smoothstep(6.0, 9.5, z) * 0.4);
        vColor = seed.y < 0.42 ? ${LAVENDER} : seed.y < 0.78 ? ${SILVER} : ${WHITE};
        vAlpha = mix(0.95, 0.48, smoothstep(5.0, 9.2, z));
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float a = 1.0 - smoothstep(0.32, 0.5, length(gl_PointCoord - 0.5));
        if (a < 0.01) discard;
        gl_FragColor = vec4(vColor, a * vAlpha);
      }
    `,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;

  return { points, geometry, uniforms };
}
