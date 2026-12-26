import * as THREE from 'three';
import { disposeObject3D } from '../utils/geometry';

// ---------- Settings you can change ----------
const SPEED = 1;             // 0.8 = slower, 1.2 = faster
const EXPOSURE = 1.1;        // overall brightness
const SHAKE = 1;             // camera shake on impact, 0 = off
const SPARKS = 130;
const BLACK_COINS = 44;
const GOLD_COINS = 16;
const GOLD = 0xe8983a;
const DARK_GOLD = 0xb8752a;

const LENGTH = 12;           // seconds in one loop
const HIT = 4.62;            // the dart lands here
const STILL_FRAME = 9.2;     // shown when reduced motion is on
const TARGET_Y = 3.02;

// time, camera x, y, z, look-at x, y, z
const CAMERA_PATH = [
  [0, -5.4, 1, 8.6, 0, 1.1, 0],
  [2.3, -2.6, 2.3, 9.4, 0, 2.3, 0],
  [3.45, -3.3, 6.5, 8.4, -0.7, 3.9, 0.8],
  [4.4, -2.3, 4.5, 6.4, -0.1, 3.2, 0.2],
  [4.85, -1.5, 3.8, 5.9, 0, 3, 0],
  [6.6, 3.9, 2.5, 9.2, 0, 2.35, 0],
  [9.2, 0.8, 2.5, 11.4, 0, 2.2, 0],
  [12, -2.6, 2.7, 10.9, 0, 2.2, 0],
];

// ---------- Animation helpers ----------
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const clamp01 = (n) => clamp(n, 0, 1);
const easeOut = (x) => 1 - Math.pow(1 - x, 4);
const smooth = (x) => x * x * x * (x * (6 * x - 15) + 10);
const easeBack = (x) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
const step = (t, start, duration, ease = easeOut) => ease(clamp01((t - start) / duration));

