import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const COLORS = {
  blue: 0x0284d0,
  cyan: 0x35c6ff,
  orange: 0xf27a1a,
  green: 0x0fa36b,
  navy: 0x101a2a,
  slate: 0x263447,
  metal: 0xc8d4e3,
  white: 0xf5f8fc,
  cardboard: 0xb98350,
  tape: 0xe2c08f,
};

const makeStd = (color, roughness = 0.28, metalness = 0.15) =>
  new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness,
    clearcoat: roughness < 0.4 ? 0.85 : 0,
    clearcoatRoughness: 0.12,
  });

const addPart = (parent, geo, mat, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
};

const makeCanvasTex = (w, h, draw, textures, anisotropy) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (ctx) draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  textures.push(tex);
  return tex;
};

function buildCart() {
  const g = new THREE.Group();
  const metal = makeStd(COLORS.metal, 0.2, 0.85);
  const accent = makeStd(COLORS.blue, 0.25, 0.2);

  addPart(g, new RoundedBoxGeometry(0.68, 0.36, 0.46, 2, 0.04), accent, 0, 0.06, 0);
  addPart(g, new THREE.CylinderGeometry(0.025, 0.025, 0.5, 10), metal, -0.38, 0.22, 0).rotation.z = 0.35;
  addPart(g, new THREE.CylinderGeometry(0.03, 0.03, 0.48, 10), metal, -0.46, 0.42, 0).rotation.x = Math.PI / 2;

  const wheelGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.06, 16);
  const wheelMat = makeStd(COLORS.navy, 0.45, 0.2);
  [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]].forEach(([x, z]) => {
    addPart(g, wheelGeo, wheelMat, x, -0.22, z).rotation.x = Math.PI / 2;
  });

  // Mini parcels inside the cart
  addPart(g, new RoundedBoxGeometry(0.24, 0.22, 0.24, 2, 0.02), makeStd(COLORS.orange, 0.4), -0.1, 0.28, -0.04);
  addPart(g, new RoundedBoxGeometry(0.2, 0.16, 0.22, 2, 0.02), makeStd(COLORS.white, 0.35), 0.15, 0.25, 0.05);

  return { group: g, pitch: 0.22, yaw: -0.35, rotates: false };
}

function buildPhone(textures, anisotropy) {
  const g = new THREE.Group();
  const body = makeStd(COLORS.navy, 0.22, 0.6);
  addPart(g, new RoundedBoxGeometry(0.54, 0.96, 0.075, 4, 0.06), body);

  const screenTex = makeCanvasTex(256, 480, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0c2340');
    grad.addColorStop(1, '#071426');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#35c6ff';
    ctx.fillRect(28, 52, w - 56, 120);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(28, 200, 140, 20);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(28, 232, 180, 14);
    ctx.fillRect(28, 256, 150, 14);

    ctx.fillStyle = '#f27a1a';
    ctx.beginPath();
    ctx.roundRect(28, 304, w - 56, 48, 24);
    ctx.fill();

    ctx.fillStyle = 'rgba(53,198,255,0.22)';
    ctx.fillRect(28, 380, 92, 66);
    ctx.fillRect(136, 380, 92, 66);
  }, textures, anisotropy);

  addPart(
    g,
    new THREE.PlaneGeometry(0.46, 0.86),
    new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }),
    0,
    0,
    0.04
  );

  return { group: g, pitch: 0.1, yaw: 0.25, rotates: false };
}

function buildMail() {
  const g = new THREE.Group();
  const base = makeStd(COLORS.orange, 0.3, 0.15);
  const flap = makeStd(0xffa452, 0.28, 0.15);

  addPart(g, new RoundedBoxGeometry(0.84, 0.56, 0.12, 3, 0.04), base);
  const tri = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.3, 3), flap);
  tri.position.set(0, 0.09, 0.075);
  tri.rotation.set(0, 0, Math.PI);
  tri.scale.set(1.18, 1, 0.12);
  g.add(tri);

  const badge = addPart(g, new THREE.SphereGeometry(0.11, 16, 16), makeStd(0xffffff, 0.2, 0.1), 0.36, 0.24, 0.08);
  badge.material.emissive = new THREE.Color(0x35d0ff);
  badge.material.emissiveIntensity = 0.6;

  return { group: g, pitch: 0.12, yaw: -0.2, rotates: false };
}

function buildTruck() {
  const g = new THREE.Group();
  const cargo = makeStd(COLORS.green, 0.3, 0.12);
  const cab = makeStd(COLORS.white, 0.25, 0.2);
  const glass = makeStd(COLORS.cyan, 0.1, 0.4);
  const wheelMat = makeStd(COLORS.navy, 0.55, 0.15);

  addPart(g, new RoundedBoxGeometry(0.68, 0.46, 0.44, 3, 0.03), cargo, -0.18, 0.08, 0);
  addPart(g, new RoundedBoxGeometry(0.32, 0.34, 0.42, 3, 0.04), cab, 0.34, 0.02, 0);
  addPart(g, new RoundedBoxGeometry(0.18, 0.14, 0.36, 2, 0.02), glass, 0.41, 0.09, 0);

  const wheelGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.07, 16);
  [[-0.3, -0.22], [0.3, -0.22], [-0.3, 0.22], [0.3, 0.22]].forEach(([x, z]) => {
    addPart(g, wheelGeo, wheelMat, x, -0.17, z).rotation.x = Math.PI / 2;
  });

  return { group: g, pitch: 0.16, yaw: 0.45, rotates: false };
}

