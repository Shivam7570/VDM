import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Santa Hat SVG perched on the "P" of Performance
 */
export function SantaHat() {
  return (
    <svg
      viewBox="0 0 64 52"
      aria-hidden="true"
      className="w-8 h-7 sm:w-11 sm:h-9 lg:w-12 lg:h-10 absolute -top-5 -left-2.5 sm:-top-7 sm:-left-3 -rotate-12 drop-shadow-[0_4px_8px_rgba(0,0,0,0.7)] pointer-events-none select-none z-20"
    >
      <path
        d="M12 36 C14 14, 34 4, 52 14 C46 16, 44 22, 48 34 Z"
        fill="url(#santaRed)"
      />
      <path
        d="M44 12 C52 12, 57 18, 56 26 C52 24, 48 20, 44 14 Z"
        fill="#b91c1c"
      />
      <rect x="7" y="31" width="43" height="11" rx="5.5" fill="#f8fafc" />
      <circle cx="56" cy="27" r="6" fill="#ffffff" />
      <defs>
        <linearGradient id="santaRed" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#991b1b" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/**
 * Calligraphic Gold "Merry Christmas" Banner with Holly & Stars
 */
export function MerryChristmasBanner() {
  return (
    <div className="inline-flex items-center gap-2.5 mb-1 select-none">
      <svg viewBox="0 0 36 24" className="w-7 h-5 shrink-0" aria-hidden="true">
        <path
          d="M18 12 C12 4, 4 6, 2 12 C8 14, 12 16, 18 12 Z"
          fill="#15803d"
        />
        <path
          d="M18 12 C14 18, 8 22, 4 19 C9 16, 13 14, 18 12 Z"
          fill="#166534"
        />
        <circle cx="19" cy="11" r="2.6" fill="#dc2626" />
        <circle cx="22.5" cy="13.5" r="2.4" fill="#ef4444" />
      </svg>

      <span
        className="text-2xl sm:text-3xl font-serif italic font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-300 drop-shadow-[0_2px_10px_rgba(251,191,36,0.45)]"
        style={{
          fontFamily:
            "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
        }}
      >
        Merry Christmas
      </span>

      <span className="text-amber-300 text-base animate-pulse">✦</span>
    </div>
  );
}

/**
 * Three.js Festive Christmas Hero Frame:
 * - Top 3D Pine Garland & Twinkling Warm Fairy Lights
 * - Bottom-Corner 3D Wrapped Gift Boxes, Glossy Ornaments, Holly Berries & Pine Sprays
 * - Ambient Twinkling Starlight Glints
 * (Pairs with the existing center dotted sphere + hanging chain in ThreeDragonBackground)
 */
export default function ChristmasHeroDecor() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 640;
    const isMobile = width < 768;

    // 1. Scene, Camera & Transparent WebGLRenderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 12.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    const geometries = [];
    const materials = [];
    const textures = [];
    const trackGeo = (g) => {
      geometries.push(g);
      return g;
    };
    const trackMat = (m) => {
      materials.push(m);
      return m;
    };
    const trackTex = (t) => {
      textures.push(t);
      return t;
    };

    // 2. Festive Warm Holiday Lighting
    const ambient = new THREE.AmbientLight(0xfff1d6, 0.95);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff3d1, 2.6);
    keyLight.position.set(-5, 6, 8);
    scene.add(keyLight);

    const goldWarm = new THREE.PointLight(0xfbbf24, 6.0, 22);
    goldWarm.position.set(0, 4, 5);
    scene.add(goldWarm);

    // Soft Radial Glow Sprite Texture for Fairy Lights & Twinkles
    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = 64;
    glowCanvas.height = 64;
    const gCtx = glowCanvas.getContext('2d');
    const grad = gCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 250, 220, 1)');
    grad.addColorStop(0.25, 'rgba(251, 191, 36, 0.85)');
    grad.addColorStop(0.6, 'rgba(245, 158, 11, 0.25)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    gCtx.fillStyle = grad;
    gCtx.fillRect(0, 0, 64, 64);
    const glowTex = trackTex(new THREE.CanvasTexture(glowCanvas));

    // Shared Materials
    const goldMetalMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        metalness: 0.9,
        roughness: 0.2,
      })
    );
    const redGlossMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xdc2626,
        metalness: 0.45,
        roughness: 0.18,
      })
    );
    const darkGiftMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x17151c,
        metalness: 0.35,
        roughness: 0.4,
      })
    );
    const pineDarkMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0b3b1e,
        roughness: 0.85,
        metalness: 0.05,
      })
    );
    const pineLightMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x155e30,
        roughness: 0.8,
        metalness: 0.05,
      })
    );

    // 3. Top 3D Evergreen Pine Garland & Twinkling Fairy Lights
    const garlandGroup = new THREE.Group();
    scene.add(garlandGroup);

    const needleGeo = trackGeo(new THREE.ConeGeometry(0.11, 0.72, 5));
    const berryGeo = trackGeo(new THREE.SphereGeometry(0.08, 10, 10));
    const bulbGeo = trackGeo(new THREE.SphereGeometry(0.065, 10, 10));
    const fairyLights = [];

    const addPineCluster = (x, y, z, scale = 1, branches = 10) => {
      const cluster = new THREE.Group();
      cluster.position.set(x, y, z);
      for (let i = 0; i < branches; i++) {
        const needle = new THREE.Mesh(
          needleGeo,
          i % 2 === 0 ? pineDarkMat : pineLightMat
        );
        needle.scale.setScalar(scale);
        needle.rotation.z = (Math.random() - 0.5) * 1.9;
        needle.rotation.x = (Math.random() - 0.5) * 0.9;
        needle.position.set(
          (Math.random() - 0.5) * 0.4 * scale,
          (Math.random() - 0.5) * 0.3 * scale,
          0
        );
        cluster.add(needle);
      }
      return cluster;
    };

    // Compute visible horizontal half-span at z=0 so top garland & corner gifts fit both phone & desktop
    const halfH = 12.5 * Math.tan((42 * Math.PI) / 360);
    const initialHalfW = halfH * (width / height);
    const garlandSpan = Math.max(5.2, initialHalfW * 2.15);

    // Drape garland across visible top width
    const garlandPoints = isMobile ? 18 : 28;
    for (let i = 0; i <= garlandPoints; i++) {
      const u = i / garlandPoints;
      const x = (u - 0.5) * garlandSpan;
      const swag = Math.abs(Math.sin(u * Math.PI * 2)) * (isMobile ? 0.35 : 0.65);
      const y = (isMobile ? 4.48 : 4.55) - swag;
      garlandGroup.add(addPineCluster(x, y, -0.5, isMobile ? 0.72 : 1.05, 8));

      if (i % 2 === 0) {
        const bulbMat = trackMat(
          new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
        );
        const bulb = new THREE.Mesh(bulbGeo, bulbMat);
        bulb.position.set(x, y - 0.22, 0.15);
        garlandGroup.add(bulb);

        const haloMat = trackMat(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: 0xfbbf24,
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        const halo = new THREE.Sprite(haloMat);
        halo.position.copy(bulb.position);
        halo.scale.set(isMobile ? 0.65 : 0.75, isMobile ? 0.65 : 0.75, 1);
        garlandGroup.add(halo);
        fairyLights.push({ halo, phase: i * 0.65 });
      }
    }

    // 5. Bottom-Left & Bottom-Right 3D Gifts, Mini Ornaments & Pine Sprays (Visible on Both Phone & Desktop)
    const leftCorner = new THREE.Group();
    const rightCorner = new THREE.Group();
    scene.add(leftCorner);
    scene.add(rightCorner);

    const createGiftBox = (w, h, d, boxMat, ribbonMat) => {
      const gift = new THREE.Group();
      const box = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), boxMat);
      gift.add(box);
      const r1 = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(w + 0.03, h + 0.03, d * 0.2)),
        ribbonMat
      );
      gift.add(r1);
      const r2 = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(w * 0.2, h + 0.03, d + 0.03)),
        ribbonMat
      );
      gift.add(r2);
      const bow = new THREE.Mesh(
        trackGeo(new THREE.TorusKnotGeometry(w * 0.18, 0.035, 24, 6)),
        ribbonMat
      );
      bow.position.y = h / 2 + 0.1;
      gift.add(bow);
      return gift;
    };

    // Bottom-Left festive cluster (local coordinates around corner anchor)
    leftCorner.add(addPineCluster(0, 0, 0.2, 1.4, 14));
    const leftGift1 = createGiftBox(1.1, 1.0, 1.0, darkGiftMat, goldMetalMat);
    leftGift1.position.set(1.5, 0.05, 0.4);
    leftGift1.rotation.y = 0.35;
    leftCorner.add(leftGift1);

    const leftGift2 = createGiftBox(0.9, 0.8, 0.9, redGlossMat, goldMetalMat);
    leftGift2.position.set(2.55, -0.05, 0.7);
    leftGift2.rotation.y = -0.22;
    leftCorner.add(leftGift2);

    const leftBauble = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.55, 24, 24)),
      redGlossMat
    );
    leftBauble.position.set(0.45, 0.32, 0.9);
    leftCorner.add(leftBauble);

    const goldMini = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.36, 20, 20)),
      goldMetalMat
    );
    goldMini.position.set(1.05, 0.05, 1.15);
    leftCorner.add(goldMini);

    [
      [-0.4, 0.75, 0.8],
      [-0.2, 0.9, 0.85],
      [-0.05, 0.68, 0.85],
    ].forEach(([bx, by, bz]) => {
      const b = new THREE.Mesh(berryGeo, redGlossMat);
      b.position.set(bx, by, bz);
      leftCorner.add(b);
    });

    // Bottom-Right festive cluster (local coordinates around corner anchor)
    rightCorner.add(addPineCluster(0, 0, 0.2, 1.4, 14));
    const rightGift = createGiftBox(1.05, 0.92, 0.95, darkGiftMat, goldMetalMat);
    rightGift.position.set(-1.35, 0.0, 0.5);
    rightGift.rotation.y = -0.35;
    rightCorner.add(rightGift);

    const rightRedBauble = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.5, 24, 24)),
      redGlossMat
    );
    rightRedBauble.position.set(-0.22, 0.25, 0.95);
    rightCorner.add(rightRedBauble);

    const rightGoldBauble = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.32, 20, 20)),
      goldMetalMat
    );
    rightGoldBauble.position.set(-2.15, -0.08, 1.0);
    rightCorner.add(rightGoldBauble);

    const layoutCorners = (w, h) => {
      const hw = halfH * (w / h);
      const mobileScreen = w < 768;
      const cornerScale = mobileScreen ? 0.5 : 1;
      leftCorner.scale.setScalar(cornerScale);
      rightCorner.scale.setScalar(cornerScale);
      leftCorner.position.set(
        -hw * (mobileScreen ? 0.92 : 0.88),
        mobileScreen ? -4.35 : -4.1,
        0
      );
      rightCorner.position.set(
        hw * (mobileScreen ? 0.92 : 0.88),
        mobileScreen ? -4.35 : -4.1,
        0
      );
    };
    layoutCorners(width, height);

    // 6. Floating Ambient Golden Twinkles in Hero Air
    const dustCount = isMobile ? 75 : 120;
    const dustGeo = trackGeo(new THREE.BufferGeometry());
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * Math.max(6, initialHalfW * 2);
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 9.5;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 4;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = trackMat(
      new THREE.PointsMaterial({
        size: isMobile ? 0.24 : 0.18,
        map: glowTex,
        color: 0xfde68a,
        transparent: true,
        opacity: 0.82,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // 7. Responsive Resize
    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 640;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      layoutCorners(w, h);
    };

    window.addEventListener('resize', onResize);

    // 8. Animation Loop
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Twinkle top fairy light halos
      for (const fl of fairyLights) {
        const pulse = 0.55 + 0.45 * Math.sin(t * 3.2 + fl.phase);
        fl.halo.scale.setScalar(0.55 + pulse * 0.45);
        fl.halo.material.opacity = 0.45 + pulse * 0.5;
      }

      // Gentle ambient golden glitter drift
      dustPoints.rotation.y = Math.sin(t * 0.2) * 0.06;
      dustPoints.position.y = Math.sin(t * 0.6) * 0.12;

      renderer.render(scene, camera);
    };
    animate();

    // 9. Clean Disposal on Unmount
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden z-[2]"
    />
  );
}