// Smooth curve through all camera points, without stopping at each one
function cameraAt(t) {
  let i = 0;
  while (i < CAMERA_PATH.length - 2 && t > CAMERA_PATH[i + 1][0]) i++;
  const a = CAMERA_PATH[i];
  const b = CAMERA_PATH[i + 1];
  const before = CAMERA_PATH[i - 1];
  const after = CAMERA_PATH[i + 2];
  const h = b[0] - a[0];
  const u = clamp01((t - a[0]) / h);
  const u2 = u * u;
  const u3 = u2 * u;
  const result = [];
  for (let j = 1; j < 7; j++) {
    const slopeA = before ? ((b[j] - before[j]) / (b[0] - before[0])) * h : 0;
    const slopeB = after ? ((after[j] - a[j]) / (after[0] - a[0])) * h : b[j] - a[j];
    result.push(
      (2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * slopeA + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * slopeB
    );
  }
  return result;
}

/**
 * Looping cinematic target and dart scene.
 * createTargetScene({ container, canvas }) => { replay, dispose }
 */
export function createTargetScene({ container, canvas }) {
  const isMobile = window.matchMedia('(pointer: coarse)').matches;
  const textures = [];

  // ---------- Renderer ----------
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  const dpr = window.devicePixelRatio || 1;
  renderer.setPixelRatio(isMobile ? Math.min(dpr, 2) : clamp(dpr, 1.5, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = EXPOSURE;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);

  // ---------- Studio reflections ----------
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x0a1015);
  [
    [0, 9, 3, 8, 3, 0xffffff, 7],
    [-9, 3, 3, 2, 9, 0x4cc4ff, 6],
    [9, 3, 3, 2, 9, 0xffb066, 5],
    [0, 2, 11, 10, 1.2, 0xffffff, 2.5],
    [-4, 6, 8, 2, 3, 0xffffff, 5],
  ].forEach(([x, y, z, w, h, color, strength]) => {
    const softbox = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(strength),
        side: THREE.DoubleSide,
      })
    );
    softbox.position.set(x, y, z);
    softbox.lookAt(0, 0, 0);
    studio.add(softbox);
  });
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTarget = pmrem.fromScene(studio, 0.015);
  scene.environment = envTarget.texture;
  pmrem.dispose();
  disposeObject3D(studio);

  // ---------- Lights ----------
  scene.add(new THREE.HemisphereLight(0x9cc8e6, 0x0a0c10, 0.6));

  const keyLight = new THREE.DirectionalLight(0xfff0dc, 0);
  keyLight.position.set(-5, 10, 8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.setScalar(isMobile ? 1024 : 2048);
  Object.assign(keyLight.shadow.camera, { left: -8, right: 8, top: 8, bottom: -6, near: 1, far: 30 });
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.03;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x35b4ff, 0);
  rimLight.position.set(4, 5, -8);
  const sweepLight = new THREE.PointLight(0xffe2b8, 0, 16, 2);
  const flashLight = new THREE.PointLight(0xffa040, 0, 14, 2);
  flashLight.position.set(-0.3, 3.4, 1.6);
  scene.add(rimLight, sweepLight, flashLight);

  // ---------- Materials ----------
  const metal = (color, roughness, metalness, clearcoat = 0) =>
    new THREE.MeshPhysicalMaterial({ color, roughness, metalness, clearcoat, clearcoatRoughness: 0.12 });
  const black = metal(0x15191f, 0.36, 0.55, 0.6);
  const softBlack = metal(0x1d232b, 0.5, 0.5);
  const gold = metal(GOLD, 0.2, 1);
  const darkGold = metal(DARK_GOLD, 0.26, 1);
  const chrome = metal(0xd5dde6, 0.12, 1);

  // ---------- Geometry helpers ----------
  const put = (parent, geometry, material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  // Bevelled ring facing +z. inner = 0 makes a solid disc.
  const ringGeometry = (inner, outer, depth, bevel) => {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, outer - bevel, 0, Math.PI * 2);
    if (inner) {
      const hole = new THREE.Path();
      hole.absarc(0, 0, inner + bevel, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: depth - bevel * 2,
      bevelEnabled: true,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 6,
      curveSegments: 80,
    });
    geometry.translate(0, 0, -(depth - bevel * 2) / 2);
    return geometry;
  };
  const lathe = (points, segments) =>
    new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), segments);
  const radialTexture = (size, stops) => {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    if (ctx) {
      const half = size / 2;
      const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
      stops.forEach(([at, color]) => gradient.addColorStop(at, color));
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);
    }
    const texture = new THREE.CanvasTexture(c);
    textures.push(texture);
    return texture;
  };

  // ---------- Floor ----------
  const floorMaterial = metal(0x10171d, 0.32, 0.5);
  floorMaterial.transparent = true;
  floorMaterial.alphaMap = radialTexture(256, [[0, '#fff'], [0.5, '#ccc'], [1, '#000']]);
  const floor = put(scene, new THREE.CircleGeometry(12, 80), floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.castShadow = false;

  // ---------- Podiums ----------
  const podiums = [
    [0, 0, 1.65, 1.3],
    [-3.35, 0.5, 1.2, 0.75],
    [3.35, 0.5, 1.2, 0.75],
  ].map(([x, z, r, h]) => {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    scene.add(group);
    put(group, new THREE.CylinderGeometry(r, r, h, 96), black, 0, h / 2);
    put(group, new THREE.CylinderGeometry(r * 1.1, r * 1.12, h * 0.3, 96), softBlack, 0, h * 0.15);
    put(group, new THREE.TorusGeometry(r, 0.035, 14, 140), chrome, 0, h - 0.03).rotation.x = Math.PI / 2;
    put(group, new THREE.TorusGeometry(r * 1.1, 0.022, 14, 140), darkGold, 0, h * 0.3).rotation.x = Math.PI / 2;
    return { group, height: h };
  });

  // ---------- Target ----------
  const target = new THREE.Group();
  scene.add(target);
  const board = new THREE.Group();
  target.add(board);
  put(board, ringGeometry(1.42, 1.7, 0.62, 0.09), black);
  put(board, ringGeometry(0, 1.46, 0.2, 0.02), softBlack, 0, 0, -0.1);
  put(board, ringGeometry(1.345, 1.395, 0.2, 0.02), chrome, 0, 0, 0.02);
  const goldRings = [
    put(target, ringGeometry(0.98, 1.27, 0.3, 0.06), gold),
    put(target, ringGeometry(0.5, 0.76, 0.34, 0.06), gold),
    put(target, ringGeometry(0, 0.27, 0.4, 0.06), gold),
  ];

  // ---------- Dart (tip at 0,0,0, body along +z) ----------
  const dart = new THREE.Group();
  const dartBody = new THREE.Group();
  dart.add(dartBody);
  target.add(dart);
  const dartDirection = new THREE.Vector3(-0.5, 0.52, 0.69).normalize();
  const hitPoint = new THREE.Vector3(0, 0, 0.32);
  dart.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dartDirection);

  const addDartPart = (geometry, material) => {
    geometry.rotateX(Math.PI / 2);
    put(dartBody, geometry, material);
  };
  addDartPart(new THREE.CylinderGeometry(0.034, 0.004, 0.42, 20).translate(0, 0.13, 0), chrome);
  addDartPart(
    lathe(
      [
        [0.03, 0.32], [0.075, 0.4], [0.095, 0.5], [0.095, 0.62], [0.082, 0.63], [0.082, 0.66], [0.095, 0.67],
        [0.095, 0.74], [0.082, 0.75], [0.082, 0.78], [0.095, 0.79], [0.095, 0.98], [0.07, 1.08], [0.045, 1.12],
      ],
      40
    ),
    gold
  );
  addDartPart(new THREE.CylinderGeometry(0.034, 0.045, 0.75, 20).translate(0, 1.48, 0), black);
  addDartPart(new THREE.CylinderGeometry(0.055, 0.055, 0.06, 24).translate(0, 1.15, 0), chrome);

  const fin = new THREE.Shape();
  fin.moveTo(0, 0);
  fin.lineTo(0.3, 0.2);
  fin.quadraticCurveTo(0.4, 0.3, 0.38, 0.46);
  fin.lineTo(0.3, 0.72);
  fin.quadraticCurveTo(0.26, 0.8, 0.16, 0.78);
  fin.lineTo(0, 0.7);
  for (let i = 0; i < 4; i++) {
    const geometry = new THREE.ExtrudeGeometry(fin, {
      depth: 0.014,
      bevelEnabled: true,
      bevelSize: 0.006,
      bevelThickness: 0.005,
      bevelSegments: 2,
      curveSegments: 16,
    });
    geometry.translate(0, 1.5, -0.007);
    geometry.rotateY((i * Math.PI) / 2);
    addDartPart(geometry, i % 2 ? gold : darkGold);
  }

  // ---------- Side discs: growth chart and search ----------
  const createDisc = (x) => {
    const holder = new THREE.Group();
    const face = new THREE.Group();
    holder.position.set(x, 1.72, 0.5);
    holder.add(face);
    scene.add(holder);
    put(face, ringGeometry(0.84, 1, 0.46, 0.08), black);
    put(face, ringGeometry(0, 0.88, 0.24, 0.03), softBlack, 0, 0, -0.04);
    put(face, ringGeometry(0.77, 0.815, 0.12, 0.015), chrome, 0, 0, 0.09);
    return { holder, face };
  };
  const chartDisc = createDisc(-3.35);
  const searchDisc = createDisc(3.35);
  [[-0.3, 0.24], [-0.1, 0.4], [0.1, 0.56], [0.3, 0.76]].forEach(([x, h]) =>
    put(chartDisc.face, new THREE.BoxGeometry(0.14, h, 0.16), gold, x, -0.38 + h / 2, 0.14)
  );
  put(searchDisc.face, ringGeometry(0.21, 0.32, 0.16, 0.035), gold, -0.09, 0.1, 0.15);
  put(searchDisc.face, new THREE.CylinderGeometry(0.06, 0.07, 0.42, 24), gold, 0.27, -0.26, 0.15).rotation.z =
    Math.PI / 4;

  // ---------- Coins ----------
  const coinGeometry = lathe(
    [
      [0, -0.035], [0.15, -0.035], [0.17, -0.02], [0.17, 0.02], [0.15, 0.035],
      [0.125, 0.035], [0.115, 0.02], [0.07, 0.02], [0.06, 0.032], [0, 0.032],
    ],
    36
  );
  const random = (min, max) => min + Math.random() * (max - min);
  const coinSets = [[black, BLACK_COINS], [gold, GOLD_COINS]].map(([material, count]) => {
    const mesh = new THREE.InstancedMesh(coinGeometry, material, count);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    scene.add(mesh);
    const coins = Array.from({ length: count }, () => ({
      x: random(-4.3, 4.3),
      z: random(2.35, 5.05),
      size: random(0.75, 1.45),
      delay: random(0.5, 1.3),
      turn: random(0, 6.28),
      jump: random(1.4, 4),
      lean: random(-0.12, 0.12),
    }));
    return { mesh, coins };
  });

  // ---------- Sparks and shock waves ----------
  const sparkMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.018, 0.018, 1),
    new THREE.MeshBasicMaterial({ color: 0xffc46a, toneMapped: false }),
    SPARKS
  );
  sparkMesh.frustumCulled = false;
  scene.add(sparkMesh);
  const sparks = Array.from({ length: SPARKS }, () => {
    const angle = random(0, Math.PI * 2);
    const power = random(1, 5.2);
    return {
      velocity: new THREE.Vector3(Math.cos(angle) * power, Math.sin(angle) * power + 1.2, random(1, 5.2)),
      life: random(0.6, 1.7),
    };
  });

  const waves = [
    { inner: 0.95, color: 0xffb050, duration: 1.1, size: 4.6, opacity: 0.9 },
    { inner: 0.985, color: 0x6fd0ff, duration: 1.6, size: 7, opacity: 0.6 },
  ].map((wave) => {
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(wave.inner, 1, 120),
      new THREE.MeshBasicMaterial({
        color: wave.color,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
      })
    );
    mesh.position.set(0, TARGET_Y, 0.42);
    scene.add(mesh);
    return { ...wave, mesh };
  });

  // ---------- Dust ----------
  const dustPositions = [];
  for (let i = 0; i < (isMobile ? 70 : 160); i++) {
    dustPositions.push(random(-6.5, 6.5), random(0, 7), random(-4.5, 4.5));
  }
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute('position', new THREE.Float32BufferAttribute(dustPositions, 3));
  const dust = new THREE.Points(
    dustGeometry,
    new THREE.PointsMaterial({
      size: 0.045,
      color: 0xffd9a0,
      map: radialTexture(64, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(255,255,255,0)']]),
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  scene.add(dust);

  // ---------- State ----------
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = motionQuery.matches;
  let time = reducedMotion ? STILL_FRAME : 0;
  let yaw = 0;
  let dragX = null;
  let isVisible = false;
  let lastTime = performance.now();
  const previousOpacity = canvas.style.opacity;
  const previousTouchAction = container.style.touchAction;
  container.style.touchAction = 'pan-y';

  const matrix = new THREE.Matrix4();
  const quaternion = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const position = new THREE.Vector3();
  const scale = new THREE.Vector3();
  const velocity = new THREE.Vector3();
  const FORWARD = new THREE.Vector3(0, 0, 1);

  const dartDistance = (t) => {
    if (t < 3.45) return 15 - 10 * easeOut(clamp01((t - 2.75) / 0.7)); // fast entry
    if (t < 4.45) return 5 - 2.7 * (t - 3.45); // slow motion
    return 2.3 * (1 - Math.pow(clamp01((t - 4.45) / (HIT - 4.45)), 1.6)); // strike
  };

  // The whole film is a function of time, so every loop looks the same
  function draw() {
    const t = time;
    const d = t - HIT; // seconds since impact
    const hit = d > 0;

    // Podiums rise
    podiums.forEach(({ group, height }, i) => {
      group.position.y = -(height + 0.15) * (1 - step(t, 0.15 + i * 0.18, 1.3, smooth));
    });

    // Target assembles, then rocks when the dart lands
    board.scale.setScalar(Math.max(0.001, step(t, 1.05, 0.95, easeBack)));
    board.rotation.y = -4 * (1 - step(t, 1.05, 1.3));
    goldRings.forEach((ring, i) => {
      const k = step(t, 1.7 + i * 0.22, 0.95);
      ring.visible = k > 0;
      ring.position.z = 0.1 + i * 0.02 + (1 - k) * 4;
      ring.rotation.y = (1 - k) * 5;
      ring.scale.setScalar(Math.max(0.001, k));
    });
    target.position.set(
      0,
      TARGET_Y + (1 - step(t, 1.05, 1, smooth)) * 1.2,
      hit ? -0.22 * Math.exp(-d * 3) * Math.sin(d * 10) : 0
    );
    target.rotation.set(
      hit ? -0.13 * Math.exp(-d * 2.4) * Math.sin(d * 11) : 0,
      hit ? 0.09 * Math.exp(-d * 2.2) * Math.sin(d * 8) + 0.12 * Math.sin(d * 0.7) * clamp01(d / 2) : 0,
      0
    );

    // Dart flies in, then vibrates
    dart.visible = t > 2.75;
    dart.position.copy(hitPoint).addScaledVector(dartDirection, dartDistance(t) - 0.05);
    const wobble = hit ? Math.exp(-d * 5) * Math.sin(d * 42) * 0.035 : 0;
    dartBody.rotation.set(wobble, wobble * 0.6, Math.min(t, HIT) * 3);

    // Side discs pop in, hop on impact and spin once
    [chartDisc, searchDisc].forEach(({ holder, face }, i) => {
      const side = i ? -1 : 1;
      holder.scale.setScalar(Math.max(0.001, step(t, 1.5 + i * 0.2, 1.1, easeBack)));
      holder.position.y =
        1.74 +
        0.05 * Math.sin(t * 1.3 + i * 2) * clamp01(t - 3) +
        (hit ? 0.35 * Math.exp(-d * 2.5) * Math.abs(Math.sin(d * 6)) : 0);
      face.rotation.y =
        side * 0.38 -
        side * 5 * (1 - step(t, 1.5 + i * 0.2, 1.4)) +
        side * Math.PI * 2 * step(t, 5.3 + i * 0.25, 1.9, smooth);
    });

    // Coins fall, bounce, then jump on impact
    coinSets.forEach(({ mesh, coins }) => {
      coins.forEach((coin, i) => {
        const u = clamp01((t - coin.delay) / 0.9);
        const fall = u < 0.62 ? 1 - (u / 0.62) ** 2 : 0.16 * Math.sin(((u - 0.62) / 0.38) * Math.PI);
        let y = 0.035 * coin.size + fall * 6;
        let rx = coin.lean + (1 - u) * 7;
        let rz = (1 - u) * 4;
        const jumpTime = d - 0.05 - Math.abs(coin.x) * 0.04;
        const airTime = coin.jump / 4.5;
        if (jumpTime > 0 && jumpTime < airTime) {
          const k = smooth(jumpTime / airTime);
          y += coin.jump * jumpTime - 4.5 * jumpTime * jumpTime;
          rx += k * Math.PI * 2;
          rz += Math.sin(k * Math.PI) * 0.8;
        }
        position.set(coin.x, y, coin.z);
        quaternion.setFromEuler(euler.set(rx, coin.turn, rz));
        scale.setScalar(t < coin.delay ? 0.001 : coin.size);
        mesh.setMatrixAt(i, matrix.compose(position, quaternion, scale));
      });
      mesh.instanceMatrix.needsUpdate = true;
    });

    // Sparks
    sparkMesh.visible = hit && d < 1.8;
    if (sparkMesh.visible) {
      const drag = Math.exp(-d * 1.8);
      const travel = (1 - drag) / 1.8;
      sparks.forEach((spark, i) => {
        const left = 1 - d / spark.life;
        const v = spark.velocity;
        position.set(v.x * travel, TARGET_Y + v.y * travel - 2.6 * d * d, 0.45 + v.z * travel);
        if (left <= 0 || position.y < 0.02) {
          scale.setScalar(0.0001);
        } else {
          velocity.set(v.x * drag, v.y * drag - 5.2 * d, v.z * drag);
          const speed = velocity.length();
          quaternion.setFromUnitVectors(FORWARD, velocity.normalize());
          scale.set(left * 1.3, left * 1.3, Math.min(0.5, 0.03 + speed * 0.07) * left);
        }
        sparkMesh.setMatrixAt(i, matrix.compose(position, quaternion, scale));
      });
      sparkMesh.instanceMatrix.needsUpdate = true;
    }
    waves.forEach(({ mesh, duration, size, opacity }) => {
      const u = d / duration;
      mesh.visible = u > 0 && u < 1;
      if (!mesh.visible) return;
      mesh.scale.setScalar(0.3 + easeOut(u) * size);
      mesh.material.opacity = opacity * (1 - u) ** 2;
    });

    // Lights
    const power = step(t, 0.1, 1.6, smooth);
    keyLight.intensity = 3.4 * power;
    rimLight.intensity = 3.4 * power;
    flashLight.intensity = hit ? 90 * Math.exp(-d * 4.5) : 0;
    const sweep = clamp01((t - 6.4) / 3.2);
    sweepLight.position.set(-6 + sweep * 12, 3.6, 4.2);
    sweepLight.intensity = 120 * Math.sin(sweep * Math.PI) ** 2;

    dust.rotation.y = t * 0.03;
    dust.position.y = t * 0.04 - 0.2;

    // Camera: film path, plus drag angle and impact shake
    const [cx, cy, cz, lx, ly, lz] = cameraAt(t);
    const fit = Math.max(1, 1.5 / camera.aspect); // moves back on narrow cards
    const shake = hit ? Math.exp(-d * 5.5) * 0.11 * SHAKE : 0;
    const ox = (cx - lx) * fit;
    const oz = (cz - lz) * fit;
    camera.position.set(
      lx + ox * Math.cos(yaw) + oz * Math.sin(yaw) + Math.sin(d * 61) * shake,
      Math.max(0.4, ly + (cy - ly) * fit) + Math.sin(d * 73) * shake,
      lz + oz * Math.cos(yaw) - ox * Math.sin(yaw)
    );
    camera.lookAt(lx, ly, lz);
    camera.rotateZ(Math.sin(d * 47) * shake * 0.12);

    // Fade hides the loop point
    const fadeIn = smooth(clamp01(t / 0.8));
    const fadeOut = 1 - smooth(clamp01((t - (LENGTH - 0.8)) / 0.8));
    canvas.style.opacity = String(Math.min(fadeIn, fadeOut));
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
    container.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (dragX === null) return;
    yaw = clamp(yaw - (e.clientX - dragX) * 0.006, -1.1, 1.1);
    dragX = e.clientX;
    if (reducedMotion) draw();
  };
  const onPointerEnd = () => {
    dragX = null;
  };
  const onMotionChange = (e) => {
    reducedMotion = e.matches;
    if (reducedMotion) {
      time = STILL_FRAME;
      draw();
    }
  };

  container.addEventListener('pointerdown', onPointerDown);
  container.addEventListener('pointermove', onPointerMove);
  container.addEventListener('pointerup', onPointerEnd);
  container.addEventListener('pointercancel', onPointerEnd);
  motionQuery.addEventListener('change', onMotionChange);

  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);
  // Plays only while the card is on screen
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
    const dt = clamp((now - lastTime) / 1000, 0, 0.04);
    lastTime = now;
    if (!isVisible || reducedMotion) return;
    time = (time + dt * SPEED) % LENGTH;
    if (dragX === null) yaw *= Math.exp(-dt * 1.2);
    draw();
  };
  rafId = requestAnimationFrame(loop);

  return {
    replay() {
      if (!reducedMotion) time = 0;
      yaw = 0;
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
      motionQuery.removeEventListener('change', onMotionChange);
      canvas.style.opacity = previousOpacity;
      container.style.touchAction = previousTouchAction;
      [...coinSets.map((set) => set.mesh), sparkMesh].forEach((mesh) => mesh.dispose());
      disposeObject3D(scene);
      textures.forEach((texture) => texture.dispose());
      envTarget.dispose();
      keyLight.dispose();
      renderer.dispose();
    },
  };
}
