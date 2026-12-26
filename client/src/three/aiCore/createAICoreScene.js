import * as THREE from 'three';
import { disposeObject3D } from '../utils/geometry';

// ---------- Settings you can change ----------
const SPEED = 1;            // 1.3 = faster intro and movement
const EXPOSURE = 1.15;      // overall brightness
const ORB_COLOR = 0x5a24e6;
const ORB_WAVES = 0.115;    // how liquid the orb looks, 0 = perfect ball
const SHARD_COUNT = 190;
const SHARD_COLORS = [0x5520e0, 0x6a34f0, 0x3a12a8, 0x8d63ff, 0x140b26, 0x4a1bd0, 0xc3aefa, 0x3f4be8];
const ICONS = ['sparkles', 'code', 'layers', 'cloud', 'nodes'];

const ORB_Y = 0.3;
const BOARD_Y = -2.05;
const STILL_FRAME = 11;     // shown when reduced motion is on

// ---------- Animation helpers ----------
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const clamp01 = (n) => clamp(n, 0, 1);
const mix = (a, b, k) => a + (b - a) * k;
const smooth = (x) => x * x * x * (x * (6 * x - 15) + 10);
const easeOut = (x) => 1 - Math.pow(1 - x, 4);
const step = (t, start, duration, ease = smooth) => ease(clamp01((t - start) / duration));
const bump = (t, centre, width) => Math.exp(-(((t - centre) / width) ** 2));
const random = (min, max) => min + Math.random() * (max - min);

function roundedRect(target, w, h, r) {
  const x = -w / 2;
  const y = -h / 2;
  target.moveTo(x + r, y);
  target.lineTo(x + w - r, y);
  target.quadraticCurveTo(x + w, y, x + w, y + r);
  target.lineTo(x + w, y + h - r);
  target.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  target.lineTo(x + r, y + h);
  target.quadraticCurveTo(x, y + h, x, y + h - r);
  target.lineTo(x, y + r);
  target.quadraticCurveTo(x, y, x + r, y);
}

// Draws one icon on a 256 x 256 canvas
function drawIcon(ctx, name) {
  ctx.translate(128, 128);
  ctx.strokeStyle = ctx.fillStyle = '#f3eaff';
  ctx.lineWidth = 17;
  ctx.lineCap = ctx.lineJoin = 'round';
  const line = (points, close = false) => {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    if (close) ctx.closePath();
    ctx.stroke();
  };
  const star = (x, y, r) => {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + r * 0.16, y - r * 0.16, x + r, y);
    ctx.quadraticCurveTo(x + r * 0.16, y + r * 0.16, x, y + r);
    ctx.quadraticCurveTo(x - r * 0.16, y + r * 0.16, x - r, y);
    ctx.quadraticCurveTo(x - r * 0.16, y - r * 0.16, x, y - r);
    ctx.fill();
  };
  if (name === 'sparkles') {
    star(-18, 8, 82);
    star(66, -62, 36);
    star(66, 64, 28);
  } else if (name === 'code') {
    line([[-46, -48], [-94, 0], [-46, 48]]);
    line([[46, -48], [94, 0], [46, 48]]);
    line([[18, -74], [-18, 74]]);
  } else if (name === 'layers') {
    line([[0, -82], [84, -38], [0, 6], [-84, -38]], true);
    line([[-84, 4], [0, 48], [84, 4]]);
    line([[-84, 44], [0, 88], [84, 44]]);
  } else if (name === 'cloud') {
    ctx.beginPath();
    ctx.moveTo(-50, 56);
    ctx.bezierCurveTo(-112, 56, -112, -24, -54, -26);
    ctx.bezierCurveTo(-44, -88, 44, -88, 54, -24);
    ctx.bezierCurveTo(108, -24, 108, 56, 54, 56);
    ctx.closePath();
    ctx.stroke();
  } else {
    line([[-54, 0], [50, -58]]);
    line([[-54, 0], [50, 58]]);
    [[-60, 0], [58, -62], [58, 62]].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 29, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}

/**
 * Purple shards spiral in and melt into a liquid metal AI core.
 * createAICoreScene({ container, canvas }) => { replay, dispose }
 */
