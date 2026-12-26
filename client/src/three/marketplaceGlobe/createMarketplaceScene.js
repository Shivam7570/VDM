import * as THREE from 'three';
import { disposeObject3D } from '../utils/geometry';
import { MAP_HEIGHT, MAP_WIDTH, paintGlobeTextureAndDots } from './drawContinents';
import { createMarketplaceModels } from './marketplaceModels';

// ---------- Settings you can change ----------
const GLOBE_SPEED = 0.14;
const ORBIT_SPEED = 0.05;
const OBJECT_SIZE = 1;
const EXPOSURE = 1;          // overall brightness
const CAMERA_DRIFT = 1;      // 0 = locked camera
const START_LONGITUDE = 78;  // 78 = India faces the camera
// Detailed coastlines. If they cannot load, the existing drawContinents map stays.
const MAP_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/land-50m.json';
const MAP_URL_MOBILE = 'https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json';

const RADIUS = 2.15;
const RING_Y = 3.55;
const FLOOR_Y = -4.75;
const PARTICLES_PER_LINE = 4;

// [latitude, longitude]
const CITIES = [
  [19, 73], [28.6, 77.2], [13, 80.2], [22.6, 88.4], [25.2, 55.3], [51.5, 0], [48.9, 2.3], [52.5, 13.4],
  [40.7, -74], [34, -118], [41.9, -87.6], [19.4, -99], [-23.5, -46.6], [6.5, 3.4], [-26.2, 28], [30, 31.2],
  [55.7, 37.6], [31.2, 121.5], [39.9, 116.4], [35.7, 139.7], [37.6, 127], [1.3, 103.8], [-6.2, 106.8], [-33.9, 151.2],
];

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const easeOut = (x) => 1 - Math.pow(1 - x, 3);

function createCanvas(width, height) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return c;
}

// Turns a TopoJSON land file into rings of [longitude, latitude]
function decodeLand(topology) {
  const { scale, translate } = topology.transform;
  const arcs = topology.arcs.map((arc) => {
    let x = 0;
    let y = 0;
    return arc.map(([dx, dy]) => {
      x += dx;
      y += dy;
      return [x * scale[0] + translate[0], y * scale[1] + translate[1]];
    });
  });
  const land = topology.objects.land;
  const rings = [];
  (land.geometries || [land]).forEach((g) => {
    const polygons = g.type === 'Polygon' ? [g.arcs] : g.arcs;
    polygons.forEach((polygon) =>
      polygon.forEach((ids) => {
        let ring = [];
        ids.forEach((id) => {
          const arc = id < 0 ? arcs[~id].slice().reverse() : arcs[id];
          ring = ring.concat(ring.length ? arc.slice(1) : arc);
        });
        rings.push(ring);
      })
    );
  });
  return rings;
}

