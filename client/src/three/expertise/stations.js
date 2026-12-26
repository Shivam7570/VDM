import * as THREE from 'three';
import {
  EXPERTISE_COLORS,
  STATION_SPACING,
  addMesh,
  createFloorHalo,
  createPaintedTexture,
  createRoundedBox,
} from './config';

const { PI, floor, random: R } = Math;

function configureStroke(ctx) {
  ctx.strokeStyle = EXPERTISE_COLORS.white;
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
}

function createIconTile(drawFn, size, materials) {
  const group = new THREE.Group();
  addMesh(group, createRoundedBox(size, size, 0.14, 0.12), materials.dark);
  addMesh(
    group,
    createRoundedBox(size * 1.05, size * 1.05, 0.05, 0.12),
    materials.lav,
    0,
    0,
    -0.05
  ).castShadow = false;

  addMesh(
    group,
    new THREE.PlaneGeometry(size * 0.8, size * 0.8),
    new THREE.MeshBasicMaterial({
      map: createPaintedTexture(256, 256, drawFn),
      transparent: true,
      toneMapped: false,
    }),
    0,
    0,
    0.075
  );

  group.rotation.y = PI / 4;
  return group;
}

function buildRealEstateStation(parent, materials, registerFloat) {
  const addTower = (x, z, w, h, mat) => {
    addMesh(parent, createRoundedBox(w, h, w, 0.04), mat, x, h / 2, z);
    const rows = floor(h / 0.2) - 1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < 3; c++) {
        const lit = R() < 0.6 ? materials.bright : materials.glow;
        const paneGeo = new THREE.PlaneGeometry(0.08, 0.09);
        const offset = (c - 1) * 0.14;
        const y = 0.18 + r * 0.2;
        addMesh(parent, paneGeo, lit, x + offset, y, z + w / 2 + 0.002);
        addMesh(parent, paneGeo, lit, x + w / 2 + 0.002, y, z + offset).rotation.y = PI / 2;
      }
    }
  };

  addTower(-0.42, -0.4, 0.54, 1.5, materials.dark);
  addTower(0.3, -0.45, 0.54, 1.05, materials.lav);

  addMesh(parent, createRoundedBox(0.62, 0.4, 0.52, 0.03), materials.white, 0.32, 0.2, 0.42);
  addMesh(parent, new THREE.ConeGeometry(0.52, 0.34, 4), materials.lav, 0.32, 0.57, 0.42).rotation.y = PI / 4;
  addMesh(parent, new THREE.PlaneGeometry(0.13, 0.24), materials.dark, 0.32, 0.13, 0.685);

  addMesh(parent, new THREE.SphereGeometry(0.14, 16, 12), materials.pale, -0.45, 0.28, 0.45);
  addMesh(parent, new THREE.CylinderGeometry(0.025, 0.025, 0.2, 8), materials.silver, -0.45, 0.1, 0.45);

  const pin = new THREE.Group();
  addMesh(pin, new THREE.SphereGeometry(0.21, 32, 24), materials.lav);
  addMesh(pin, new THREE.ConeGeometry(0.178, 0.36, 32), materials.lav, 0, -0.27, 0).rotation.x = PI;
  addMesh(pin, new THREE.CylinderGeometry(0.1, 0.1, 0.44, 24), materials.white).rotation.set(PI / 2, PI / 4, 0, 'YXZ');
  pin.position.set(-0.05, 2.05, 0);
  parent.add(pin);
  registerFloat(pin, 0.07);
}