export function createAICoreScene({ container, canvas }) {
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
  let pixelRatio = isMobile ? Math.min(dpr, 2) : clamp(dpr, 1.5, 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = EXPOSURE;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);

  // ---------- Studio reflections ----------
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x0b0618);
  [
    [-3, 8, 5, 7, 2, 0xffffff, 8],
    [-9, 2, 2, 1.8, 9, 0x8a4cff, 10],
    [9, 2, 1, 1.8, 9, 0x4d6bff, 9],
    [6, 4, 8, 1, 6, 0xffd9f6, 5],
    [-5, 1, 9, 0.7, 7, 0xffffff, 4.5],
    [0, -8, 3, 9, 3, 0xc03cff, 5],
    [2, 0, -9, 8, 3, 0x5a2cff, 4],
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
  const envTarget = pmrem.fromScene(studio, 0.012);
  scene.environment = envTarget.texture;
  pmrem.dispose();
  disposeObject3D(studio);

  // ---------- Lights ----------
  scene.add(new THREE.HemisphereLight(0xcdbcff, 0x12081f, 0.8));
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.6);
  keyLight.position.set(3, 7, 8);
  const rimLight = new THREE.DirectionalLight(0x9a4cff, 4);
  rimLight.position.set(-6, 3, -5);
  const coreLight = new THREE.PointLight(0xa050ff, 0, 9, 2);
  coreLight.position.set(0, -1.2, 0);
  scene.add(keyLight, rimLight, coreLight);

  // ---------- Materials and small helpers ----------
  const metal = (color, roughness, metalness) =>
    new THREE.MeshPhysicalMaterial({ color, roughness, metalness, clearcoat: 1, clearcoatRoughness: 0.05 });
  const chrome = metal(0xcfc4ee, 0.12, 1);
  const dark = metal(0x181026, 0.2, 0.85);
  const violet = metal(0x6a35ee, 0.12, 0.85);
  const neon = new THREE.MeshBasicMaterial({ color: 0xc79bff, toneMapped: false });

  const put = (parent, geometry, material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const extrude = (shape, depth, bevel, curveSegments) => {
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: depth - bevel * 2,
      bevelEnabled: true,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 4,
      curveSegments,
    });
    geometry.translate(0, 0, -(depth - bevel * 2) / 2);
    return geometry;
  };
  const slabGeometry = (size, depth, radius, bevel) => {
    const shape = new THREE.Shape();
    roundedRect(shape, size - bevel * 2, size - bevel * 2, radius);
    return extrude(shape, depth, bevel, 12);
  };
  const ringGeometry = (inner, outer, depth, bevel) => {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, outer - bevel, 0, Math.PI * 2);
    const hole = new THREE.Path();
    hole.absarc(0, 0, inner + bevel, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    return extrude(shape, depth, bevel, 110);
  };
  const canvasTexture = (size, paint, isColor = false) => {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    if (ctx) paint(ctx, size);
    const texture = new THREE.CanvasTexture(c);
    if (isColor) texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    textures.push(texture);
    return texture;
  };
  const glowMap = canvasTexture(128, (ctx) => {
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.3, 'rgba(255,255,255,.35)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
  });
  const addGlow = (color, width, height, z) => {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowMap,
        color,
        opacity: 0,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sprite.scale.set(width, height, 1);
    sprite.position.set(0, ORB_Y, z);
    scene.add(sprite);
    return sprite;
  };
  const backGlow = addGlow(0x7a2cff, 8.5, 7.5, -2.8);
  const flash = addGlow(0xb880ff, 5, 5, 1.6);

  // ---------- Liquid metal orb (shape is moved on the GPU) ----------
  const orbUniforms = { uTime: { value: 0 }, uWaves: { value: ORB_WAVES } };
  const orbMaterial = metal(ORB_COLOR, 0.07, 0.88);
  orbMaterial.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, orbUniforms);
    shader.vertexShader =
      `
      uniform float uTime;
      uniform float uWaves;
      vec3 liquid(vec3 n) {
        float a = sin(n.x * 2.3 + uTime * 0.9 + 1.4 * sin(n.y * 1.7 + uTime * 0.5));
        float b = sin(n.y * 2.7 - uTime * 0.7 + 1.3 * sin(n.z * 2.1 + uTime * 0.4));
        float c = sin(n.z * 2.5 + uTime * 0.8 + 1.2 * sin(n.x * 1.9 - uTime * 0.6));
        float detail = sin((a + b) * 2.0 + c + uTime * 0.6);
        return n * (1.18 + uWaves * ((a + b + c) * 0.5 + detail * 0.35));
      }
      ` +
      shader.vertexShader
        .replace(
          '#include <beginnormal_vertex>',
          `
          vec3 ballNormal = normalize(position);
          vec3 sideA = normalize(cross(ballNormal, abs(ballNormal.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
          vec3 sideB = cross(ballNormal, sideA);
          vec3 liquidPosition = liquid(ballNormal);
          vec3 objectNormal = normalize(cross(
            liquid(normalize(ballNormal + sideA * 0.02)) - liquidPosition,
            liquid(normalize(ballNormal + sideB * 0.02)) - liquidPosition
          ));
          `
        )
        .replace('#include <begin_vertex>', 'vec3 transformed = liquidPosition;');
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `
      #include <dithering_fragment>
      float rimGlow = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.6);
      gl_FragColor.rgb += mix(vec3(0.35, 0.12, 0.95), vec3(0.95, 0.45, 1.0), rimGlow) * rimGlow * 0.75;
      `
    );
  };
  const orb = put(scene, new THREE.IcosahedronGeometry(1, isMobile ? 30 : 44), orbMaterial, 0, ORB_Y);
  orb.frustumCulled = false;

  // ---------- Three rotating rings ----------
  const rings = [
    { inner: 1.66, outer: 1.74, depth: 0.13, material: chrome, beads: 2, bead: 0.06, beadMaterial: violet },
    { inner: 1.88, outer: 1.99, depth: 0.1, material: dark, beads: 3, bead: 0.075, beadMaterial: chrome },
    { inner: 2.13, outer: 2.19, depth: 0.16, material: violet, beads: 2, bead: 0.06, beadMaterial: chrome },
  ].map(({ inner, outer, depth, material, beads, bead, beadMaterial }, i) => {
    const group = new THREE.Group();
    group.position.y = ORB_Y;
    scene.add(group);
    put(group, ringGeometry(inner, outer, depth, 0.022), material);
    if (i === 1) {
      const lineGeometry = new THREE.TorusGeometry((inner + outer) / 2, 0.011, 8, 180);
      [-1, 1].forEach((side) => put(group, lineGeometry, neon, 0, 0, side * 0.052));
    }
    const beadGeometry = new THREE.SphereGeometry(bead, 24, 16);
    const middle = (inner + outer) / 2;
    for (let j = 0; j < beads; j++) {
      const a = (j * Math.PI * 2) / beads;
      put(group, beadGeometry, beadMaterial, Math.cos(a) * middle, Math.sin(a) * middle);
    }
    return group;
  });

  // ---------- Chip and circuit board ----------
  const board = new THREE.Group();
  scene.add(board);
  [
    [dark, 1.9, 0.18, 0.12, 0.1],
    [violet, 1.35, 0.08, 0.09, 0.21],
    [dark, 1.05, 0.06, 0.07, 0.26],
  ].forEach(([material, size, depth, radius, y]) => {
    put(board, slabGeometry(size, depth, radius, 0.02), material, 0, y).rotation.x = -Math.PI / 2;
  });
  put(board, new THREE.TorusGeometry(0.36, 0.018, 8, 90), neon, 0, 0.3).rotation.x = Math.PI / 2;

  const matrix = new THREE.Matrix4();
  const position = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const scale = new THREE.Vector3(1, 1, 1);
  const euler = new THREE.Euler();
  const UP = new THREE.Vector3(0, 1, 0);

  const pins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.075, 0.06, 0.2), chrome, 44);
  for (let side = 0; side < 4; side++) {
    quaternion.setFromAxisAngle(UP, (side * Math.PI) / 2);
    for (let i = 0; i < 11; i++) {
      position.set(-0.75 + i * 0.15, 0.04, 1).applyQuaternion(quaternion);
      pins.setMatrixAt(side * 11 + i, matrix.compose(position, quaternion, scale));
    }
  }
  pins.frustumCulled = false;
  board.add(pins);

  const circuitMap = canvasTexture(isMobile ? 1024 : 1536, (ctx, size) => {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, size, size);
    ctx.scale(size / 1536, size / 1536);
    ctx.strokeStyle = ctx.fillStyle = '#fff';
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    for (let side = 0; side < 4; side++) {
      for (let i = 0; i < 11; i++) {
        ctx.save();
        ctx.translate(768, 768);
        ctx.rotate((side * Math.PI) / 2);
        const spread = (i - 5) / 5;
        const bend = Math.abs(spread) * random(90, 220);
        let x = (-0.75 + i * 0.15) * 170.7;
        let y = 190;
        ctx.beginPath();
        ctx.moveTo(x, y);
        y += 20 + Math.abs(5 - i) * 14 + random(0, 30);
        ctx.lineTo(x, y);
        x += Math.sign(spread) * bend;
        y += bend;
        ctx.lineTo(x, y);
        y = Math.min(740, y + random(60, 390));
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  });
  const additiveShader = (uniforms, vertexShader, fragmentShader) =>
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  const circuitUniforms = { uMap: { value: circuitMap }, uTime: { value: 0 }, uOpen: { value: 0 } };
  put(
    board,
    new THREE.PlaneGeometry(9, 9),
    additiveShader(
      circuitUniforms,
      `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
      `,
      `
      uniform sampler2D uMap;
      uniform float uTime;
      uniform float uOpen;
      varying vec2 vUv;
      void main() {
        float trace = texture2D(uMap, vUv).r;
        float d = distance(vUv, vec2(0.5)) * 2.0;
        float pulse = exp(-fract(uTime * 0.32 - d * 1.1) * 5.0);
        float fade = (1.0 - smoothstep(0.3, 1.0, d)) * (1.0 - smoothstep(uOpen - 0.15, uOpen, d));
        float glow = 0.1 * exp(-d * 3.5) * uOpen;
        gl_FragColor = vec4(
          mix(vec3(0.45, 0.16, 1.0), vec3(0.95, 0.8, 1.0), pulse),
          trace * fade * (0.22 + 0.9 * pulse) + glow
        );
      }
      `
    )
  ).rotation.x = -Math.PI / 2;

  // Light beam between chip and orb
  const beamUniforms = { uTime: { value: 0 }, uPower: { value: 0 } };
  put(
    scene,
    new THREE.CylinderGeometry(0.62, 0.34, 1.25, 48, 1, true),
    additiveShader(
      beamUniforms,
      `
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vEye;
      void main() {
        vec4 p = modelViewMatrix * vec4(position, 1.0);
        vUv = uv;
        vN = normalize(normalMatrix * normal);
        vEye = normalize(-p.xyz);
        gl_Position = projectionMatrix * p;
      }
      `,
      `
      uniform float uTime;
      uniform float uPower;
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vEye;
      void main() {
        float soft = pow(clamp(dot(normalize(vN), normalize(vEye)), 0.0, 1.0), 2.0);
        float bands = 0.6 + 0.4 * sin(vUv.y * 22.0 - uTime * 5.0);
        gl_FragColor = vec4(0.68, 0.36, 1.0, soft * bands * (1.0 - vUv.y * 0.75) * uPower * 0.55);
      }
      `
    ),
    0,
    -1.13
  );

  // ---------- Shards ----------
  const leafGeometry = (bend, thickness) => {
    const geometry = new THREE.SphereGeometry(1, 36, 18);
    geometry.rotateZ(Math.PI / 2);
    const p = geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const z = p.getZ(i);
      const width = Math.pow(Math.max(0, 1 - Math.abs(x)), 0.28) * (1 + 0.25 * Math.sin(x * 2.4 + 1));
      p.setXYZ(
        i,
        x * 0.42,
        y * thickness * width + bend * x * x * 0.3,
        z * 0.15 * width + 0.05 * Math.sin(x * 3) * z
      );
    }
    geometry.computeVertexNormals();
    return geometry;
  };
  const shardMaterial = metal(0xffffff, 0.08, 0.84);
  const shardColor = new THREE.Color();
  const shardSets = [leafGeometry(0.35, 0.05), leafGeometry(-0.5, 0.09), leafGeometry(0.9, 0.045)].map((geometry) => {
    const count = Math.round((SHARD_COUNT / 3) * (isMobile ? 0.7 : 1));
    const mesh = new THREE.InstancedMesh(geometry, shardMaterial, count);
    mesh.frustumCulled = false;
    scene.add(mesh);
    const shards = Array.from({ length: count }, (_, i) => {
      const h = Math.pow(Math.random(), 0.8); // 0 = top of the sculpture, 1 = bottom
      const stays = Math.random() < 0.3; // 30% keep orbiting, the rest melt into the orb
      mesh.setColorAt(i, shardColor.set(SHARD_COLORS[Math.floor(Math.random() * SHARD_COLORS.length)]));
      return {
        stays,
        angle: random(0, Math.PI * 2),
        delay: random(0, 0.9),
        melt: 3.05 + (1 - h) * 0.75 + random(0, 0.35),
        farRadius: random(7, 13),
        farY: random(-5, 5),
        radius: (0.2 + 1.75 * h) * Math.sqrt(random(0.25, 1)),
        y: 1.9 - 3.3 * h,
        size: random(0.7, 1.4) * (0.75 + h * 1.1),
        pitch: -1.25 + random(-0.25, 0.45),
        endRadius: stays ? random(2.45, 3.5) : 0.75,
        endY: stays ? random(-0.22, 0.22) : ORB_Y,
        endSize: stays ? random(0.22, 0.6) : 0,
        roll: random(0, 6.3),
        rollSpeed: random(0.25, 0.7) * (Math.random() < 0.5 ? -1 : 1),
        phase: random(0, 6.3),
      };
    });
    return { mesh, shards };
  });

  // ---------- Service icons ----------
  const tileGeometry = slabGeometry(0.62, 0.12, 0.15, 0.03);
  const edgeGeometry = slabGeometry(0.65, 0.025, 0.16, 0.008);
  const faceGeometry = new THREE.PlaneGeometry(0.46, 0.46);
  const tileMaterial = metal(0x3a1a86, 0.07, 0.45);
  const edgeMaterial = new THREE.MeshBasicMaterial({ color: 0xb486ff, toneMapped: false });
  const tiles = ICONS.map((name) => {
    const group = new THREE.Group();
    scene.add(group);
    put(group, tileGeometry, tileMaterial);
    put(group, edgeGeometry, edgeMaterial, 0, 0, -0.03);
    put(
      group,
      faceGeometry,
      new THREE.MeshBasicMaterial({
        map: canvasTexture(256, (ctx) => drawIcon(ctx, name), true),
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
      0,
      0,
      0.066
    );
    return group;
  });

  // ---------- Dust ----------
  const dustPositions = [];
  for (let i = 0; i < (isMobile ? 80 : 170); i++) {
    dustPositions.push(random(-6, 6), random(-3.5, 4), random(-6, 5));
  }
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute('position', new THREE.Float32BufferAttribute(dustPositions, 3));
  const dust = new THREE.Points(
    dustGeometry,
    new THREE.PointsMaterial({
      size: 0.05,
      color: 0xc09aff,
      map: glowMap,
      transparent: true,
      opacity: 0.7,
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
  let yawVelocity = 0;
  let dragX = null;
  let targetX = 0;
  let targetY = 0;
  let mouseX = 0;
  let mouseY = 0;
  let isVisible = false;
  let lastTime = performance.now();
  let smoothDelta = 0.016;
  let averageDelta = 0.016;
  let frames = 0;
  const previousOpacity = canvas.style.opacity;
  const previousTouchAction = container.style.touchAction;
  container.style.touchAction = 'pan-y';

  function draw() {
    const t = time;

    // Shards: spiral in, form a sculpture, then melt or stay in orbit
    shardSets.forEach(({ mesh, shards }) => {
      shards.forEach((s, i) => {
        const arrive = step(t, s.delay, 2.3, easeOut);
        const k = step(t, s.melt, s.stays ? 2.4 : 1.5);
        const swell = Math.sin(k * Math.PI);
        const angle = s.angle + 0.32 * t - (1 - arrive) * 2.4 + k * 3.6 + yaw * 0.6;
        const radius = mix(mix(s.farRadius, s.radius, arrive), s.endRadius, k) + swell * 0.55;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        let y = mix(mix(s.farY, s.y, arrive), s.endY, k) + 0.05 * Math.sin(t * 0.8 + s.phase) * arrive;
        if (s.stays) y += k * (ORB_Y - z * 0.2 + x * 0.13);
        position.set(x, y, z);

        const pitch = mix(mix(0, s.pitch, arrive), s.stays ? 0.15 : 0, k);
        quaternion.setFromEuler(euler.set(s.roll + t * s.rollSpeed, -(angle + Math.PI / 2), pitch, 'YZX'));

        const shrink = s.stays ? k : step(t, s.melt + 0.75, 0.75);
        const size = Math.max(0.0001, mix(s.size, s.endSize, shrink) * (0.25 + 0.75 * arrive));
        scale.set(size * (1 + (1 - arrive) * 1.4 + swell * 0.45), size, size);
        mesh.setMatrixAt(i, matrix.compose(position, quaternion, scale));
      });
      mesh.instanceMatrix.needsUpdate = true;
    });

    // Orb grows while the shards melt into it
    const orbIn = step(t, 3.7, 1.9);
    orb.visible = orbIn > 0;
    orb.scale.setScalar(Math.max(0.001, orbIn * (1 + 0.012 * Math.sin(t * 1.3))));
    orb.rotation.y = t * 0.12 + yaw;
    orbUniforms.uTime.value = t;
    orbUniforms.uWaves.value = ORB_WAVES * (1 + 0.17 * Math.sin(t * 0.7) + 1.75 * bump(t, 4.9, 0.75));

    // Rings
    rings.forEach((ring, i) => {
      const k = step(t, 4.6 + i * 0.28, 1.7);
      const extra = (1 - k) * 3;
      ring.visible = k > 0;
      ring.scale.setScalar(Math.max(0.001, mix(1.7, 1, k) * Math.min(1, k * 3)));
      ring.rotation.set(
        [1.1, 0.5, 1.45][i] + t * [0.21, -0.17, 0.09][i] + extra + mouseY * 0.3,
        [0.2, 0.9, -0.3][i] + t * [0.16, 0.2, -0.13][i] + extra + yaw + mouseX * 0.4,
        0
      );
    });

    // Chip, circuits and beam
    const boardIn = step(t, 3, 1.6);
    board.position.y = BOARD_Y - (1 - boardIn) * 1.4;
    board.scale.setScalar(Math.max(0.001, boardIn));
    board.rotation.y = 0.62 + (1 - boardIn) * 1.2 + yaw * 0.35;
    circuitUniforms.uTime.value = t;
    circuitUniforms.uOpen.value = 1.2 * step(t, 4.4, 2.2);
    beamUniforms.uTime.value = t;
    beamUniforms.uPower.value = step(t, 4.5, 1.2);
    coreLight.intensity = 14 * step(t, 4.4, 1.2) * (1 + 0.12 * Math.sin(t * 2));
    backGlow.material.opacity = 0.22 + 0.3 * step(t, 3.6, 2) + 0.04 * Math.sin(t * 1.1);
    flash.material.opacity = 0.55 * bump(t, 5.15, 0.42);

    // Service icons orbit the core
    tiles.forEach((tile, i) => {
      const k = step(t, 5.9 + i * 0.16, 1.5);
      const a = (i * Math.PI * 2) / tiles.length + 0.5 + t * 0.2 - (1 - k) * 1.6 + yaw * 0.5;
      tile.visible = k > 0;
      tile.scale.setScalar(Math.max(0.001, k));
      tile.position.set(
        Math.cos(a) * 3.02 * mix(0.3, 1, k),
        ORB_Y - 0.86 * Math.sin(a) + 0.05 * Math.sin(t * 0.9 + i),
        Math.sin(a) * 1.9
      );
      tile.rotation.set(
        0.08 * Math.sin(t * 0.7 + i) + mouseY * 0.3,
        0.22 * Math.sin(t * 0.5 + i * 1.4) + mouseX * 0.5 + (1 - k) * 3,
        0.05 * Math.sin(t * 0.6 + i * 2)
      );
    });
    dust.rotation.y = t * 0.035;

    // Camera: one long move, then a slow drift
    const move = step(t, 0, 7.2);
    const fit = Math.max(1, 1.42 / camera.aspect); // moves back on narrow cards
    const orbit = mix(-0.95, 0, move) + 0.05 * Math.sin(t * 0.22) * move + mouseX * 0.16;
    const distance = (mix(12.5, 9.3, move) - 1.5 * Math.sin(Math.PI * clamp01(t / 7.2)) ** 2) * fit;
    const height = (mix(-0.8, 1.25, move) + 0.12 * Math.sin(t * 0.27) * move - mouseY * 0.7) * fit;
    camera.position.set(Math.sin(orbit) * distance, height, Math.cos(orbit) * distance);
    camera.lookAt(0, mix(0.1, -0.22, move), 0);

    canvas.style.opacity = String(smooth(clamp01(t / 0.9)));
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
    yawVelocity = 0;
    container.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (dragX !== null) {
      const move = (e.clientX - dragX) * 0.008;
      yaw += move;
      yawVelocity = clamp(move * 30, -4, 4);
      dragX = e.clientX;
      if (reducedMotion) draw();
      return;
    }
    if (reducedMotion || e.pointerType === 'touch') return;
    const rect = container.getBoundingClientRect();
    targetX = clamp((e.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5);
    targetY = clamp((e.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5);
  };
  const onPointerEnd = () => {
    dragX = null;
  };
  const onPointerLeave = () => {
    targetX = 0;
    targetY = 0;
  };
  const onMotionChange = (e) => {
    reducedMotion = e.matches;
    if (reducedMotion) {
      time = Math.max(time, STILL_FRAME);
      draw();
    }
  };

  container.addEventListener('pointerdown', onPointerDown);
  container.addEventListener('pointermove', onPointerMove);
  container.addEventListener('pointerup', onPointerEnd);
  container.addEventListener('pointercancel', onPointerEnd);
  container.addEventListener('pointerleave', onPointerLeave);
  motionQuery.addEventListener('change', onMotionChange);

  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);
  // The intro starts when the card scrolls into view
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
    const dt = clamp((now - lastTime) / 1000, 0, 0.05);
    lastTime = now;
    if (!isVisible || reducedMotion || dt === 0) return;

    // Evens out small frame-time jumps
    smoothDelta += (dt - smoothDelta) * 0.2;
    time += smoothDelta * SPEED;

    // Lowers the resolution a little if the device cannot keep up
    averageDelta += (dt - averageDelta) * 0.04;
    frames++;
    if (frames > 90 && averageDelta > 0.024 && pixelRatio > 1) {
      pixelRatio = Math.max(1, pixelRatio * 0.8);
      renderer.setPixelRatio(pixelRatio);
      handleResize();
      frames = 0;
      averageDelta = 0.016;
    }

    const follow = 1 - Math.exp(-smoothDelta * 3.5);
    mouseX += (targetX - mouseX) * follow;
    mouseY += (targetY - mouseY) * follow;
    if (dragX === null) {
      yaw += yawVelocity * smoothDelta;
      yawVelocity *= Math.exp(-smoothDelta * 1.8);
    }
    draw();
  };
  rafId = requestAnimationFrame(loop);

  return {
    replay() {
      if (!reducedMotion) time = 0;
      yaw = 0;
      yawVelocity = 0;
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
      canvas.style.opacity = previousOpacity;
      container.style.touchAction = previousTouchAction;
      [...shardSets.map((set) => set.mesh), pins].forEach((mesh) => mesh.dispose());
      disposeObject3D(scene);
      textures.forEach((texture) => texture.dispose());
      envTarget.dispose();
      renderer.dispose();
    },
  };
}