// Paints color, glow and roughness maps from the real coastlines
function paintDetailedEarth(rings, W) {
  const H = W / 2;
  const toXY = ([lon, lat]) => [((lon + 180) / 360) * W, ((90 - lat) / 180) * H];
  const land = new Path2D();
  const coast = new Path2D();
  const isMapEdge = ([lon, lat]) => Math.abs(lon) > 179.9 || lat < -89.9;
  rings.forEach((ring) => {
    ring.forEach((point, i) => {
      const [x, y] = toXY(point);
      if (i) land.lineTo(x, y);
      else land.moveTo(x, y);
      if (i && !(isMapEdge(point) && isMapEdge(ring[i - 1]))) coast.lineTo(x, y);
      else coast.moveTo(x, y);
    });
    land.closePath();
  });

  const color = createCanvas(W, H);
  const glow = createCanvas(W, H);
  const rough = createCanvas(W / 2, H / 2);
  const c = color.getContext('2d');
  const g = glow.getContext('2d');
  const r = rough.getContext('2d');
  if (!c || !g || !r) return null;

  const ocean = c.createLinearGradient(0, 0, 0, H);
  ocean.addColorStop(0, '#071a30');
  ocean.addColorStop(0.5, '#0a3560');
  ocean.addColorStop(1, '#071a30');
  c.fillStyle = ocean;
  c.fillRect(0, 0, W, H);
  // Shallow water near the coast
  c.lineJoin = 'round';
  c.strokeStyle = 'rgba(28,120,180,.22)';
  [16, 9].forEach((width) => {
    c.lineWidth = (width * W) / 3072;
    c.stroke(coast);
  });
  c.fillStyle = '#1d6485';
  c.fill(land, 'evenodd');
  g.fillStyle = '#000';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#062033';
  g.fill(land, 'evenodd');

  // Terrain variation and a crisp dot matrix, only on land
  c.save();
  g.save();
  c.clip(land, 'evenodd');
  g.clip(land, 'evenodd');
  for (let i = 0; i < 2600; i++) {
    c.fillStyle = i % 2 ? 'rgba(96,178,176,.10)' : 'rgba(5,32,54,.13)';
    c.beginPath();
    c.ellipse(Math.random() * W, Math.random() * H, 8 + Math.random() * 46, 4 + Math.random() * 18, Math.random() * 3, 0, 6.3);
    c.fill();
  }
  const dot = W / 1100;
  for (let lat = -58; lat <= 82; lat += 1.35) {
    const shrink = Math.cos((lat * Math.PI) / 180);
    const count = Math.floor((360 / 1.35) * shrink);
    for (let i = 0; i < count; i++) {
      const [x, y] = toXY([-180 + (i * 360) / count, lat]);
      c.fillStyle = '#74c9dd';
      c.fillRect(x, y, dot / shrink, dot);
      g.fillStyle = '#2c93b8';
      g.fillRect(x, y, dot / shrink, dot);
    }
  }
  c.restore();
  g.restore();

  c.strokeStyle = '#8be4f7';
  c.lineWidth = W / 1700;
  c.stroke(coast);
  g.strokeStyle = '#3fb4d8';
  g.lineWidth = W / 1700;
  g.stroke(coast);

  CITIES.forEach((city) => {
    const [x, y] = toXY([city[1], city[0]]);
    const size = W / 190;
    const light = g.createRadialGradient(x, y, 0, x, y, size);
    light.addColorStop(0, '#ffe3b0');
    light.addColorStop(0.25, 'rgba(255,170,80,.8)');
    light.addColorStop(1, 'rgba(255,140,50,0)');
    g.fillStyle = light;
    g.fillRect(x - size, y - size, size * 2, size * 2);
  });

  // Green channel = roughness: glossy sea, matte land
  r.scale(0.5, 0.5);
  r.fillStyle = 'rgb(0,62,0)';
  r.fillRect(0, 0, W, H);
  r.fillStyle = 'rgb(0,180,0)';
  r.fill(land, 'evenodd');
  return { color, glow, rough };
}

/**
 * Studio-lit 3D marketplace scene.
 * Same API as before: createMarketplaceScene({ container, canvas }) => { dispose }
 */