function buildDeveloperStation(parent, materials, registerFloat) {
  const laptop = new THREE.Group();
  laptop.rotation.y = PI / 4;
  parent.add(laptop);

  addMesh(laptop, createRoundedBox(1.55, 0.08, 1, 0.05), materials.silver, 0, 0.05, 0.2);

  const keyboardTex = createPaintedTexture(256, 160, (ctx, w, h) => {
    ctx.fillStyle = '#17131f';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#3a3150';
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 12; c++) {
        ctx.fillRect(10 + c * 20, 8 + r * 22, 16, 17);
      }
    }
    ctx.fillRect(88, 106, 80, 44);
  });

  addMesh(
    laptop,
    new THREE.PlaneGeometry(1.35, 0.82),
    new THREE.MeshStandardMaterial({ map: keyboardTex, roughness: 0.5 }),
    0,
    0.095,
    0.2
  ).rotation.x = -PI / 2;

  const lid = new THREE.Group();
  lid.position.set(0, 0.08, -0.28);
  lid.rotation.x = -0.2;
  laptop.add(lid);

  addMesh(lid, createRoundedBox(1.55, 1.02, 0.06, 0.06), materials.silver, 0, 0.53, 0);

  const codeTex = createPaintedTexture(768, 480, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#1d1433');
    grad.addColorStop(1, '#0e0a18');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    [EXPERTISE_COLORS.lavender, EXPERTISE_COLORS.silver, EXPERTISE_COLORS.white].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(34 + i * 30, 32, 9, 0, Math.PI * 2);
      ctx.fill();
    });

    const lines = [
      [0, 150, 90],
      [1, 90, 190],
      [2, 210, 70],
      [2, 120, 150],
      [3, 170, 60],
      [2, 80, 110],
      [1, 60, 0],
      [0, 190, 120],
      [1, 130, 80],
    ];
    lines.forEach(([indent, a, b], i) => {
      const y = 80 + i * 42;
      ctx.fillStyle = '#55497a';
      ctx.fillRect(28, y, 16, 12);
      ctx.fillStyle = i % 3 ? EXPERTISE_COLORS.lavender : EXPERTISE_COLORS.white;
      ctx.fillRect(70 + indent * 32, y, a, 14);
      ctx.fillStyle = EXPERTISE_COLORS.silver;
      if (b) ctx.fillRect(84 + indent * 32 + a, y, b, 14);
    });

    ctx.fillStyle = 'rgba(167,139,250,.18)';
    ctx.fillRect(500, 80, 230, 350);
    ctx.fillStyle = EXPERTISE_COLORS.lavender;
    ctx.fillRect(520, 100, 190, 110);
    ctx.fillStyle = EXPERTISE_COLORS.white;
    ctx.fillRect(520, 232, 150, 16);
    ctx.fillStyle = EXPERTISE_COLORS.silver;
    ctx.fillRect(520, 262, 190, 10);
    ctx.fillRect(520, 284, 170, 10);
    ctx.fillStyle = EXPERTISE_COLORS.lavender;
    ctx.fillRect(520, 320, 90, 34);
  });

  addMesh(
    lid,
    new THREE.PlaneGeometry(1.45, 0.92),
    new THREE.MeshBasicMaterial({ map: codeTex, toneMapped: false }),
    0,
    0.53,
    0.033
  );

  const codeTile = createIconTile(
    (ctx) => {
      configureStroke(ctx);
      ctx.moveTo(82, 76);
      ctx.lineTo(32, 128);
      ctx.lineTo(82, 180);
      ctx.moveTo(174, 76);
      ctx.lineTo(224, 128);
      ctx.lineTo(174, 180);
      ctx.moveTo(148, 58);
      ctx.lineTo(108, 198);
      ctx.stroke();
    },
    0.62,
    materials
  );
  codeTile.position.set(0.1, 1.85, -0.1);
  parent.add(codeTile);
  registerFloat(codeTile, 0.08);
}

