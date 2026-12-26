import * as THREE from 'three';
import { disposeObject3D } from '../utils/geometry';

const ROTATE_SPEED = 7; // degrees per second
const CAR_SPEED = 1.5;
const GLOW = 1;

const BUILDING_COLORS = {
  navy: '#2f4675',
  dark: '#22335c',
  blue: '#4672a3',
  warm: '#8a5c58',
  red: '#8b3a36',
};

const WINDOW_COLORS = ['#ffc766', '#ffad47', '#ffe0a0'];

/**
 * Create the interactive isometric 3D Night City scene for the Real Estate Marketing card.
 * Includes lit skyscraper windows, moonlit shadows, glowing orange street lights, plaza fountain,
 * trees, perimeter moving cars, blinking rooftop antenna tips, drag + keyboard rotation,
 * ResizeObserver, IntersectionObserver pausing, and full WebGL resource disposal.
 */
export function createNightCityScene({ container, canvas }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-15, 15, 14, -14, 0.1, 120);
  camera.position.set(25, 28.3, 25);
  camera.lookAt(0, 3.6, 0);

  const city = new THREE.Group();
  scene.add(city);

  // Lights (scaled gently for Three.js r155+ physical light units)
  scene.add(new THREE.HemisphereLight(0x6fa8ff, 0x141c3c, 1.35));

  const moon = new THREE.DirectionalLight(0x7fb4ff, 1.65);
  moon.position.set(-12, 24, 14);
  moon.castShadow = true;
  moon.shadow.mapSize.set(1024, 1024);
  Object.assign(moon.shadow.camera, {
    left: -16,
    right: 16,
    top: 16,
    bottom: -16,
    far: 60,
  });
  moon.shadow.bias = -0.002;
  scene.add(moon);

  const streetLights = [
    [1.8, 1.2, 2.2, 2.4, 11],
    [-2.8, 1.4, 1.6, 1.7, 8],
    [3.4, 1.2, -2.6, 2, 9],
    [-3.4, 1, 4.4, 1.1, 6],
    [4.3, 1, 4.2, 1.1, 6],
  ];
  streetLights.forEach(([x, y, z, strength, distance]) => {
    const light = new THREE.PointLight(0xff7a30, strength * GLOW * 3.8, distance, 1.6);
    light.position.set(x, y, z);
    city.add(light);
  });

  // Deterministic PRNG so the skyline always matches the design
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const makeMat = (color, emissive = 0) =>
    new THREE.MeshStandardMaterial({ color, emissive, roughness: 0.75 });

  const add = (geometry, material, x, y, z) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    city.add(mesh);
    return mesh;
  };

  // Generates a building facade texture with randomly illuminated windows
  const createWallMaterial = (width, height, color) => {
    const cols = Math.max(3, Math.round(width * 2.6));
    const rows = Math.max(3, Math.round(height * 2.4));
    const unit = 16;

    const makeCanvas = (fill) => {
      const c = document.createElement('canvas');
      c.width = cols * unit;
      c.height = rows * unit;
      const ctx = c.getContext('2d');
      ctx.fillStyle = fill;
      ctx.fillRect(0, 0, c.width, c.height);
      return ctx;
    };

    const baseCtx = makeCanvas(color);
    const litCtx = makeCanvas('#000');

    for (let r = 0; r < rows; r++) {
      const chance = rnd() < 0.25 ? 0.65 : 0.2;
      for (let col = 0; col < cols; col++) {
        baseCtx.fillStyle = '#0b142b';
        baseCtx.fillRect(col * unit + 3, r * unit + 4, 10, 9);
        if (rnd() < chance) {
          litCtx.fillStyle = WINDOW_COLORS[Math.floor(rnd() * WINDOW_COLORS.length)];
          litCtx.fillRect(col * unit + 3, r * unit + 4, 10, 9);
        }
      }
    }

    const toTexture = (ctx) => {
      const tex = new THREE.CanvasTexture(ctx.canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      return tex;
    };

    return new THREE.MeshStandardMaterial({
      map: toTexture(baseCtx),
      emissiveMap: toTexture(litCtx),
      emissive: 0xffffff,
      emissiveIntensity: 0.95,
      roughness: 0.7,
    });
  };

  const roofMat = makeMat(0x4f86b8);
  const trimMat = makeMat(0x2b4470);

  const addBox = (x, z, w, d, h, color, y = 0) => {
    const sideMat = createWallMaterial(d, h, color);
    const frontMat = createWallMaterial(w, h, color);
    add(
      new THREE.BoxGeometry(w, h, d),
      [sideMat, sideMat, roofMat, roofMat, frontMat, frontMat],
      x,
      y + h / 2,
      z
    );
    add(new THREE.BoxGeometry(w + 0.16, 0.14, d + 0.16), roofMat, x, y + h + 0.05, z);
    if (w > 1.7) {
      add(
        new THREE.BoxGeometry(w * 0.3, 0.35, d * 0.3),
        trimMat,
        x - w * 0.18,
        y + h + 0.28,
        z + d * 0.15
      );
    }
  };

  const addCylinder = (x, z, r, h, color, y = 0) => {
    add(
      new THREE.CylinderGeometry(r, r, h, 32),
      [createWallMaterial(r * 6.28, h, color), roofMat, roofMat],
      x,
      y + h / 2,
      z
    );
    add(new THREE.CylinderGeometry(r + 0.1, r + 0.1, 0.18, 32), roofMat, x, y + h + 0.06, z);
  };

  const antennaTips = [];
  const tipMat = new THREE.MeshBasicMaterial({ color: 0xff4a30 });
  const addMast = (x, z, y, h) => {
    add(new THREE.CylinderGeometry(0.03, 0.07, h, 6), trimMat, x, y + h / 2, z);
    antennaTips.push(add(new THREE.SphereGeometry(0.13, 8, 8), tipMat, x, y + h, z));
  };

  const addSlab = (s, r, h, material, y) => {
    const shape = new THREE.Shape();
    shape.moveTo(-s + r, -s);
    shape.lineTo(s - r, -s);
    shape.quadraticCurveTo(s, -s, s, -s + r);
    shape.lineTo(s, s - r);
    shape.quadraticCurveTo(s, s, s - r, s);
    shape.lineTo(-s + r, s);
    shape.quadraticCurveTo(-s, s, -s, s - r);
    shape.lineTo(-s, -s + r);
    shape.quadraticCurveTo(-s, -s, -s + r, -s);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: h,
      bevelEnabled: false,
      curveSegments: 10,
    });
    add(geo, material, 0, y, 0).rotation.x = -Math.PI / 2;
  };

  const trunkMat = makeMat(0x4a3428);
  const foliageMat = makeMat(0x2d7a63);
  const addTree = (x, z, s) => {
    add(new THREE.CylinderGeometry(0.06 * s, 0.08 * s, 0.4 * s, 6), trunkMat, x, 0.03 + 0.2 * s, z);
    add(new THREE.IcosahedronGeometry(0.42 * s, 1), foliageMat, x, 0.03 + 0.7 * s, z);
  };

  // Platform, perimeter road, and glowing plaza fountain
  addSlab(10.3, 1.5, 0.7, makeMat(0x1c2c58), -0.95);
  addSlab(10, 1.4, 0.05, makeMat(0x16203f), -0.25);
  addSlab(8.3, 0.9, 0.2, makeMat(0x5a7396), -0.2);
  addSlab(7.9, 0.7, 0.03, makeMat(0x33425f), 0);
  add(new THREE.CylinderGeometry(2.2, 2.2, 0.06, 40), makeMat(0xb87a5c, 0x2a1006), 1.8, 0.05, 2.2);
  add(new THREE.CylinderGeometry(0.9, 1, 0.25, 32), makeMat(0x3f7fa8, 0x0c2a3a), 1.8, 0.18, 2.2);
  add(new THREE.CylinderGeometry(0.12, 0.2, 0.8, 12), makeMat(0xffc98a, 0x7a3a10), 1.8, 0.6, 2.2);

  // Skyline buildings
  addBox(-4.6, -4.6, 4, 4, 6.6, BUILDING_COLORS.warm);
  addBox(-4.6, -4.6, 3.1, 3.1, 4.6, BUILDING_COLORS.blue, 6.6);
  addBox(-4.6, -4.6, 1.8, 1.8, 1, BUILDING_COLORS.blue, 11.2);
  addMast(-4.6, -4.6, 12.2, 1.9);

  addCylinder(-5.7, 5.6, 1.55, 9.2, BUILDING_COLORS.dark);
  addMast(-5.7, 5.6, 9.3, 1.2);
  addBox(-6.4, 2.3, 2.3, 2.8, 4.8, BUILDING_COLORS.warm);

  addBox(-1.7, 6.1, 2.4, 2.4, 6.4, BUILDING_COLORS.dark);
  addCylinder(-1.7, 6.1, 0.95, 1.7, BUILDING_COLORS.navy, 6.4);
  addCylinder(-1.7, 6.1, 0.6, 0.9, BUILDING_COLORS.blue, 8.1);
  addMast(-1.7, 6.1, 9, 1.1);
  addBox(0.8, 6.2, 2.3, 2.4, 3.9, BUILDING_COLORS.navy);

  addBox(2.7, -5.9, 2.8, 2.9, 8.8, BUILDING_COLORS.blue);
  addMast(2.3, -5.9, 8.8, 1.7);
  addBox(6.1, -5.6, 2.3, 2.5, 7.9, BUILDING_COLORS.dark);
  addMast(6.3, -5.6, 7.9, 1);

  addBox(-0.8, -6, 2.4, 2.4, 4, BUILDING_COLORS.warm);
  addBox(-6.4, -0.7, 2.2, 2, 3.4, BUILDING_COLORS.navy);
  addBox(-1.4, -1.4, 4, 2.3, 1.7, BUILDING_COLORS.warm);
  addBox(-1.8, -1.4, 2.4, 1.5, 0.7, BUILDING_COLORS.blue, 1.7);
  addBox(6.2, -1.9, 2.2, 2, 3, BUILDING_COLORS.red);
  addBox(6.1, 1.3, 2.5, 2.4, 4.6, BUILDING_COLORS.navy);
  addBox(6.1, 1.3, 1.5, 1.5, 1.2, BUILDING_COLORS.blue, 4.6);
  addBox(6.3, 4.1, 1.8, 1.7, 2.3, BUILDING_COLORS.dark);
  addBox(6.2, 6.6, 1.9, 1.8, 3, BUILDING_COLORS.navy);
  addBox(3.8, 6.6, 1.7, 1.7, 1.8, BUILDING_COLORS.blue);

  // Trees & perimeter road dashes
  const treeCoords = [
    [-7.3, 7.3], [-3.6, 7.4], [-3.5, 3.6], [-1, 3.6], [4.2, 1],
    [4, 3.8], [0.2, 0.7], [3.9, -3.4], [1.2, -3.6], [-3.8, 0.6],
    [7.4, -7.3], [-7.3, -7.3], [7.4, 2.9], [2.4, 7.4],
  ];
  treeCoords.forEach(([x, z], i) => addTree(x, z, 0.9 + (i % 3) * 0.2));

  const dashMat = makeMat(0x9fb4d6);
  const dashGeoH = new THREE.BoxGeometry(0.6, 0.02, 0.07);
  const dashGeoV = new THREE.BoxGeometry(0.07, 0.02, 0.6);
  for (let t = -7.6; t <= 7.7; t += 1.9) {
    [-9.15, 9.15].forEach((edge) => {
      add(dashGeoH, dashMat, t, -0.18, edge);
      add(dashGeoV, dashMat, edge, -0.18, t);
    });
  }

  // Animated cars orbiting the outer road
  const carBodyGeo = new THREE.BoxGeometry(0.85, 0.22, 0.42);
  const carCabinGeo = new THREE.BoxGeometry(0.45, 0.18, 0.36);
  const carLightGeo = new THREE.BoxGeometry(0.04, 0.1, 0.36);
  const carCabinMat = makeMat(0x1a2745);
  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfff0c0 });
  const taillightMat = new THREE.MeshBasicMaterial({ color: 0xff3020 });

  const carColors = [
    0xdc4a36, 0xf2c14e, 0xe8eef8, 0x4aa3df,
    0xff8a3c, 0xe8eef8, 0xdc4a36, 0xf2c14e,
  ];
  const cars = carColors.map((color, i) => {
    const car = new THREE.Group();
    const body = new THREE.Mesh(carBodyGeo, makeMat(color, 0x1a0c08));
    body.position.set(0, 0.12, 0);
    const cabin = new THREE.Mesh(carCabinGeo, carCabinMat);
    cabin.position.set(-0.04, 0.31, 0);
    const front = new THREE.Mesh(carLightGeo, headlightMat);
    front.position.set(0.44, 0.13, 0);
    const back = new THREE.Mesh(carLightGeo, taillightMat);
    back.position.set(-0.44, 0.13, 0);
    car.add(body, cabin, front, back);
    car.userData = {
      start: i * 8.7 + (i % 3) * 1.5,
      lane: i % 2 ? 9.55 : 8.75,
      dir: i % 2 ? 1 : -1,
    };
    city.add(car);
    return car;
  });

  const moveCars = (elapsed) => {
    cars.forEach((car) => {
      const { start, lane, dir } = car.userData;
      const side = 2 * lane;
      const loop = 4 * side;
      const pos = (((start + dir * elapsed * CAR_SPEED) % loop) + loop) % loop;
      const edge = Math.min(3, Math.floor(pos / side));
      const f = pos - edge * side - lane;
      const [x, z] = [
        [f, -lane],
        [lane, f],
        [-f, lane],
        [-lane, -f],
      ][edge];
      car.position.set(x, -0.2, z);
      car.rotation.y = (-edge * Math.PI) / 2 + (dir < 0 ? Math.PI : 0);
    });
  };

  // Controls, responsive resizing, and render loop
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = motionQuery.matches;
  let angle = 0;
  let dragX = null;
  let elapsed = 0;
  let lastTime = performance.now();
  let isVisible = true;

  const draw = () => {
    city.rotation.y = (angle * Math.PI) / 180;
    moveCars(elapsed);
    antennaTips.forEach((tip, i) => {
      tip.scale.setScalar(1 + 0.35 * Math.sin(elapsed * 3 + i));
    });
    renderer.render(scene, camera);
  };

  const handleResize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const ratio = w / h;
    const half = Math.max(12.6, 13.0 / ratio);
    camera.top = half;
    camera.bottom = -half;
    camera.left = -half * ratio;
    camera.right = half * ratio;
    camera.updateProjectionMatrix();
    draw();
  };

  const onPointerDown = (e) => {
    dragX = e.clientX;
    container.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (dragX === null) return;
    angle += (e.clientX - dragX) * 0.5;
    dragX = e.clientX;
    draw();
  };
  const onPointerEnd = () => {
    dragX = null;
  };
  const onKeyDown = (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    angle += e.key === 'ArrowRight' ? 10 : -10;
    draw();
  };
  const onMotionChange = (e) => {
    reducedMotion = e.matches;
  };

  container.addEventListener('pointerdown', onPointerDown);
  container.addEventListener('pointermove', onPointerMove);
  container.addEventListener('pointerup', onPointerEnd);
  container.addEventListener('pointercancel', onPointerEnd);
  container.addEventListener('keydown', onKeyDown);

  if (motionQuery.addEventListener) {
    motionQuery.addEventListener('change', onMotionChange);
  } else {
    motionQuery.addListener(onMotionChange);
  }

  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);

  const intersectionObserver = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
  });
  intersectionObserver.observe(container);

  handleResize();

  let rafId = 0;
  const loop = (now) => {
    rafId = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    if (isVisible && !reducedMotion) {
      elapsed += dt;
      if (dragX === null) angle += dt * ROTATE_SPEED;
      draw();
    }
  };
  rafId = requestAnimationFrame(loop);

  return {
    dispose() {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerup', onPointerEnd);
      container.removeEventListener('pointercancel', onPointerEnd);
      container.removeEventListener('keydown', onKeyDown);
      if (motionQuery.removeEventListener) {
        motionQuery.removeEventListener('change', onMotionChange);
      } else {
        motionQuery.removeListener(onMotionChange);
      }
      disposeObject3D(scene);
      renderer.dispose();
    },
  };
}
