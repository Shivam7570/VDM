import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { disposeObject3D } from '../utils/geometry';

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const easeOut = (x) => 1 - Math.pow(1 - x, 4);
const easeBack = (x) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);

/**
 * One 3D stage that swaps objects.
 * createShowcaseScene({ container, canvas }) => { show(model, accent), dispose }
 * models: ring, hotel, tower, play, skincare, handbag, headphones
 */
export function createShowcaseScene({ container, canvas }) {
  const isMobile = window.matchMedia('(pointer: coarse)').matches;
  const textures = [];

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const dpr = window.devicePixelRatio || 1;
  renderer.setPixelRatio(isMobile ? Math.min(dpr, 2) : clamp(dpr, 1.5, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);

  // ---------- Studio reflections and lights ----------
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x0b0c12);
  [
    [-3, 7, 5, 6, 2.5, 0xffffff, 7],
    [-8, 2, 2, 1.6, 8, 0xc9c4ff, 6],
    [8, 2, 2, 1.6, 8, 0xffe3c8, 6],
    [0, 1, 10, 7, 1, 0xffffff, 1.6],
  ].forEach(([x, y, z, w, h, color, strength]) => {
    const softbox = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(strength), side: THREE.DoubleSide })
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

  scene.add(new THREE.HemisphereLight(0xdcdcff, 0x15131c, 0.5));
  const key = new THREE.DirectionalLight(0xfff5ea, 2.4);
  key.position.set(-3.5, 7, 5);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(1024);
  Object.assign(key.shadow.camera, { left: -3.5, right: 3.5, top: 4, bottom: -3, near: 1, far: 18 });
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.02;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 3);
  rim.position.set(4, 3, -5);
  const accentLight = new THREE.PointLight(0xffffff, 9, 7, 2);
  accentLight.position.set(0, 0.5, 2.4);
  scene.add(rim, accentLight);

  // ---------- Helpers ----------
  const pbr = (color, roughness, metalness = 0, clearcoat = 0, extra = {}) =>
    new THREE.MeshPhysicalMaterial({ color, roughness, metalness, clearcoat, clearcoatRoughness: 0.08, ...extra });
  const mats = {
    gold: pbr(0xe2ad52, 0.16, 1),
    chrome: pbr(0xd4d8e0, 0.14, 1),
    dark: pbr(0x15171d, 0.32, 0.5, 0.6),
    white: pbr(0xe4e2de, 0.45, 0, 0.4),
    stone: pbr(0xb8ada0, 0.7),
    glass: pbr(0x16222f, 0.06, 0.6, 1),
    lit: new THREE.MeshStandardMaterial({ color: 0x1a120a, emissive: 0xffb566, emissiveIntensity: 1.1 }),
  };
  const put = (parent, geometry, material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const box = (parent, material, w, h, d, x, y, z, r = 0.02) =>
    put(parent, new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), material, x, y, z);
  const cylinder = (parent, material, top, bottom, h, x, y, z, segments = 64) =>
    put(parent, new THREE.CylinderGeometry(top, bottom, h, segments), material, x, y, z);
  const lathe = (parent, material, points, x = 0, y = 0, z = 0) =>
    put(parent, new THREE.LatheGeometry(points.map(([a, b]) => new THREE.Vector2(a, b)), 72), material, x, y, z);
  // list: [x, y, z, sx, sy, sz, rotationY, color]
  const instances = (parent, geometry, material, list) => {
    const mesh = new THREE.InstancedMesh(geometry, material, list.length);
    const matrix = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const color = new THREE.Color();
    list.forEach(([x, y, z, sx, sy, sz, turn = 0, tint], i) => {
      q.setFromAxisAngle(up, turn);
      mesh.setMatrixAt(i, matrix.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx, sy, sz)));
      if (tint !== undefined) mesh.setColorAt(i, color.set(tint));
    });
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    parent.add(mesh);
    return mesh;
  };
  const textTexture = (text, w, h, size, background, color) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = color;
      ctx.font = `600 ${size}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lines = text.split('\n');
      lines.forEach((line, i) => ctx.fillText(line, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.25, w * 0.88));
    }
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    textures.push(texture);
    return texture;
  };

  // ---------- Objects (all stand on y = 0) ----------
  const builders = {
    ring(g) {
      const band = put(g, new THREE.TorusGeometry(0.86, 0.085, 32, 140), mats.gold, 0, 0.95, 0);
      band.scale.z = 1.25;
      const stone = new THREE.Group();
      stone.position.y = 1.98;
      g.add(stone);
      const gem = pbr(0xf4f7ff, 0.02, 0.25, 1, { flatShading: true, envMapIntensity: 2.4, iridescence: 0.6 });
      cylinder(stone, gem, 0.27, 0.46, 0.17, 0, 0.17, 0, 14);
      cylinder(stone, gem, 0.46, 0.44, 0.03, 0, 0.07, 0, 14);
      cylinder(stone, gem, 0.44, 0.015, 0.42, 0, -0.155, 0, 14);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const prong = cylinder(stone, mats.gold, 0.022, 0.03, 0.42, Math.cos(a) * 0.41, -0.03, Math.sin(a) * 0.41, 14);
        prong.rotation.set(Math.sin(a) * 0.42, 0, -Math.cos(a) * 0.42);
      }
      for (let i = 0; i < 14; i++) {
        const side = i % 2 ? 1 : -1;
        const a = Math.PI / 2 + side * (0.42 + Math.floor(i / 2) * 0.13);
        put(g, new THREE.IcosahedronGeometry(0.052, 0), gem, Math.cos(a) * 0.94, 0.95 + Math.sin(a) * 0.94, 0);
      }
    },

    hotel(g) {
      box(g, mats.stone, 2.9, 0.12, 1.5, 0, 0.06, 0);
      box(g, mats.white, 1, 2.35, 0.9, 0, 1.28, 0);
      [-1, 1].forEach((s) => {
        box(g, mats.stone, 0.86, 1.6, 0.76, s * 0.92, 0.9, 0);
        box(g, mats.white, 0.92, 0.07, 0.82, s * 0.92, 1.72, 0);
      });
      box(g, mats.white, 1.1, 0.08, 1, 0, 2.48, 0);
      const windows = [];
      for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 4; col++) windows.push([-0.345 + col * 0.23, 0.78 + row * 0.29, 0.452, 0.13, 0.19, 0.02]);
      }
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 3; col++) {
          [-1, 1].forEach((s) => windows.push([s * 0.92 - 0.24 + col * 0.24, 0.46 + row * 0.32, 0.382, 0.13, 0.19, 0.02]));
        }
      }
      const unit = new THREE.BoxGeometry(1, 1, 1);
      instances(g, unit, mats.lit, windows.filter((_, i) => i % 5 !== 0));
      instances(g, unit, mats.glass, windows.filter((_, i) => i % 5 === 0));
      box(g, mats.lit, 0.42, 0.4, 0.03, 0, 0.33, 0.455, 0.01);
      box(g, mats.gold, 0.9, 0.05, 0.42, 0, 0.6, 0.64);
      [-0.4, 0.4].forEach((x) => cylinder(g, mats.gold, 0.02, 0.02, 0.48, x, 0.36, 0.8, 16));
      const sign = new THREE.MeshBasicMaterial({ map: textTexture('HOTEL', 512, 128, 96, '#14161c', '#ffcf8a') });
      box(g, mats.dark, 0.9, 0.24, 0.06, 0, 2.66, 0.3);
      put(g, new THREE.PlaneGeometry(0.84, 0.2), sign, 0, 2.66, 0.332);
    },

    tower(g, accent) {
      box(g, mats.stone, 2.3, 0.08, 1.9, 0, 0.04, 0);
      box(g, mats.glass, 2, 0.34, 1.6, 0, 0.25, 0);
      box(g, mats.white, 2.08, 0.05, 1.68, 0, 0.44, 0);
      const shops = [];
      for (let i = 0; i < 6; i++) shops.push([-0.8 + i * 0.32, 0.24, 0.802, 0.25, 0.22, 0.02]);
      const unit = new THREE.BoxGeometry(1, 1, 1);
      instances(g, unit, mats.lit, shops);
      const slabs = [];
      const cores = [];
      const lights = [];
      const floors = 21;
      for (let i = 0; i < floors; i++) {
        const y = 0.49 + i * 0.102;
        const turn = i * 0.045;
        const w = 1.06 - i * 0.012;
        slabs.push([0, y, 0, w, 0.018, w, turn]);
        cores.push([0, y + 0.051, 0, w * 0.94, 0.084, w * 0.94, turn]);
        for (let j = 0; j < 4; j++) {
          if ((i * 7 + j * 5) % 3 === 0) continue;
          const lx = (-0.36 + j * 0.24) * w;
          const lz = w * 0.471;
          const c = Math.cos(turn);
          const s = Math.sin(turn);
          lights.push([lx * c + lz * s, y + 0.051, -lx * s + lz * c, 0.17 * w, 0.05, 0.008, turn]);
        }
      }
      instances(g, unit, mats.white, slabs);
      instances(g, unit, mats.glass, cores);
      instances(g, unit, mats.lit, lights);
      const crown = new THREE.MeshBasicMaterial({ color: accent });
      box(g, crown, 0.8, 0.03, 0.8, 0, 2.66, 0).rotation.y = floors * 0.045;
      cylinder(g, mats.chrome, 0.006, 0.018, 0.3, 0, 2.82, 0, 12);
    },

    play(g) {
      const pink = pbr(0xf0568f, 0.42, 0, 0.6);
      const yellow = pbr(0xf7bf3a, 0.42, 0, 0.6);
      const blue = pbr(0x3e8df0, 0.42, 0, 0.6);
      const pit = put(g, new THREE.TorusGeometry(0.74, 0.15, 28, 90), pink, 0.55, 0.17, 0.3);
      pit.rotation.x = Math.PI / 2;
      cylinder(g, blue, 0.72, 0.72, 0.1, 0.55, 0.05, 0.3);
      const tints = [0xf0568f, 0xf7bf3a, 0x3e8df0, 0x3cc48a, 0xf4f1ea];
      const balls = [];
      for (let i = 0; i < 95; i++) {
        const r = 0.61 * Math.sqrt((i + 0.5) / 95);
        const a = i * 2.39996;
        balls.push([0.55 + Math.cos(a) * r, 0.2 + ((i * 7) % 5) * 0.022, 0.3 + Math.sin(a) * r, 1, 1, 1, 0, tints[i % 5]]);
      }
      instances(g, new THREE.SphereGeometry(0.082, 20, 14), pbr(0xffffff, 0.3, 0, 0.8), balls);
      // Play tower
      [[-1.2, -0.6], [-0.5, -0.6], [-1.2, 0.1], [-0.5, 0.1]].forEach(([x, z]) => cylinder(g, yellow, 0.055, 0.055, 1.75, x, 0.875, z, 24));
      box(g, blue, 0.92, 0.1, 0.92, -0.85, 0.98, -0.25, 0.04);
      [[-0.85, -0.6, 0], [-1.2, -0.25, Math.PI / 2]].forEach(([x, z, turn]) => {
        box(g, pink, 0.7, 0.3, 0.07, x, 1.2, z, 0.03).rotation.y = turn;
      });
      const roof = put(g, new THREE.ConeGeometry(0.78, 0.62, 48), pink, -0.85, 2.05, -0.25);
      roof.castShadow = true;
      put(g, new THREE.SphereGeometry(0.08, 24, 16), yellow, -0.85, 2.4, -0.25);
      // Slide into the ball pit
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.45, 1.05, -0.2),
        new THREE.Vector3(-0.15, 0.95, -0.12),
        new THREE.Vector3(0.12, 0.62, 0),
        new THREE.Vector3(0.42, 0.42, 0.14),
      ]);
      const lane = new THREE.Shape();
      [[-0.02, -0.21], [0.12, -0.21], [0.12, -0.16], [0.03, -0.14], [0.03, 0.14], [0.12, 0.16], [0.12, 0.21], [-0.02, 0.21]]
        .forEach(([x, y], i) => (i ? lane.lineTo(x, y) : lane.moveTo(x, y)));
      const slide = pbr(0xf7bf3a, 0.28, 0, 1, { side: THREE.DoubleSide });
      put(g, new THREE.ExtrudeGeometry(lane, { steps: 40, extrudePath: curve }), slide);
    },

    skincare(g, accent) {
      const tint = pbr(accent, 0.2, 0.05, 1);
      const label = pbr(0xffffff, 0.5, 0, 0, { map: textTexture('SKIN\nCARE', 512, 512, 110, '#f3f5f5', '#17414a') });
      lathe(g, mats.white, [[0, 0], [0.46, 0], [0.5, 0.04], [0.5, 1.42], [0.45, 1.56], [0.2, 1.64], [0.2, 1.72], [0, 1.72]], -0.42, 0, 0);
      const wrap = new THREE.CylinderGeometry(0.504, 0.504, 0.8, 64, 1, true, -0.8, 1.6);
      put(g, wrap, label, -0.42, 0.78, 0);
      cylinder(g, tint, 0.23, 0.23, 0.2, -0.42, 1.8, 0);
      cylinder(g, mats.chrome, 0.05, 0.05, 0.26, -0.42, 2.0, 0, 24);
      box(g, tint, 0.52, 0.12, 0.2, -0.3, 2.15, 0, 0.05);
      // Jar
      lathe(g, tint, [[0, 0], [0.4, 0], [0.45, 0.05], [0.45, 0.4], [0.4, 0.44], [0, 0.44]], 0.68, 0, 0.42);
      cylinder(g, mats.white, 0.47, 0.47, 0.2, 0.68, 0.54, 0.42);
      // Tube
      const tube = put(g, new THREE.CylinderGeometry(0.3, 0.27, 1.15, 48, 12), mats.white, 0.72, 0.78, -0.42);
      const p = tube.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const k = clamp((p.getY(i) + 0.575) / 1.15, 0, 1);
        p.setZ(i, p.getZ(i) * (1 - 0.92 * k * k));
        p.setX(i, p.getX(i) * (1 + 0.18 * k));
      }
      tube.geometry.computeVertexNormals();
      cylinder(g, tint, 0.27, 0.27, 0.2, 0.72, 0.1, -0.42);
    },

    handbag(g, accent) {
      const leather = pbr(accent, 0.46, 0, 0.35);
      const body = put(g, new RoundedBoxGeometry(2, 1.3, 0.72, 8, 0.14), leather, 0, 0.66, 0);
      const p = body.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const k = (p.getY(i) + 0.65) / 1.3;
        p.setX(i, p.getX(i) * (1 - 0.14 * k));
        p.setZ(i, p.getZ(i) * (1 - 0.35 * k));
      }
      body.geometry.computeVertexNormals();
      const flap = new THREE.Shape();
      flap.moveTo(-0.86, 0.36);
      flap.lineTo(0.86, 0.36);
      flap.lineTo(0.88, -0.05);
      flap.quadraticCurveTo(0.5, -0.4, 0, -0.42);
      flap.quadraticCurveTo(-0.5, -0.4, -0.88, -0.05);
      const front = put(
        g,
        new THREE.ExtrudeGeometry(flap, { depth: 0.03, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.02, bevelSegments: 5, curveSegments: 40 }),
        leather, 0, 0.94, 0.3
      );
      front.rotation.x = -0.09;
      box(g, mats.gold, 0.3, 0.22, 0.05, 0, 0.6, 0.41, 0.04);
      cylinder(g, mats.dark, 0.05, 0.05, 0.02, 0, 0.6, 0.44, 32).rotation.x = Math.PI / 2;
      put(g, new THREE.TorusGeometry(0.52, 0.05, 20, 80, Math.PI), leather, 0, 1.38, 0).scale.y = 1.25;
      [-0.52, 0.52].forEach((x) => put(g, new THREE.TorusGeometry(0.085, 0.02, 14, 40), mats.gold, x, 1.35, 0));
      [-0.7, 0.7].forEach((x) => cylinder(g, mats.gold, 0.05, 0.05, 0.05, x, 0.0, 0.2, 24));
    },

    headphones(g, accent) {
      const tint = pbr(accent, 0.24, 0.35, 1);
      const cushion = pbr(0x1b1d22, 0.75);
      const band = put(g, new THREE.TorusGeometry(0.98, 0.07, 24, 120, Math.PI), mats.dark, 0, 1.28, 0);
      band.scale.set(1, 1.16, 1.9);
      const pad = put(g, new THREE.TorusGeometry(0.9, 0.06, 20, 90, Math.PI * 0.6), cushion, 0, 1.3, 0);
      pad.rotation.z = Math.PI * 0.2;
      pad.scale.z = 1.8;
      [-1, 1].forEach((s) => {
        const cup = new THREE.Group();
        cup.position.set(s * 0.98, 0.86, 0);
        cup.rotation.z = s * 0.06;
        g.add(cup);
        cylinder(cup, mats.chrome, 0.035, 0.035, 0.5, 0, 0.42, 0, 20);
        const parts = [
          put(cup, new THREE.CylinderGeometry(0.5, 0.56, 0.2, 72), tint, s * 0.06),
          put(cup, new THREE.CylinderGeometry(0.36, 0.42, 0.06, 72), mats.dark, s * 0.18),
        ];
        parts.forEach((mesh) => { mesh.rotation.z = -s * Math.PI / 2; });
        const trim = put(cup, new THREE.TorusGeometry(0.42, 0.018, 14, 90), mats.chrome, s * 0.17);
        const soft = put(cup, new THREE.TorusGeometry(0.39, 0.14, 24, 80), cushion, -s * 0.13);
        trim.rotation.y = soft.rotation.y = Math.PI / 2;
      });
    },
  };

  // ---------- Pedestal ----------
  const stage = new THREE.Group();
  scene.add(stage);
  cylinder(stage, mats.dark, 1.75, 1.8, 0.2, 0, -0.1, 0, 128);
  cylinder(stage, pbr(0x0d0e13, 0.4, 0.5), 2.15, 2.2, 0.16, 0, -0.28, 0, 128);
  const glowMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const glowRing = put(stage, new THREE.TorusGeometry(1.79, 0.014, 10, 180), glowMaterial, 0, -0.19, 0);
  glowRing.rotation.x = Math.PI / 2;
  glowRing.castShadow = false;

  const turntable = new THREE.Group();
  scene.add(turntable);

  // ---------- State ----------
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = motionQuery.matches;
  const cache = new Map();
  const accentNow = new THREE.Color(0x8f84e8);
  const accentGoal = accentNow.clone();
  let current = null;
  let previous = null;
  let progress = 1;
  let time = 0;
  let dragX = null;
  let yaw = 0;
  let yawVelocity = 0;
  let mouseX = 0;
  let targetX = 0;
  let isVisible = false;
  let lastTime = performance.now();
  const previousTouchAction = container.style.touchAction;
  container.style.touchAction = 'pan-y';

  function draw() {
    if (current) {
      const inside = reducedMotion ? 1 : clamp((progress - 0.18) / 0.82, 0, 1);
      current.visible = inside > 0;
      current.scale.setScalar(Math.max(0.001, easeBack(inside)));
      current.rotation.y = (1 - easeOut(inside)) * -3;
      current.position.y = (1 - easeOut(inside)) * 0.8;
    }
    if (previous) {
      const out = clamp(progress / 0.35, 0, 1);
      previous.visible = out < 1;
      previous.scale.setScalar(Math.max(0.001, 1 - out * out));
      previous.rotation.y = out * out * 2;
      previous.position.y = out * out * 0.5;
    }
    turntable.rotation.y = -0.35 + Math.sin(time * 0.45) * 0.4 + yaw + mouseX * 0.4;
    glowMaterial.color.copy(accentNow);
    accentLight.color.copy(accentNow);
    renderer.render(scene, camera);
  }

  const handleResize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.set(0, 2.2, Math.max(8.4, 9.2 / camera.aspect));
    camera.lookAt(0, 1.12, 0);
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
      const move = (e.clientX - dragX) * 0.01;
      yaw += move;
      yawVelocity = clamp(move * 30, -4, 4);
      dragX = e.clientX;
      if (reducedMotion) draw();
      return;
    }
    if (reducedMotion || e.pointerType === 'touch') return;
    const rect = container.getBoundingClientRect();
    targetX = clamp((e.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5);
  };
  const onPointerEnd = () => { dragX = null; };
  const onPointerLeave = () => { targetX = 0; };
  const onMotionChange = (e) => {
    reducedMotion = e.matches;
    draw();
  };
  container.addEventListener('pointerdown', onPointerDown);
  container.addEventListener('pointermove', onPointerMove);
  container.addEventListener('pointerup', onPointerEnd);
  container.addEventListener('pointercancel', onPointerEnd);
  container.addEventListener('pointerleave', onPointerLeave);
  motionQuery.addEventListener('change', onMotionChange);

  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);
  const intersectionObserver = new IntersectionObserver(([entry]) => { isVisible = entry.isIntersecting; });
  intersectionObserver.observe(container);
  handleResize();

  let rafId = 0;
  const loop = (now) => {
    rafId = requestAnimationFrame(loop);
    const dt = clamp((now - lastTime) / 1000, 0, 0.05);
    lastTime = now;
    if (!isVisible || reducedMotion) return;
    time += dt;
    progress = Math.min(1, progress + dt / 1.1);
    accentNow.lerp(accentGoal, 1 - Math.exp(-dt * 5));
    mouseX += (targetX - mouseX) * (1 - Math.exp(-dt * 4));
    if (dragX === null) {
      yaw += yawVelocity * dt;
      yawVelocity *= Math.exp(-dt * 2);
      yaw *= Math.exp(-dt * 0.35);
    }
    draw();
  };
  rafId = requestAnimationFrame(loop);

  return {
    show(name, accent) {
      if (!builders[name]) return;
      // Objects are built the first time they are needed
      if (!cache.has(name)) {
        const group = new THREE.Group();
        builders[name](group, accent);
        group.visible = false;
        turntable.add(group);
        cache.set(name, group);
      }
      const next = cache.get(name);
      if (next === current) return;
      if (previous) previous.visible = false;
      previous = current;
      current = next;
      progress = reducedMotion ? 1 : 0;
      accentGoal.set(accent);
      if (reducedMotion) accentNow.copy(accentGoal);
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
      container.removeEventListener('pointerleave', onPointerLeave);
      motionQuery.removeEventListener('change', onMotionChange);
      container.style.touchAction = previousTouchAction;
      scene.traverse((o) => { if (o.isInstancedMesh) o.dispose(); });
      disposeObject3D(scene);
      Object.values(mats).forEach((material) => material.dispose());
      textures.forEach((texture) => texture.dispose());
      envTarget.dispose();
      key.dispose();
      renderer.dispose();
    },
  };
}