function buildSeoStation(parent, materials, registerFloat) {
  [0.35, 0.62, 0.9, 1.3].forEach((h, i) => {
    const mat = i === 3 ? materials.lav : i % 2 ? materials.pale : materials.silver;
    addMesh(parent, createRoundedBox(0.27, h, 0.27, 0.04), mat, -0.55 + i * 0.36, h / 2, -0.42);
  });

  const lens = new THREE.Group();
  lens.rotation.y = PI / 4;
  addMesh(lens, new THREE.TorusGeometry(0.36, 0.065, 20, 56), materials.lav);
  addMesh(
    lens,
    new THREE.CircleGeometry(0.34, 40),
    new THREE.MeshPhysicalMaterial({
      color: '#cfc4ff',
      transparent: true,
      opacity: 0.28,
      roughness: 0.05,
      metalness: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  ).castShadow = false;
  addMesh(lens, new THREE.CapsuleGeometry(0.065, 0.4, 8, 16), materials.white, 0.42, -0.42, 0).rotation.z = PI / 4;
  lens.position.set(-0.05, 0.95, 0.5);
  parent.add(lens);
  registerFloat(lens, 0.06);

  const riseTile = createIconTile(
    (ctx) => {
      configureStroke(ctx);
      ctx.moveTo(36, 190);
      ctx.lineTo(100, 120);
      ctx.lineTo(146, 160);
      ctx.lineTo(218, 70);
      ctx.moveTo(160, 66);
      ctx.lineTo(220, 66);
      ctx.lineTo(220, 126);
      ctx.stroke();
    },
    0.52,
    materials
  );
  riseTile.position.set(0.5, 2, -0.4);
  parent.add(riseTile);
  registerFloat(riseTile, 0.07);
}

function buildTargetStation(parent, materials) {
  const aim = new THREE.Group();
  aim.rotation.y = PI / 4;
  aim.position.set(0, 0.72, 0);
  parent.add(aim);

  const rings = [
    [0.68, materials.lav],
    [0.52, materials.white],
    [0.36, materials.lav],
    [0.2, materials.white],
    [0.08, materials.dark],
  ];
  rings.forEach(([r, mat], i) => {
    addMesh(aim, new THREE.CylinderGeometry(r, r, 0.12, 56), mat, 0, 0, i * 0.022).rotation.x = PI / 2;
  });

  const arrow = new THREE.Group();
  addMesh(arrow, new THREE.CylinderGeometry(0.026, 0.026, 0.95, 12), materials.silver, 0, 0.5, 0);
  for (const angle of [0, PI / 2]) {
    addMesh(arrow, createRoundedBox(0.24, 0.24, 0.03, 0.03), materials.pale, 0, 0.94, 0).rotation.y = angle;
  }
  arrow.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(0.5, 0.42, 0.76).normalize()
  );
  arrow.position.z = 0.14;
  aim.add(arrow);
}

/**
 * Build all 4 isometric platforms arranged on the glowing track.
 */
export function buildExpertiseStations(scene, materials, softHaloTexture) {
  const S = STATION_SPACING;
  const coords = [
    [-S, S],
    [-S, -S],
    [S, -S],
    [S, S],
  ];

  const builders = [
    buildRealEstateStation,
    buildDeveloperStation,
    buildSeoStation,
    buildTargetStation,
  ];

  return coords.map(([x, z], index) => {
    const group = new THREE.Group();
    const items = new THREE.Group();
    group.position.set(x, 0, z);
    group.userData.stationIndex = index;

    addMesh(group, createRoundedBox(1.75, 0.42, 1.75, 0.1), materials.dark, 0, 0.24, 0);
    const rim = addMesh(
      group,
      createRoundedBox(1.84, 0.05, 1.84, 0.1),
      new THREE.MeshBasicMaterial({
        color: EXPERTISE_COLORS.rim,
        transparent: true,
        toneMapped: false,
      }),
      0,
      0.09,
      0
    );
    const halo = createFloorHalo(group, softHaloTexture, 4.4, 4.4, 0, 0.045, 0, 0.3);

    items.position.y = 0.45;
    group.add(items);
    scene.add(group);

    const floaters = [];
    const registerFloat = (obj, amp) => {
      floaters.push({ obj, baseY: obj.position.y, amp, phase: R() * 6 });
    };

    builders[index](items, materials, registerFloat);

    return {
      group,
      items,
      rim,
      halo,
      activeWeight: 0,
      floaters,
    };
  });
}
