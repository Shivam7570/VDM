import * as THREE from 'three';
import { PALETTE, getCurveFrame, hexToGlslVec3 } from '../config';

const { PI, sin, cos, pow, random: R } = Math;
const Z_AXIS = new THREE.Vector3(0, 0, 1);
const LAVENDER = hexToGlslVec3(PALETTE.lavender);

/**
 * Create the Stage 3 braided figure-eight infinity core with radial halo network and instanced gems.
 */
export function createInfinityCoreScene(sharedUniforms, roundTexture) {
  const group = new THREE.Group();
  const core = new THREE.Group();
  const halo = new THREE.Group();
  core.rotation.z = -PI / 4;
  group.add(core, halo);

  // Build braided tube geometry for the infinity loop and fanning tendrils
  const positions = [];
  const normals = [];
  const attrs = [];
  const indices = [];

  const addStrand = (curveFn, segments, radius, strandSeed) => {
    const startIdx = positions.length / 3;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const frame = getCurveFrame(curveFn, t);
      for (let j = 0; j < 5; j++) {
        const angle = (j / 5) * 2 * PI;
        const dir = frame.n
          .clone()
          .multiplyScalar(cos(angle))
          .addScaledVector(frame.b, sin(angle));
        positions.push(
          frame.p.x + dir.x * radius,
          frame.p.y + dir.y * radius,
          frame.p.z + dir.z * radius
        );
        normals.push(dir.x, dir.y, dir.z);
        attrs.push(t, strandSeed);

        if (i < segments) {
          const x = startIdx + i * 5 + j;
          const y = startIdx + i * 5 + ((j + 1) % 5);
          indices.push(x, x + 5, y, y, x + 5, y + 5);
        }
      }
    }
  };

  const figureEight = (t) => {
    const a = t * 2 * PI;
    return new THREE.Vector3(1.75 * sin(a), sin(2 * a), 0.35 * cos(a));
  };

  for (let k = 0; k < 38; k++) {
    const r = k % 3 ? 0.21 : 0.12;
    addStrand(
      (t) => {
        const f = getCurveFrame(figureEight, t);
        const a = k * 2.4 + t * 4 * PI;
        return f.p.addScaledVector(f.n, r * cos(a)).addScaledVector(f.b, r * sin(a));
      },
      200,
      0.024,
      R()
    );
  }

  const fanTips = [];
  const haloTips = [];
  const gemPositions = [];

  for (const s of [-1, 1]) {
    for (let k = 0; k < 18; k++) {
      const e = (k / 17 - 0.5) * 1.7 + (R() - 0.5) * 0.1;
      const len = 1.45 + R() * 0.4;
      const z = (R() - 0.5) * 0.5;
      const curve = (t) => new THREE.Vector3(e * pow(t, 1.6), s * len * t, z * t);
      addStrand(curve, 24, 0.014, R());
      fanTips.push(curve(1).applyAxisAngle(Z_AXIS, -PI / 4));
    }
  }

  const coreGeometry = new THREE.BufferGeometry();
  coreGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  coreGeometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  coreGeometry.setAttribute('info', new THREE.Float32BufferAttribute(attrs, 2));
  coreGeometry.setIndex(indices);

  core.add(
    new THREE.Mesh(
      coreGeometry,
      new THREE.ShaderMaterial({
        uniforms: { time: sharedUniforms.time },
        side: THREE.DoubleSide,
        vertexShader: `
          attribute vec2 info;
          varying vec3 vN, vP;
          varying vec2 vI;
          void main() {
            vI = info;
            vN = normalMatrix * normal;
            vec4 m = modelViewMatrix * vec4(position, 1.0);
            vP = m.xyz;
            gl_Position = projectionMatrix * m;
          }
        `,
        fragmentShader: `
          uniform float time;
          varying vec3 vN, vP;
          varying vec2 vI;
          void main() {
            vec3 n = normalize(vN);
            vec3 v = normalize(-vP);
            if (dot(n, v) < 0.0) n = -n;
            float rim = pow(1.0 - dot(n, v), 2.0);
            float spec = pow(max(dot(reflect(-normalize(vec3(0.4, 0.8, 0.6)), n), v), 0.0), 22.0);
            vec3 tint = mix(vec3(0.24, 0.42, 1.0), vec3(0.74, 0.45, 1.0), 0.5 + 0.5 * sin(vI.x * 12.6 + vI.y * 5.0));
            vec3 c = tint * (0.14 + 0.3 * (n.y * 0.5 + 0.5)) + tint * rim * 0.65 + vec3(0.85, 0.93, 1.0) * spec * 0.75;
            float f = fract(vI.x * 9.0 - time * 0.12 + vI.y * 0.06);
            float pulse = smoothstep(0.84, 0.88, f) * (1.0 - smoothstep(0.95, 0.99, f));
            c += mix(vec3(0.55, 0.92, 1.0), ${LAVENDER}, step(0.86, vI.y)) * pulse;
            gl_FragColor = vec4(c, 1.0);
          }
        `,
      })
    )
  );

  // Radial filaments + connected network mesh
  const linePositions = [];
  const lineColors = [];

  for (let k = 0; k < 120; k++) {
    const a = R() * 2 * PI;
    const r0 = 1.45 + R() * 0.4;
    const r1 = 2.2 + R() * 0.65;
    const w = 0.6 + R() * 0.6;
    const z = R() - 0.5;
    const ray = (t) =>
      new THREE.Vector3(
        (r0 + (r1 - r0) * t) * cos(a + w * t),
        (r0 + (r1 - r0) * t) * sin(a + w * t),
        z * t
      );

    for (let i = 0; i < 20; i++) {
      for (const t of [i / 20, (i + 1) / 20]) {
        const p = ray(t);
        linePositions.push(p.x, p.y, p.z);
        lineColors.push(0.2 + 0.25 * t, 0.15 + 0.18 * t, 0.5 + 0.4 * t);
      }
    }
    (k % 3 ? haloTips : gemPositions).push(ray(1));
  }

  const netNodes = Array.from({ length: 240 }, () => {
    const a = R() * 2 * PI;
    const r = 1.45 + R() * 0.7;
    return new THREE.Vector3(r * cos(a), r * sin(a), (R() - 0.5) * 0.7);
  });

  netNodes.forEach((p, i) => {
    for (let j = i + 1; j < netNodes.length; j++) {
      const q = netNodes[j];
      if (p.distanceTo(q) < 0.34) {
        linePositions.push(p.x, p.y, p.z, q.x, q.y, q.z);
        lineColors.push(0.24, 0.2, 0.36, 0.24, 0.2, 0.36);
      }
    }
  });

  const haloLineGeometry = new THREE.BufferGeometry();
  haloLineGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(linePositions, 3)
  );
  haloLineGeometry.setAttribute(
    'color',
    new THREE.Float32BufferAttribute(lineColors, 3)
  );

  halo.add(
    new THREE.LineSegments(
      haloLineGeometry,
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );

  const createSpots = (points, color, size) =>
    new THREE.Points(
      new THREE.BufferGeometry().setFromPoints(points),
      new THREE.PointsMaterial({
        color,
        size,
        map: roundTexture,
        transparent: true,
        depthWrite: false,
      })
    );

  halo.add(
    createSpots(netNodes, PALETTE.silver, 0.022),
    createSpots(haloTips, PALETTE.white, 0.028)
  );
  group.add(createSpots(fanTips, PALETTE.lavender, 0.042));

  // Instanced faceted lavender gems at halo tips
  const gems = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(0.075, 0),
    new THREE.MeshLambertMaterial({ color: PALETTE.lavender, flatShading: true }),
    gemPositions.length
  );
  const matrix = new THREE.Matrix4();
  gemPositions.forEach((p, i) => {
    const s = 0.6 + R() * 0.8;
    matrix.makeScale(s, s, s).setPosition(p);
    gems.setMatrixAt(i, matrix);
  });
  halo.add(gems);

  return {
    group,
    update(progress, time, pointerX, baseX, baseY, scale) {
      const enter = THREE.MathUtils.smoothstep(progress, 2.25, 2.92);
      const exit = THREE.MathUtils.smoothstep(progress, 3.12, 3.55);
      const weight = enter * (1 - exit);

      group.visible = weight > 0.001;
      group.position.set(baseX + (1 - enter) * 10 - exit * 11, baseY, 0);
      group.scale.setScalar(scale * 0.97);
      group.rotation.set(
        0,
        (1 - enter) * 1.1 - exit * 1.1 + Math.sin(time * 0.4) * 0.2 + pointerX * 0.4,
        (enter - 1) * 1.2 + exit * 1.2
      );
      halo.rotation.z = time * 0.07;

      return weight;
    },
  };
}