function buildCreditCard(textures, anisotropy) {
  const g = new THREE.Group();
  const tex = makeCanvasTex(512, 320, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#162840');
    grad.addColorStop(1, '#091220');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#35c6ff';
    ctx.fillRect(0, 56, w, 46);
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.roundRect(42, 138, 76, 56, 10);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(42, 234, 220, 18);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(42, 266, 110, 14);

    ctx.fillStyle = '#f27a1a';
    ctx.beginPath();
    ctx.arc(412, 248, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(242,193,78,0.85)';
    ctx.beginPath();
    ctx.arc(444, 248, 28, 0, Math.PI * 2);
    ctx.fill();
  }, textures, anisotropy);

  addPart(g, new RoundedBoxGeometry(0.92, 0.58, 0.055, 3, 0.045), makeStd(COLORS.slate, 0.2, 0.7));
  addPart(g, new THREE.PlaneGeometry(0.86, 0.52), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 0, 0.03);

  return { group: g, pitch: 0.14, yaw: -0.3, rotates: false };
}

function buildParcel() {
  const g = new THREE.Group();
  addPart(g, new RoundedBoxGeometry(0.64, 0.52, 0.58, 3, 0.03), makeStd(COLORS.cardboard, 0.75, 0.05));
  addPart(g, new THREE.BoxGeometry(0.12, 0.535, 0.595), makeStd(COLORS.tape, 0.5, 0.05));
  addPart(g, new THREE.BoxGeometry(0.655, 0.04, 0.12), makeStd(COLORS.tape, 0.5, 0.05), 0, 0.265, 0);
  addPart(g, new THREE.PlaneGeometry(0.18, 0.14), makeStd(COLORS.white, 0.65), 0.17, -0.06, 0.295);

  return { group: g, pitch: 0.25, yaw: 0.55, rotates: true };
}

function buildPriceTag() {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-0.34, -0.1);
  shape.lineTo(0.05, 0.36);
  shape.lineTo(0.36, 0.36);
  shape.lineTo(0.36, 0.05);
  shape.lineTo(-0.08, -0.38);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 3,
  });
  geo.center();
  addPart(g, geo, makeStd(COLORS.orange, 0.26, 0.15));
  addPart(g, new THREE.CylinderGeometry(0.055, 0.055, 0.17, 16), makeStd(COLORS.white, 0.3), 0.2, 0.2, 0).rotation.x =
    Math.PI / 2;

  return { group: g, pitch: 0.15, yaw: 0.3, rotates: false };
}

function buildLaptop(textures, anisotropy) {
  const g = new THREE.Group();
  const metal = makeStd(COLORS.metal, 0.24, 0.78);
  addPart(g, new RoundedBoxGeometry(0.88, 0.05, 0.56, 2, 0.02), metal, 0, -0.18, 0.12);

  const lid = new THREE.Group();
  lid.position.set(0, -0.16, -0.14);
  lid.rotation.x = -0.22;
  g.add(lid);
  addPart(lid, new RoundedBoxGeometry(0.88, 0.56, 0.04, 2, 0.02), metal, 0, 0.28, 0);

  const screenTex = makeCanvasTex(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#091526';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#35c6ff';
    ctx.fillRect(34, 224, 62, 60);
    ctx.fillStyle = '#0284d0';
    ctx.fillRect(118, 174, 62, 110);
    ctx.fillStyle = '#0fa36b';
    ctx.fillRect(202, 132, 62, 152);
    ctx.fillStyle = '#f27a1a';
    ctx.fillRect(286, 86, 62, 198);
    ctx.fillStyle = '#7fe0ff';
    ctx.fillRect(370, 52, 62, 232);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(34, 34, 180, 18);
  }, textures, anisotropy);

  addPart(
    lid,
    new THREE.PlaneGeometry(0.8, 0.48),
    new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }),
    0,
    0.28,
    0.022
  );

  return { group: g, pitch: 0.2, yaw: -0.35, rotates: false };
}

/**
 * Create the 8 studio-lit 3D marketplace models orbiting the globe.
 */
export function createMarketplaceModels({ textures, anisotropy }) {
  return [
    buildCart(),
    buildPhone(textures, anisotropy),
    buildMail(),
    buildTruck(),
    buildCreditCard(textures, anisotropy),
    buildParcel(),
    buildPriceTag(),
    buildLaptop(textures, anisotropy),
  ];
}
