import * as THREE from 'three';
import { disposeObject3D } from '../utils/geometry';
import {
  EXPERTISE_COLORS,
  STATION_SPACING,
  addMesh,
  createFloorHalo,
  createPaintedTexture,
  createRoundedBox,
} from './config';
import { buildExpertiseStations } from './stations';

const { PI, sin, cos, exp, hypot, floor, min, max, random: R } = Math;

/**
 * Create and run the interactive studio-lit 3D Expertise scene:
 *  - Instanced rippling floor grid with glowing perimeter track & traveling pulses
 *  - 4 interactive platforms: Real Estate Growth, Developer Work, Marketplace SEO, and Target
 *  - Raycast click/hover + smooth camera framing + full WebGL disposal
 */
export function createExpertiseScene({
  root,
  canvas,
  initialActive = 1,
  onSelectStation,
}) {
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = motionQuery.matches;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 90);

  // Studio PMREM reflection environment
  const studioScene = new THREE.Scene();
  studioScene.background = new THREE.Color('#0a0810');
  const addStudioPanel = (x, y, z, w, h, d, color, intensity) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
      })
    );
    mesh.position.set(x, y, z);
    studioScene.add(mesh);
  };
  addStudioPanel(0, 9, 0, 7, 0.2, 7, '#ffffff', 5);
  addStudioPanel(-9, 3, 2, 0.2, 5, 7, '#a78bfa', 7);
  addStudioPanel(3, 3, 9, 7, 3, 0.2, '#cfc4ff', 2.5);
  addStudioPanel(9, 2, -3, 0.2, 4, 5, '#ffffff', 2.5);

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTarget = pmremGenerator.fromScene(studioScene, 0.04);
  scene.environment = envTarget.texture;
  pmremGenerator.dispose();
  disposeObject3D(studioScene);

  // Shared materials
  const makeStd = (color, roughness, metalness) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });

  const materials = {
    lav: makeStd(EXPERTISE_COLORS.lavender, 0.28, 0.15),
    pale: makeStd(EXPERTISE_COLORS.pale, 0.3, 0.1),
    white: makeStd(EXPERTISE_COLORS.white, 0.35, 0.05),
    silver: makeStd(EXPERTISE_COLORS.silver, 0.25, 0.75),
    dark: makeStd(EXPERTISE_COLORS.dark, 0.32, 0.45),
    stone: makeStd(EXPERTISE_COLORS.white, 0.5, 0.3),
    glow: new THREE.MeshBasicMaterial({
      color: EXPERTISE_COLORS.glow,
      toneMapped: false,
      fog: false,
    }),
    bright: new THREE.MeshBasicMaterial({
      color: EXPERTISE_COLORS.white,
      toneMapped: false,
    }),
  };

  // Shared textures
  const softHaloTexture = createPaintedTexture(128, 128, (ctx) => {
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(167,139,250,.9)');
    grad.addColorStop(0.4, 'rgba(140,105,250,.3)');
    grad.addColorStop(1, 'rgba(120,90,250,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  });

  // Floor instanced block field
  const S = STATION_SPACING;
  const cells = [];
  for (let x = -6; x <= 6; x++) {
    for (let z = -6; z <= 6; z++) {
      const r = hypot(x, z);
      if (r > 6.3 || (r > 4.3 && R() < 0.42)) continue;
      const px = x * 0.95;
      const pz = z * 0.95;
      const onLine = Math.abs(Math.max(Math.abs(px), Math.abs(pz)) - S) < 0.5;
      cells.push({
        x: px,
        z: pz,
        r,
        onLine,
        y: onLine ? 0 : -0.08 - R() * 0.42 - (r > 4 ? R() * 0.6 : 0),
      });
    }
  }

  const floorBlocks = new THREE.InstancedMesh(
    createRoundedBox(0.92, 1.8, 0.92, 0.05),
    materials.stone,
    cells.length
  );
  floorBlocks.castShadow = true;
  floorBlocks.receiveShadow = true;
  const blockColor = new THREE.Color();
  cells.forEach((_, i) => {
    floorBlocks.setColorAt(
      i,
      blockColor.set(EXPERTISE_COLORS.floorBase).multiplyScalar(0.6 + R() * 0.6)
    );
  });
  scene.add(floorBlocks);

  // Glowing perimeter track + 4 orbiting pulses
  const track = new THREE.Group();
  scene.add(track);
  for (const s of [-1, 1]) {
    addMesh(track, createRoundedBox(S * 2, 0.05, 0.07, 0.02), materials.glow, 0, 0.05, s * S);
    addMesh(track, createRoundedBox(0.07, 0.05, S * 2, 0.02), materials.glow, s * S, 0.05, 0);
    createFloorHalo(track, softHaloTexture, S * 2.3, 1.1, 0, 0.035, s * S, 0.75);
    createFloorHalo(track, softHaloTexture, 1.1, S * 2.3, s * S, 0.036, 0, 0.75);
  }
  const pulses = [0, 1, 2, 3].map(() =>
    addMesh(track, new THREE.SphereGeometry(0.085, 16, 12), materials.bright, 0, 0.08, 0)
  );

  // 4 Interactive platforms
  const stations = buildExpertiseStations(scene, materials, softHaloTexture);

  // Key shadow directional light + roving lavender spotlight
  const keyLight = new THREE.DirectionalLight('#f1ecff', 2.6);
  keyLight.position.set(-4, 9, 5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.radius = 5;
  keyLight.shadow.bias = -0.0006;
  keyLight.shadow.normalBias = 0.03;
  Object.assign(keyLight.shadow.camera, {
    left: -7,
    right: 7,
    top: 7,
    bottom: -7,
    near: 1,
    far: 22,
  });
  scene.add(keyLight);

  const activeSpot = new THREE.PointLight('#a78bfa', 22, 6, 1.8);
  activeSpot.position.set(-S, 2, -S);
  scene.add(activeSpot);

  // Interactive & animation state
  let activeIndex = initialActive;
  let rippleTime = 9;
  let width = 0;
  let height = 0;
  let distance = 18;
  let isVisible = false;
  let intro = reducedMotion ? 1 : 0;
  let time = 0;
  let mx = 0;
  let my = 0;
  let lx = 0;
  let ly = 0;

  const lookAt = new THREE.Vector3(0, 0.3, 0);
  const desiredLook = new THREE.Vector3();
  const instanceMatrix = new THREE.Matrix4();
  const spotTarget = new THREE.Vector3();
  const raycaster = new THREE.Raycaster();
  const ndcPointer = new THREE.Vector2();

  const setActive = (index, notify = false) => {
    if (index < 0 || index >= 3) return;
    activeIndex = index;
    rippleTime = 0;
    if (notify && onSelectStation) {
      onSelectStation(index);
    }
  };

  const getHitStationIndex = (event) => {
    const rect = canvas.getBoundingClientRect();
    ndcPointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((event.clientY - rect.top) / rect.height) * 2
    );
    raycaster.setFromCamera(ndcPointer, camera);
    const hits = raycaster.intersectObjects(
      stations.map((s) => s.group),
      true
    );
    if (!hits.length) return -1;
    let obj = hits[0].object;
    while (obj && obj.userData.stationIndex === undefined) {
      obj = obj.parent;
    }
    return obj ? obj.userData.stationIndex : -1;
  };

  const onCanvasClick = (e) => {
    const idx = getHitStationIndex(e);
    if (idx >= 0 && idx < 3) setActive(idx, true);
  };

  const onCanvasMove = (e) => {
    const idx = getHitStationIndex(e);
    canvas.style.cursor = idx >= 0 && idx < 3 ? 'pointer' : '';
  };

  const onRootMove = (e) => {
    const rect = root.getBoundingClientRect();
    mx = (e.clientX - rect.left) / rect.width - 0.5;
    my = (e.clientY - rect.top) / rect.height - 0.5;
  };

  const onMotionChange = (e) => {
    reducedMotion = e.matches;
    if (reducedMotion) intro = 1;
  };

  canvas.addEventListener('click', onCanvasClick);
  canvas.addEventListener('pointermove', onCanvasMove);
  root.addEventListener('pointermove', onRootMove, { passive: true });
  if (motionQuery.addEventListener) {
    motionQuery.addEventListener('change', onMotionChange);
  } else {
    motionQuery.addListener(onMotionChange);
  }

  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      isVisible = entries[entries.length - 1].isIntersecting;
    },
    { threshold: 0.1 }
  );
  intersectionObserver.observe(root);

  const fitSize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h || (w === width && h === height)) return;
    width = w;
    height = h;
    renderer.setPixelRatio(min(window.devicePixelRatio || 1, w < 700 ? 1.5 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;

    const stacked = root.clientWidth <= 620;
    distance = stacked
      ? 21 * max(1, 1.15 / camera.aspect)
      : 22 * max(1, 1.62 / camera.aspect);

    if (stacked) {
      camera.clearViewOffset();
    } else {
      camera.setViewOffset(w, h, -w * 0.215, 0, w, h);
    }
    camera.updateProjectionMatrix();
  };

  let rafId = 0;
  let lastTime = performance.now();

  const renderFrame = (now) => {
    rafId = requestAnimationFrame(renderFrame);
    const dt = min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    if (!isVisible) return;

    fitSize();
    if (!width) return;

    if (!reducedMotion) {
      time += dt;
      intro = min(1, intro + dt / 1.8);
      lx += (mx - lx) * 0.05;
      ly += (my - ly) * 0.05;
    }

    rippleTime += dt;
    const ease = reducedMotion ? 1 : 1 - exp(-dt * 5);
    const targetPos = stations[activeIndex].group.position;

    // Update rippling floor blocks
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i];
      const p = min(1, max(0, intro * 1.9 - c.r * 0.14));
      const e = 1 - Math.pow(1 - p, 3);
      const dist = hypot(c.x - targetPos.x, c.z - targetPos.z) - rippleTime * 5;
      const wave =
        reducedMotion || c.onLine
          ? 0
          : 0.22 * exp(-dist * dist * 1.4) * exp(-rippleTime * 0.9);
      const bob = c.onLine || reducedMotion ? 0 : 0.025 * sin(time * 0.9 + c.x + c.z * 1.7);
      instanceMatrix.makeTranslation(c.x, c.y - 0.9 - (1 - e) * 3 + wave + bob, c.z);
      floorBlocks.setMatrixAt(i, instanceMatrix);
    }
    floorBlocks.instanceMatrix.needsUpdate = true;

    // Update platforms + floating accessories
    stations.forEach((station, i) => {
      station.activeWeight += ((i === activeIndex ? 1 : 0) - station.activeWeight) * ease;
      const p = min(1, max(0, intro * 2.2 - 0.75 - i * 0.15));
      const e = p < 1 ? 1 - Math.pow(1 - p, 3) * cos(p * 5) : 1;

      station.group.position.y = station.activeWeight * 0.2 - (1 - e) * 0.6;
      station.items.scale.setScalar(max(0.001, e * (1 + station.activeWeight * 0.12)));
      station.rim.material.opacity = 0.3 + 0.7 * station.activeWeight;
      station.halo.material.opacity = (0.18 + 0.75 * station.activeWeight) * p;

      for (const floater of station.floaters) {
        floater.obj.position.y = floater.baseY + sin(time * 1.4 + floater.phase) * floater.amp;
      }
    });

    // Update track pulses
    track.visible = intro > 0.55;
    pulses.forEach((pulse, i) => {
      const u = ((time * 0.09 + i / 4) % 1) * 4;
      const side = floor(u);
      const f = (u - side) * 2 * S - S;
      pulse.position.set([-S, f, S, -f][side], 0.08, [-f, -S, f, S][side]);
    });

    // Smooth camera & roving spotlight follow
    desiredLook.set(targetPos.x * 0.2, 0.45, targetPos.z * 0.2);
    lookAt.lerp(desiredLook, ease * 0.6);
    spotTarget.set(targetPos.x + 0.6, 2.3, targetPos.z + 0.6);
    activeSpot.position.lerp(spotTarget, ease);

    const yaw = PI / 4 + lx * 0.3 + (1 - intro) * 0.35;
    const elevation = 0.6 + ly * 0.12;
    camera.position.set(
      lookAt.x + distance * cos(elevation) * sin(yaw),
      lookAt.y + distance * sin(elevation),
      lookAt.z + distance * cos(elevation) * cos(yaw)
    );
    camera.lookAt(lookAt);

    renderer.render(scene, camera);
  };

  rafId = requestAnimationFrame(renderFrame);

  return {
    setActive(index) {
      setActive(index, false);
    },
    dispose() {
      cancelAnimationFrame(rafId);
      intersectionObserver.disconnect();
      canvas.removeEventListener('click', onCanvasClick);
      canvas.removeEventListener('pointermove', onCanvasMove);
      root.removeEventListener('pointermove', onRootMove);
      if (motionQuery.removeEventListener) {
        motionQuery.removeEventListener('change', onMotionChange);
      } else {
        motionQuery.removeListener(onMotionChange);
      }
      disposeObject3D(scene);
      envTarget.dispose();
      softHaloTexture.dispose();
      renderer.dispose();
    },
  };
}