export function createMarketplaceScene({ container, canvas }) {
  const isMobile = window.matchMedia('(pointer: coarse)').matches;
  const textures = [];
  let disposed = false;

  // ---------- Renderer: direct to screen with MSAA, so edges stay sharp ----------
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
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 100);
  const world = new THREE.Group();
  scene.add(world);

  // ---------- Studio softboxes for reflections ----------
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x0a121c);
  [
    [-5, 8, 5, 6, 3, 0xffffff, 6],
    [6, 6, 6, 3, 4, 0xe6f2ff, 3],
    [-10, 1, 0, 2, 9, 0x3fa4ff, 7],
    [10, 1, -1, 2, 9, 0x35c6ff, 7],
    [0, 0, 11, 9, 1, 0xcfe4ff, 1.6],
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
  scene.add(new THREE.HemisphereLight(0xbcd8ff, 0x0a1420, 0.55));

  const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.3);
  keyLight.position.set(-5, 9, 10);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.setScalar(isMobile ? 1024 : 2048);
  Object.assign(keyLight.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 32 });
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.025;
  keyLight.shadow.radius = 3;
  scene.add(keyLight);

  const rimLeft = new THREE.DirectionalLight(0x3c94ff, 1.7);
  rimLeft.position.set(-9, 3, -6);
  const rimRight = new THREE.DirectionalLight(0x35d0ff, 1.5);
  rimRight.position.set(9, 4, -6);
  scene.add(rimLeft, rimRight);

  const sweepLight = new THREE.PointLight(0xd8efff, 0, 22, 2);
  scene.add(sweepLight);

  // ---------- Small helpers ----------
  const put = (parent, geometry, material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const additive = (options) => ({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    ...options,
  });
  const radialTexture = (stops) => {
    const c = createCanvas(256, 256);
    const ctx = c.getContext('2d');
    if (ctx) {
      const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
      stops.forEach(([at, color]) => gradient.addColorStop(at, color));
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 256, 256);
    }
    const texture = new THREE.CanvasTexture(c);
    textures.push(texture);
    return texture;
  };
  const softMap = radialTexture([
    [0, 'rgba(255,255,255,1)'],
    [0.45, 'rgba(255,255,255,.45)'],
    [1, 'rgba(255,255,255,0)'],
  ]);

  // ---------- Dark glossy floor and contact shadows ----------
  const floorFade = radialTexture([[0, '#fff'], [0.45, '#bbb'], [1, '#000']]);
  const floor = put(
    world,
    new THREE.CircleGeometry(7.5, 96),
    new THREE.MeshPhysicalMaterial({
      color: 0x12263c,
      roughness: 0.34,
      metalness: 0.3,
      transparent: true,
      alphaMap: floorFade,
      depthWrite: false,
    }),
    0,
    FLOOR_Y
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.renderOrder = -3;

  const shadowGeo = new THREE.PlaneGeometry(1, 1);
  const addContactShadow = () => {
    const blob = put(
      world,
      shadowGeo,
      new THREE.MeshBasicMaterial({ color: 0x000306, map: softMap, transparent: true, opacity: 0, depthWrite: false }),
      0,
      FLOOR_Y + 0.01
    );
    blob.rotation.x = -Math.PI / 2;
    blob.renderOrder = -2;
    return blob;
  };
  const globeShadow = addContactShadow();
  globeShadow.scale.setScalar(4.6);

  // ---------- Earth ----------
  const globe = new THREE.Group();
  world.add(globe);

  const baseCanvas = createCanvas(MAP_WIDTH, MAP_HEIGHT);
  const baseCtx = baseCanvas.getContext('2d', { willReadFrequently: true });
  const baseMap = new THREE.CanvasTexture(baseCanvas);
  baseMap.colorSpace = THREE.SRGBColorSpace;
  baseMap.anisotropy = anisotropy;
  textures.push(baseMap);

  const earthMaterial = new THREE.MeshPhysicalMaterial({
    map: baseMap,
    roughness: 0.38,
    metalness: 0.05,
    clearcoat: 0.45,
    clearcoatRoughness: 0.16,
    emissive: 0xffffff,
    emissiveMap: baseMap,
    emissiveIntensity: 0.3,
  });
  const earth = put(globe, new THREE.SphereGeometry(RADIUS, 128, 96), earthMaterial);
  earth.castShadow = true;

  let dots = null;
  if (baseCtx) {
    const positions = paintGlobeTextureAndDots(baseCtx, RADIUS);
    baseMap.needsUpdate = true;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    dots = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({ color: 0x8fe3ff, size: 0.028, map: softMap, transparent: true, depthWrite: false })
    );
    globe.add(dots);
  }

  const gridMaterial = new THREE.MeshBasicMaterial(additive({ color: 0x4cc9f5, opacity: 0.2 }));
  const gridRadius = RADIUS + 0.006;
  [-60, -30, 0, 30, 60].forEach((lat) => {
    const phi = THREE.MathUtils.degToRad(lat);
    put(
      globe,
      new THREE.TorusGeometry(gridRadius * Math.cos(phi), 0.005, 6, 160),
      gridMaterial,
      0,
      gridRadius * Math.sin(phi)
    ).rotation.x = Math.PI / 2;
  });
  const meridian = new THREE.TorusGeometry(gridRadius, 0.005, 6, 160);
  for (let i = 0; i < 6; i++) put(globe, meridian, gridMaterial).rotation.y = (i * Math.PI) / 6;

  // Thin cyan rim, brightest at the silhouette
  put(
    world,
    new THREE.SphereGeometry(RADIUS * 1.018, 96, 64),
    new THREE.ShaderMaterial(
      additive({
        vertexShader: `
          varying vec3 n;
          varying vec3 e;
          void main() {
            vec4 p = modelViewMatrix * vec4(position, 1.0);
            n = normalize(normalMatrix * normal);
            e = normalize(-p.xyz);
            gl_Position = projectionMatrix * p;
          }
        `,
        fragmentShader: `
          varying vec3 n;
          varying vec3 e;
          void main() {
            float rim = pow(1.0 - clamp(dot(normalize(n), normalize(e)), 0.0, 1.0), 4.0);
            gl_FragColor = vec4(0.22, 0.78, 1.0, rim * 0.85);
          }
        `,
      })
    )
  );

  // ---------- Light pulses that circle the globe ----------
  const pulseRings = [
    { tilt: [1.32, 0.22], speed: 0.16, color: 0x35d0ff, radius: 2.52 },
    { tilt: [1.72, -0.42], speed: -0.12, color: 0x3c8cff, radius: 2.62 },
  ].map(({ tilt: angles, speed, color, radius }) => {
    const uniforms = { uHead: { value: 0 }, uDir: { value: Math.sign(speed) }, uColor: { value: new THREE.Color(color) } };
    const ring = put(
      world,
      new THREE.TorusGeometry(radius, 0.013, 8, 220),
      new THREE.ShaderMaterial(
        additive({
          uniforms,
          vertexShader: `
            varying float vAlong;
            void main() {
              vAlong = uv.x;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            uniform float uHead;
            uniform float uDir;
            uniform vec3 uColor;
            varying float vAlong;
            void main() {
              float behind = fract((uHead - vAlong) * uDir);
              float pulse = exp(-behind * 9.0);
              gl_FragColor = vec4(mix(uColor, vec3(0.85, 0.97, 1.0), pulse * 0.6), 0.2 + pulse * 0.8);
            }
          `,
        })
      )
    );
    ring.rotation.set(angles[0], angles[1], 0);
    return { uniforms, speed };
  });

  // ---------- Products, each with its own line and contact shadow ----------
  const lineGeo = new THREE.CylinderGeometry(1, 1, 1, 6, 40, true);
  const items = createMarketplaceModels({ textures, anisotropy }).map((model, i, all) => {
    const holder = new THREE.Group();
    holder.add(model.group);
    world.add(holder);

    const start = new THREE.Vector3();
    const bend = new THREE.Vector3();
    const end = new THREE.Vector3();
    const uniforms = {
      uA: { value: start },
      uB: { value: bend },
      uC: { value: end },
      uTime: { value: 0 },
      uPower: { value: 0 },
      uColor: { value: new THREE.Color(i % 2 ? 0x3c9cff : 0x35d0ff) },
    };
    const line = put(
      world,
      lineGeo,
      new THREE.ShaderMaterial(
        additive({
          uniforms,
          vertexShader: `
            uniform vec3 uA;
            uniform vec3 uB;
            uniform vec3 uC;
            varying float vT;
            void main() {
              float t = position.y + 0.5;
              vT = t;
              vec3 p = mix(mix(uA, uB, t), mix(uB, uC, t), t);
              vec3 dir = normalize(mix(uB - uA, uC - uB, t));
              vec3 side = normalize(cross(dir, vec3(0.0, 0.0, 1.0)));
              vec3 up = cross(side, dir);
              p += (side * position.x + up * position.z) * 0.013;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
            }
          `,
          fragmentShader: `
            uniform float uTime;
            uniform float uPower;
            uniform vec3 uColor;
            varying float vT;
            void main() {
              float pulse = exp(-fract(uTime - vT) * 6.0);
              float ends = smoothstep(0.0, 0.06, vT) * smoothstep(0.0, 0.1, 1.0 - vT);
              gl_FragColor = vec4(mix(uColor, vec3(1.0), pulse * 0.4), (0.3 + pulse * 0.7) * ends * uPower);
            }
          `,
        })
      )
    );
    line.frustumCulled = false;

    return {
      ...model,
      holder,
      start,
      bend,
      end,
      uniforms,
      shadow: addContactShadow(),
      slot: (i / all.length) * Math.PI * 2 + Math.PI / 8,
      phase: i * 2.4,
      pace: 0.2 + (i % 4) * 0.055,
      near: 0,
    };
  });

  // Energy particles: one draw call for all lines
  const particles = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.034, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xaeeaff, toneMapped: false }),
    items.length * PARTICLES_PER_LINE
  );
  particles.frustumCulled = false;
  world.add(particles);

  // ---------- Load the detailed coastlines ----------
  const abort = new AbortController();
  fetch(isMobile ? MAP_URL_MOBILE : MAP_URL, { signal: abort.signal })
    .then((response) => {
      if (!response.ok) throw new Error(`Map request failed: ${response.status}`);
      return response.json();
    })
    .then((topology) => {
      if (disposed) return;
      const maps = paintDetailedEarth(decodeLand(topology), isMobile ? 2048 : 3072);
      if (!maps) return;
      const toTexture = (c, isColor) => {
        const texture = new THREE.CanvasTexture(c);
        if (isColor) texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = anisotropy;
        textures.push(texture);
        return texture;
      };
      earthMaterial.map = toTexture(maps.color, true);
      earthMaterial.emissiveMap = toTexture(maps.glow, true);
      earthMaterial.roughnessMap = toTexture(maps.rough, false);
      earthMaterial.roughness = 1;
      earthMaterial.emissiveIntensity = 0.75;
      earthMaterial.needsUpdate = true;
      if (dots) {
        globe.remove(dots);
        dots.geometry.dispose();
        dots.material.dispose();
        dots = null;
      }
      if (reducedMotion) draw();
    })
    .catch((error) => {
      if (error.name !== 'AbortError') console.warn('Detailed map not loaded, using the basic map.', error);
    });

  // ---------- State ----------
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = motionQuery.matches;
  let elapsed = reducedMotion ? 12 : 0;
  let spin = -Math.PI / 2 - THREE.MathUtils.degToRad(START_LONGITUDE);
  let spinVelocity = 0;
  let tilt = 0.28;
  let orbitOffset = 0;
  let drag = null;
  let hovering = false;
  let targetX = 0;
  let targetY = 0;
  let mouseX = 0;
  let mouseY = 0;
  let ringX = 4;
  let distance = 20;
  let halfWidth = 5;
  let halfHeight = 5;
  let lastTime = performance.now();
  let isVisible = false;

  const matrix = new THREE.Matrix4();
  const point = new THREE.Vector3();

  function draw(dt = 0) {
    const t = elapsed;
    const intro = easeOut(clamp(t / 2.4, 0, 1));

    // Camera: small push-in, slow drift and parallax
    camera.position.set(
      Math.sin(t * 0.16) * 0.55 * CAMERA_DRIFT + mouseX * 2.2,
      1.7 + Math.sin(t * 0.21) * 0.2 * CAMERA_DRIFT - mouseY * 1.3,
      distance * (1.1 - 0.1 * intro)
    );
    camera.lookAt(0, -0.2, 0);

    globe.rotation.set(tilt, spin - (1 - intro) * 1.6, 0);
    pulseRings.forEach(({ uniforms, speed }) => {
      uniforms.uHead.value = t * speed;
    });

    // Light sweep crosses the scene every 7 seconds
    const sweep = (t % 7) / 7;
    sweepLight.position.set(-9 + sweep * 18, 2.6, 5.5);
    sweepLight.intensity = 85 * Math.pow(Math.sin(sweep * Math.PI), 2);
    if (scene.environmentRotation) scene.environmentRotation.y = Math.sin(t * 0.18) * 0.3;

    items.forEach((item, i) => {
      const enter = easeOut(clamp((t - 0.35 - i * 0.1) / 1.2, 0, 1));
      // Shared orbit plus a personal speed change keeps the spacing safe
      const angle = item.slot + orbitOffset + t * ORBIT_SPEED + 0.09 * Math.sin(t * item.pace + item.phase);
      const { holder, group } = item;

      holder.position.set(
        Math.cos(angle) * ringX,
        Math.sin(angle) * RING_Y + 0.08 * Math.sin(t * 0.9 + item.phase),
        0.25 - Math.sin(angle) * 0.85
      );

      // Products near the pointer lean towards it
      const dx = targetX * 2 * halfWidth - holder.position.x;
      const dy = -targetY * 2 * halfHeight - holder.position.y;
      const wanted = hovering ? Math.exp(-(dx * dx + dy * dy) / 2.2) : 0;
      item.near += (wanted - item.near) * (1 - Math.exp(-dt * 6));
      holder.position.z += item.near * 0.45;
      holder.scale.setScalar(Math.max(0.001, enter * OBJECT_SIZE * (1 + item.near * 0.07)));

      const yaw = item.rotates ? t * 0.28 : 0.2 * Math.sin(t * 0.5 + item.phase);
      group.rotation.set(
        item.pitch + 0.06 * Math.sin(t * 0.7 + item.phase) + mouseY * 0.3,
        item.yaw + yaw + mouseX * 0.45 + (1 - enter) * 2.5,
        0.04 * Math.sin(t * 0.6 + item.phase * 1.7)
      );

      // Connection line
      item.start.copy(holder.position).normalize().multiplyScalar(RADIUS * 1.02);
      item.end.copy(holder.position).addScaledVector(point.copy(holder.position).normalize(), -0.72);
      const length = item.start.distanceTo(item.end);
      item.bend.copy(item.start).add(item.end).multiplyScalar(0.5);
      item.bend.x += -Math.sin(angle) * length * 0.35;
      item.bend.y += Math.cos(angle) * length * 0.35;
      item.bend.z += 0.2;
      item.uniforms.uTime.value = t * 0.45 + i * 0.31;
      item.uniforms.uPower.value = enter;

      for (let j = 0; j < PARTICLES_PER_LINE; j++) {
        const u = (t * (0.2 + (i % 3) * 0.03) + j / PARTICLES_PER_LINE + i * 0.17) % 1;
        const v = 1 - u;
        point
          .set(0, 0, 0)
          .addScaledVector(item.start, v * v)
          .addScaledVector(item.bend, 2 * v * u)
          .addScaledVector(item.end, u * u);
        const size = Math.max(0.001, Math.sin(u * Math.PI) * enter);
        matrix.makeScale(size, size, size).setPosition(point);
        particles.setMatrixAt(i * PARTICLES_PER_LINE + j, matrix);
      }

      // Contact shadow gets darker and tighter close to the floor
      const lift = Math.max(0, holder.position.y - FLOOR_Y - 0.6);
      const contact = Math.exp(-lift * 0.75);
      item.shadow.position.x = holder.position.x;
      item.shadow.position.z = holder.position.z;
      item.shadow.scale.setScalar(1.7 + lift * 0.4);
      item.shadow.material.opacity = 0.85 * contact * enter;
    });
    particles.instanceMatrix.needsUpdate = true;
    globeShadow.material.opacity = 0.4;

    renderer.render(scene, camera);
  }

  // ---------- Fit every product inside the card ----------
  const handleResize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    ringX = clamp(3.9 * camera.aspect, 3.9, 5.4);
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    distance = Math.max(4.85 / tan, (ringX + 1.05) / (tan * camera.aspect)) + 1.2;
    halfHeight = tan * distance;
    halfWidth = halfHeight * camera.aspect;
    camera.updateProjectionMatrix();
    draw();
  };

  // ---------- Interaction ----------
  const previousTouchAction = container.style.touchAction;
  container.style.touchAction = 'pan-y';

  const onPointerDown = (e) => {
    drag = [e.clientX, e.clientY];
    spinVelocity = 0;
    container.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (drag) {
      const move = (e.clientX - drag[0]) * 0.01;
      spin += move;
      orbitOffset += move * 0.12;
      spinVelocity = clamp(move * 30, -4, 4);
      tilt = clamp(tilt + (e.clientY - drag[1]) * 0.006, -0.8, 0.9);
      drag = [e.clientX, e.clientY];
      if (reducedMotion) draw();
      return;
    }
    if (reducedMotion || e.pointerType === 'touch') return;
    const rect = container.getBoundingClientRect();
    targetX = clamp((e.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5);
    targetY = clamp((e.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5);
    hovering = true;
  };
  const onPointerEnd = () => {
    drag = null;
  };
  const onPointerLeave = () => {
    targetX = 0;
    targetY = 0;
    hovering = false;
  };
  const onKeyDown = (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const direction = e.key === 'ArrowRight' ? 1 : -1;
    if (reducedMotion) {
      spin += direction * 0.2;
      draw();
    } else {
      spinVelocity = direction * 1.2;
    }
  };
  const onMotionChange = (e) => {
    reducedMotion = e.matches;
    if (reducedMotion) {
      elapsed = Math.max(elapsed, 12);
      draw();
    }
  };

  container.addEventListener('pointerdown', onPointerDown);
  container.addEventListener('pointermove', onPointerMove);
  container.addEventListener('pointerup', onPointerEnd);
  container.addEventListener('pointercancel', onPointerEnd);
  container.addEventListener('pointerleave', onPointerLeave);
  container.addEventListener('keydown', onKeyDown);
  motionQuery.addEventListener('change', onMotionChange);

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
    const dt = clamp((now - lastTime) / 1000, 0, 0.05);
    lastTime = now;
    if (!isVisible || reducedMotion) return;
    elapsed += dt;
    if (!drag) spin += dt * (GLOBE_SPEED + spinVelocity);
    spinVelocity *= Math.exp(-dt * 2.2);
    const follow = 1 - Math.exp(-dt * 4);
    mouseX += (targetX - mouseX) * follow;
    mouseY += (targetY - mouseY) * follow;
    draw(dt);
  };
  rafId = requestAnimationFrame(loop);

  return {
    dispose() {
      disposed = true;
      abort.abort();
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerup', onPointerEnd);
      container.removeEventListener('pointercancel', onPointerEnd);
      container.removeEventListener('pointerleave', onPointerLeave);
      container.removeEventListener('keydown', onKeyDown);
      motionQuery.removeEventListener('change', onMotionChange);
      container.style.touchAction = previousTouchAction;
      scene.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
      });
      disposeObject3D(scene);
      textures.forEach((texture) => texture.dispose());
      envTarget.dispose();
      keyLight.dispose();
      renderer.dispose();
    },
  };
}
