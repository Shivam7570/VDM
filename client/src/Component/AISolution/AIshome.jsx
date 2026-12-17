import { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  ArrowRight,
  X,
  User,
  Bot,
  Zap,
  Share2,
  Phone,
  Mail,
  MessageSquare,
  MessageCircle,
  Globe,
  Megaphone,
  Send,
  MousePointerClick,
  Check,
  Sparkles,
} from 'lucide-react';

/**
 * Custom Styles & Font Loader Component
 * Injects Playfair Display & Plus Jakarta Sans Google Fonts along with luxury ivory & metallic gold styling.
 */
const ThemeStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&family=Playfair+Display:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

    :root {
      --ivory-50: #FBF8F1;
      --ivory-100: #FAF5EA;
      --ivory-200: #F5EFE2;
      --ivory-300: #EAE0CC;
      --charcoal-900: #1D1C1A;
      --charcoal-800: #2D2B27;
      --charcoal-700: #524F49;
      --charcoal-600: #6E6A62;
      --gold-300: #E8C57B;
      --gold-400: #D4A449;
      --gold-500: #C6923A;
      --gold-600: #9E6F21;
      --gold-700: #8C621C;
    }

    html {
      scroll-behavior: smooth;
    }

    .ai-home-shell {
      background: transparent;
      color: #F8FAFC;
      font-family: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      overflow-x: hidden;
    }

    .font-editorial {
      font-family: 'Playfair Display', 'Cormorant Garamond', Georgia, serif;
    }

    .bg-architectural-grid {
      background-image:
        radial-gradient(rgba(212, 164, 73, 0.14) 1px, transparent 1px),
        linear-gradient(to right, rgba(212, 164, 73, 0.04) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(212, 164, 73, 0.04) 1px, transparent 1px);
      background-size: 28px 28px, 112px 112px, 112px 112px;
    }

    .gold-gradient-btn {
      background: linear-gradient(135deg, #D4A449 0%, #C6923A 52%, #9E6F21 100%);
      transition: all 0.28s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .gold-gradient-btn:hover {
      background: linear-gradient(135deg, #DEB056 0%, #CE9A42 52%, #AA7926 100%);
      transform: translateY(-2px);
      box-shadow: 0 14px 32px -6px rgba(198, 146, 58, 0.48);
    }

    .gold-text-gradient {
      background: linear-gradient(135deg, #FDE68A 0%, #D4A449 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .shadow-luxury {
      box-shadow: 0 20px 50px -12px rgba(140, 98, 28, 0.11), 0 4px 16px -2px rgba(29, 28, 26, 0.04);
    }

    .shadow-gold-glow {
      box-shadow: 0 10px 28px -5px rgba(198, 146, 58, 0.38);
    }

    /* 3D Hero Stage & Projected Floating Cards */
    .hero-3d-stage {
      position: relative;
      width: 100%;
      height: 495px;
      touch-action: pan-y;
      user-select: none;
    }

    @media (max-width: 1024px) {
      .hero-3d-stage {
        height: 460px;
      }
    }

    @media (max-width: 640px) {
      .hero-3d-stage {
        height: 410px;
      }
    }

    .projected-card {
      position: absolute;
      top: 0;
      left: 0;
      will-change: transform;
      transform-origin: center center;
      background: rgba(255, 253, 248, 0.93);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border: 1px solid rgba(212, 164, 73, 0.36);
      box-shadow: 0 16px 36px -8px rgba(45, 43, 39, 0.14), 0 2px 6px rgba(198, 146, 58, 0.12);
      border-radius: 16px;
      transition: border-color 0.25s ease, box-shadow 0.25s ease;
      cursor: pointer;
    }

    .projected-card:hover,
    .projected-card.is-highlighted {
      border-color: #C6923A;
      box-shadow: 0 22px 46px -8px rgba(198, 146, 58, 0.34), 0 0 0 2px rgba(212, 164, 73, 0.36);
      z-index: 35 !important;
    }

    @keyframes wavePulse {
      0%, 100% { transform: scaleY(0.32); }
      50% { transform: scaleY(1); }
    }

    .wave-bar {
      animation: wavePulse 1.15s ease-in-out infinite;
      transform-origin: center;
    }
  `}</style>
);

/**
 * 1. Sticky Top Header Component
 */

/**
 * 2. Interactive Three.js 3D AI Microchip & Neural Brain Stage
 * Renders a brushed silver/ivory circuit pedestal with gold corner pins & IC legs,
 * an elevated dark obsidian & gold microchip core with a glowing canvas-textured 'AI' emblem,
 * a luminous 3D golden neural brain network, and 5 golden circuit tubes with traveling light pulses
 * dynamically projected onto 5 frosted glass UI cards.
 */
const ThreeHeroStage = () => {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const cardRefs = useRef([]);
  const highlightFnRef = useRef(null);
  const boostPulseFnRef = useRef(null);
  const [activeNode, setActiveNode] = useState(null);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    // 1. Scene, Camera & WebGLRenderer Setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      38,
      stage.clientWidth / stage.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 2.35, 11.4);
    camera.lookAt(0, -0.35, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(stage.clientWidth, stage.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    // Resource tracking for clean disposal on unmount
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

    // 2. Warm Champagne & Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xfffaf0, 1.45);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff4dc, 2.5);
    keyLight.position.set(5, 9, 7);
    scene.add(keyLight);

    const goldRimLight = new THREE.PointLight(0xffb833, 5.5, 18);
    goldRimLight.position.set(0, 2.1, 0.5);
    scene.add(goldRimLight);

    const fillLight = new THREE.DirectionalLight(0xe8c57b, 1.15);
    fillLight.position.set(-6, 3, -4);
    scene.add(fillLight);

    // Master World Group (Drag-to-orbit + smooth mouse parallax)
    const worldGroup = new THREE.Group();
    worldGroup.position.y = 0.45;
    scene.add(worldGroup);

    // 3. Shared Metallic & Glowing Materials
    const brushedGoldMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd4a449,
        metalness: 0.86,
        roughness: 0.23,
      })
    );

    const obsidianMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x22201d,
        metalness: 0.68,
        roughness: 0.2,
      })
    );

    const silverIvoryPedestalMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf4efe6,
        metalness: 0.25,
        roughness: 0.3,
      })
    );

    const glowingGoldMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffdf91,
        emissive: 0xc6923a,
        emissiveIntensity: 1.45,
        roughness: 0.2,
      })
    );

    // 4. Centerpiece 3D AI Microchip Pedestal
    const chipGroup = new THREE.Group();
    chipGroup.position.set(0, -0.35, 0);
    worldGroup.add(chipGroup);

    // Brushed silver/ivory circuit pedestal base
    const basePlate = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.15, 0.22, 3.15)),
      silverIvoryPedestalMat
    );
    basePlate.position.y = -0.32;
    chipGroup.add(basePlate);

    // Gold perimeter frame
    const goldFrame = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.26, 0.1, 3.26)),
      brushedGoldMat
    );
    goldFrame.position.y = -0.32;
    chipGroup.add(goldFrame);

    // Gold corner pins on the 4 corners of the pedestal
    const cornerPinGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 0.28, 16));
    [
      [-1.48, -1.48],
      [1.48, -1.48],
      [-1.48, 1.48],
      [1.48, 1.48],
    ].forEach(([cx, cz]) => {
      const cornerPin = new THREE.Mesh(cornerPinGeo, brushedGoldMat);
      cornerPin.position.set(cx, -0.26, cz);
      chipGroup.add(cornerPin);
    });

    // Metallic Gold IC Legs around all 4 sides
    const pinGeo = trackGeo(new THREE.BoxGeometry(0.1, 0.08, 0.34));
    for (let i = -5; i <= 5; i++) {
      const offset = i * 0.25;

      const pinF = new THREE.Mesh(pinGeo, brushedGoldMat);
      pinF.position.set(offset, -0.33, 1.7);
      chipGroup.add(pinF);

      const pinB = new THREE.Mesh(pinGeo, brushedGoldMat);
      pinB.position.set(offset, -0.33, -1.7);
      chipGroup.add(pinB);

      const pinL = new THREE.Mesh(pinGeo, brushedGoldMat);
      pinL.rotation.y = Math.PI / 2;
      pinL.position.set(-1.7, -0.33, offset);
      chipGroup.add(pinL);

      const pinR = new THREE.Mesh(pinGeo, brushedGoldMat);
      pinR.rotation.y = Math.PI / 2;
      pinR.position.set(1.7, -0.33, offset);
      chipGroup.add(pinR);
    }

    // Glowing Gold Circuit Sub-layer
    const glowLayer = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.55, 0.14, 2.55)),
      glowingGoldMat
    );
    glowLayer.position.y = -0.14;
    chipGroup.add(glowLayer);

    // Elevated Dark Obsidian Processor Core Block
    const coreBlock = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.25, 0.24, 2.25)),
      obsidianMat
    );
    coreBlock.position.y = 0.04;
    chipGroup.add(coreBlock);

    // Brushed Gold Beveled Top Rim
    const topRim = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.34, 0.06, 2.34)),
      brushedGoldMat
    );
    topRim.position.y = 0.15;
    chipGroup.add(topRim);

    // High-Resolution Canvas Texture for Glowing "AI" Emblem & Inner Circuit Traces
    const aiTextCanvas = document.createElement('canvas');
    aiTextCanvas.width = 512;
    aiTextCanvas.height = 512;
    const ctx = aiTextCanvas.getContext('2d');
    ctx.fillStyle = '#1F1D1A';
    ctx.fillRect(0, 0, 512, 512);

    // Outer & inner golden circuit trace borders
    ctx.strokeStyle = '#E8C57B';
    ctx.lineWidth = 12;
    ctx.strokeRect(32, 32, 448, 448);

    ctx.strokeStyle = 'rgba(212, 164, 73, 0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(56, 56, 400, 400);

    // Golden circuit trace lines extending from inner frame
    ctx.beginPath();
    [130, 256, 382].forEach((pos) => {
      ctx.moveTo(pos, 32);
      ctx.lineTo(pos, 72);
      ctx.moveTo(pos, 440);
      ctx.lineTo(pos, 480);
      ctx.moveTo(32, pos);
      ctx.lineTo(72, pos);
      ctx.moveTo(440, pos);
      ctx.lineTo(480, pos);
    });
    ctx.stroke();

    // Corner node pads
    ctx.fillStyle = '#FFD97D';
    [
      [32, 32],
      [480, 32],
      [32, 480],
      [480, 480],
    ].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 15, 0, Math.PI * 2);
      ctx.fill();
    });

    // Crisp glowing "AI" emblem typography
    ctx.shadowColor = '#FFB833';
    ctx.shadowBlur = 28;
    ctx.fillStyle = '#FFF4D4';
    ctx.font = 'bold 210px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('AI', 256, 268);

    const aiFaceTex = trackTex(new THREE.CanvasTexture(aiTextCanvas));
    const aiFaceMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: aiFaceTex,
        emissiveMap: aiFaceTex,
        emissive: new THREE.Color(0xffc95c),
        emissiveIntensity: 0.78,
        roughness: 0.24,
        metalness: 0.5,
      })
    );

    const aiTopPlate = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(2.06, 2.06)),
      aiFaceMat
    );
    aiTopPlate.rotation.x = -Math.PI / 2;
    aiTopPlate.position.y = 0.185;
    chipGroup.add(aiTopPlate);

    // Holographic Energy Ring around Chip
    const haloRing = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(2.16, 2.25, 64)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xd4a449,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.48,
        })
      )
    );
    haloRing.rotation.x = -Math.PI / 2;
    haloRing.position.y = -0.2;
    chipGroup.add(haloRing);

    // 5. Luminous 3D Golden Neural Brain Network Floating Above Chip
    const brainGroup = new THREE.Group();
    brainGroup.position.set(0, 1.38, 0);
    worldGroup.add(brainGroup);

    const nodePositions = [];
    const nodeGeo = trackGeo(new THREE.SphereGeometry(0.055, 14, 14));
    const smallNodeGeo = trackGeo(new THREE.SphereGeometry(0.032, 10, 10));

    for (const hemi of [-1, 1]) {
      for (let i = 0; i < 44; i++) {
        const u = Math.random() * Math.PI;
        const v = Math.random() * Math.PI;
        const r = 0.68 + Math.random() * 0.28;

        const x = hemi * (0.14 + Math.abs(Math.sin(u) * Math.cos(v)) * 0.68 * r);
        const y = Math.cos(u) * 0.62 * r;
        const z = Math.sin(u) * Math.sin(v) * 0.96 * r;

        const pos = new THREE.Vector3(x, y, z);
        nodePositions.push(pos);

        const mesh = new THREE.Mesh(
          i % 3 === 0 ? nodeGeo : smallNodeGeo,
          i % 2 === 0 ? glowingGoldMat : brushedGoldMat
        );
        mesh.position.copy(pos);
        brainGroup.add(mesh);
      }
    }

    const filamentPoints = [];
    for (let i = 0; i < nodePositions.length; i++) {
      for (let j = i + 1; j < nodePositions.length; j++) {
        if (nodePositions[i].distanceTo(nodePositions[j]) < 0.44) {
          filamentPoints.push(nodePositions[i], nodePositions[j]);
        }
      }
    }
    const filamentGeo = trackGeo(
      new THREE.BufferGeometry().setFromPoints(filamentPoints)
    );
    const filamentMat = trackMat(
      new THREE.LineBasicMaterial({
        color: 0xe6b450,
        transparent: true,
        opacity: 0.72,
      })
    );
    const brainFilaments = new THREE.LineSegments(filamentGeo, filamentMat);
    brainGroup.add(brainFilaments);

    const brainCoreGlow = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.55, 24, 24)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xffcf66,
          transparent: true,
          opacity: 0.18,
        })
      )
    );
    brainCoreGlow.scale.set(1.1, 0.85, 1.35);
    brainGroup.add(brainCoreGlow);

    // Orbiting Golden Energy Particles around Neural Brain
    const orbitParticles = [];
    const orbitGeo = trackGeo(new THREE.SphereGeometry(0.042, 12, 12));
    for (let i = 0; i < 10; i++) {
      const pMesh = new THREE.Mesh(orbitGeo, glowingGoldMat);
      brainGroup.add(pMesh);
      orbitParticles.push({
        mesh: pMesh,
        radius: 0.98 + (i % 3) * 0.14,
        speed: 0.9 + (i % 4) * 0.25,
        phase: (i / 10) * Math.PI * 2,
        tilt: ((i % 3) - 1) * 0.45,
      });
    }

    // 6. Five Golden 3D Circuit Pathways (CatmullRomCurve3) + Traveling Light Pulses
    const anchorConfigs = [
      // 1) Top-Left: CRM Dashboard
      {
        anchor: new THREE.Vector3(-2.55, 1.75, -0.55),
        chipExit: new THREE.Vector3(-1.35, -0.45, -0.45),
        midBend: new THREE.Vector3(-2.15, 0.35, -0.5),
      },
      // 2) Top-Right: Chatbot
      {
        anchor: new THREE.Vector3(2.65, 1.65, -0.45),
        chipExit: new THREE.Vector3(1.35, -0.45, -0.35),
        midBend: new THREE.Vector3(2.2, 0.35, -0.4),
      },
      // 3) Middle-Left: Voice Calling
      {
        anchor: new THREE.Vector3(-3.05, -0.35, 0.75),
        chipExit: new THREE.Vector3(-1.5, -0.45, 0.55),
        midBend: new THREE.Vector3(-2.35, -0.45, 0.65),
      },
      // 4) Bottom-Center: Marketing Automation
      {
        anchor: new THREE.Vector3(0.15, -1.65, 1.45),
        chipExit: new THREE.Vector3(0.1, -0.45, 1.45),
        midBend: new THREE.Vector3(0.12, -1.15, 1.45),
      },
      // 5) Bottom-Right: Lead Pipeline
      {
        anchor: new THREE.Vector3(2.95, -0.55, 0.85),
        chipExit: new THREE.Vector3(1.5, -0.45, 0.65),
        midBend: new THREE.Vector3(2.35, -0.5, 0.75),
      },
    ];

    const circuitMeshes = [];
    const dataPulses = [];
    const terminalGeo = trackGeo(new THREE.SphereGeometry(0.09, 16, 16));
    const pulseGeo = trackGeo(new THREE.SphereGeometry(0.075, 12, 12));
    const pulseMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfff4c8 }));

    anchorConfigs.forEach((cfg, idx) => {
      const curve = new THREE.CatmullRomCurve3([
        cfg.chipExit,
        cfg.midBend,
        cfg.anchor,
      ]);

      const tubeGeo = trackGeo(new THREE.TubeGeometry(curve, 36, 0.032, 10, false));
      const tubeMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xd4a449,
          emissive: 0x9e6f21,
          emissiveIntensity: 0.45,
          metalness: 0.85,
          roughness: 0.25,
        })
      );
      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      worldGroup.add(tubeMesh);
      circuitMeshes.push(tubeMesh);

      const terminalSphere = new THREE.Mesh(terminalGeo, glowingGoldMat);
      terminalSphere.position.copy(cfg.anchor);
      worldGroup.add(terminalSphere);

      const pulseOrb = new THREE.Mesh(pulseGeo, pulseMat);
      worldGroup.add(pulseOrb);
      dataPulses.push({
        mesh: pulseOrb,
        curve,
        progress: idx * 0.2,
        speed: 0.0065,
      });
    });

    highlightFnRef.current = (index, active) => {
      circuitMeshes.forEach((mesh, i) => {
        if (i === index && active) {
          mesh.material.emissive.setHex(0xffb833);
          mesh.material.emissiveIntensity = 1.65;
        } else {
          mesh.material.emissive.setHex(0x9e6f21);
          mesh.material.emissiveIntensity = 0.45;
        }
      });
    };

    boostPulseFnRef.current = (index) => {
      if (dataPulses[index]) {
        dataPulses[index].speed = 0.022;
        setTimeout(() => {
          if (dataPulses[index]) dataPulses[index].speed = 0.0065;
        }, 1200);
      }
    };

    // 7. Ambient Floating Gold Dust Particles
    const particleCount = 65;
    const particleGeo = trackGeo(new THREE.BufferGeometry());
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 8.5;
      particlePositions[i * 3 + 1] = (Math.random() - 0.3) * 4.8;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 5.5;
    }
    particleGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(particlePositions, 3)
    );
    const particleMat = trackMat(
      new THREE.PointsMaterial({
        color: 0xd4a449,
        size: 0.06,
        transparent: true,
        opacity: 0.65,
      })
    );
    const ambientParticles = new THREE.Points(particleGeo, particleMat);
    worldGroup.add(ambientParticles);

    // 8. Interactive Drag-to-Orbit Rotation & Gentle Mouse Parallax
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = 0;
    let targetRotX = 0;
    let currentRotY = 0;
    let currentRotX = 0;
    let parallaxX = 0;
    let parallaxY = 0;

    const onPointerDown = (e) => {
      isDragging = true;
      prevX = e.clientX ?? (e.touches && e.touches[0]?.clientX) ?? 0;
      prevY = e.clientY ?? (e.touches && e.touches[0]?.clientY) ?? 0;
    };

    const onPointerMove = (e) => {
      const clientX = e.clientX ?? (e.touches && e.touches[0]?.clientX) ?? 0;
      const clientY = e.clientY ?? (e.touches && e.touches[0]?.clientY) ?? 0;
      const rect = stage.getBoundingClientRect();

      const normX = ((clientX - rect.left) / rect.width - 0.5) * 2;
      const normY = ((clientY - rect.top) / rect.height - 0.5) * 2;
      parallaxX = THREE.MathUtils.clamp(normX * 0.14, -0.18, 0.18);
      parallaxY = THREE.MathUtils.clamp(normY * 0.08, -0.12, 0.12);

      if (!isDragging) return;
      const dx = clientX - prevX;
      const dy = clientY - prevY;
      prevX = clientX;
      prevY = clientY;

      targetRotY = THREE.MathUtils.clamp(targetRotY + dx * 0.007, -0.65, 0.65);
      targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.005, -0.28, 0.35);
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    canvas.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);
    canvas.addEventListener('touchstart', onPointerDown, { passive: true });
    window.addEventListener('touchmove', onPointerMove, { passive: true });
    window.addEventListener('touchend', onPointerUp);

    // 9. Responsive Canvas Resize
    const handleResize = () => {
      if (!stage) return;
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    // 10. Real-Time 3D -> 2D Screen Projection for Floating UI Cards
    const tempVec = new THREE.Vector3();
    const updateProjectedCards = () => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      const isMobile = width < 640;
      const baseScale = isMobile ? 0.66 : width < 1024 ? 0.84 : 0.96;

      anchorConfigs.forEach((cfg, idx) => {
        const cardEl = cardRefs.current[idx];
        if (!cardEl) return;

        tempVec.copy(cfg.anchor);
        worldGroup.localToWorld(tempVec);
        tempVec.project(camera);

        let x = (tempVec.x * 0.5 + 0.5) * width;
        let y = (-tempVec.y * 0.5 + 0.5) * height;

        const cardW = cardEl.offsetWidth * baseScale;
        const cardH = cardEl.offsetHeight * baseScale;
        const pad = 8;

        x = Math.max(cardW / 2 + pad, Math.min(width - cardW / 2 - pad, x));
        y = Math.max(cardH / 2 + pad, Math.min(height - cardH / 2 - pad, y));

        const depthScale =
          THREE.MathUtils.clamp(1.08 - tempVec.z * 0.14, 0.88, 1.08) *
          baseScale;
        cardEl.style.zIndex = String(Math.round((1 - tempVec.z) * 20));
        cardEl.style.transform = `translate3d(${
          x - cardEl.offsetWidth / 2
        }px, ${y - cardEl.offsetHeight / 2}px, 0) scale(${depthScale.toFixed(
          3
        )})`;
      });
    };

    // 11. Animation Loop
    let frameId;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Smoothly interpolate drag rotation & mouse parallax
      currentRotY += (targetRotY + parallaxX - currentRotY) * 0.07;
      currentRotX += (targetRotX + parallaxY - currentRotX) * 0.07;
      worldGroup.rotation.y = currentRotY;
      worldGroup.rotation.x = currentRotX;

      // Gentle levitation & auto-idle rotation of the 3D Neural Brain
      brainGroup.rotation.y = elapsed * 0.42;
      brainGroup.position.y = 1.38 + Math.sin(elapsed * 1.8) * 0.08;

      // Orbiting golden particles around the neural brain
      orbitParticles.forEach((op) => {
        const angle = elapsed * op.speed + op.phase;
        op.mesh.position.set(
          Math.cos(angle) * op.radius,
          Math.sin(angle * 1.3) * 0.35 + op.tilt,
          Math.sin(angle) * op.radius
        );
      });

      // Subtle breathing pulse on AI chip ring & rim light
      goldRimLight.intensity = 5.0 + Math.sin(elapsed * 2.5) * 1.1;
      haloRing.scale.setScalar(1 + Math.sin(elapsed * 2.0) * 0.03);

      // Slow ambient particle drift
      ambientParticles.rotation.y = elapsed * 0.05;

      // Animate traveling light pulses along each 3D gold circuit tube
      dataPulses.forEach((pulse) => {
        pulse.progress = (pulse.progress + pulse.speed) % 1;
        const pt = pulse.curve.getPointAt(pulse.progress);
        pulse.mesh.position.copy(pt);
      });

      worldGroup.updateMatrixWorld();
      updateProjectedCards();
      renderer.render(scene, camera);
    };

    handleResize();
    animate();

    // Clean disposal of all Three.js geometries, materials, textures & renderer on unmount
    return () => {
      cancelAnimationFrame(frameId);
      canvas.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      canvas.removeEventListener('touchstart', onPointerDown);
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('touchend', onPointerUp);
      window.removeEventListener('resize', handleResize);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, []);

  const handleCardEnter = (idx) => {
    setActiveNode(idx);
    highlightFnRef.current?.(idx, true);
  };

  const handleCardLeave = (idx) => {
    setActiveNode(null);
    highlightFnRef.current?.(idx, false);
  };

  const handleCardClick = (idx) => {
    setActiveNode(idx);
    highlightFnRef.current?.(idx, true);
    boostPulseFnRef.current?.(idx);
  };

  return (
    <div ref={stageRef} className="hero-3d-stage rounded-3xl">
      {/* WebGL Three.js Canvas */}
      <canvas
        ref={canvasRef}
        className="w-full h-full block cursor-grab active:cursor-grabbing"
      />

      {/* Interactive Hint Pill */}
      <div className="absolute bottom-2 right-3 z-30 pointer-events-none flex items-center gap-1.5 bg-black/75 backdrop-blur-md border border-[#D4A449]/40 rounded-full px-3 py-1 text-[11px] font-medium text-slate-200 shadow-sm">
        <MousePointerClick className="w-3.5 h-3.5 text-[#E8C57B]" />
        <span>Drag to rotate 3D AI Core • Click any node</span>
      </div>

      {/* 1) Top-Left Card: CRM Dashboard */}
      <div
        ref={(el) => (cardRefs.current[0] = el)}
        onMouseEnter={() => handleCardEnter(0)}
        onMouseLeave={() => handleCardLeave(0)}
        onClick={() => handleCardClick(0)}
        className={`projected-card w-[205px] sm:w-[235px] p-3 text-left ${
          activeNode === 0 ? 'is-highlighted' : ''
        }`}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold text-[#1D1C1A]">
            CRM Dashboard
          </span>
          <span className="text-[10px] font-semibold text-[#8C621C] bg-[#D4A449]/15 px-1.5 py-0.5 rounded">
            Live
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5 mb-2.5">
          <div className="bg-[#FAF5EA] rounded-lg p-1.5">
            <div className="text-[8.5px] text-[#6E6A62]">Total Leads</div>
            <div className="text-xs font-bold text-[#1D1C1A]">1,248</div>
          </div>
          <div className="bg-[#FAF5EA] rounded-lg p-1.5">
            <div className="text-[8.5px] text-[#6E6A62]">New Leads</div>
            <div className="text-xs font-bold text-[#9E6F21]">368</div>
          </div>
          <div className="bg-[#FAF5EA] rounded-lg p-1.5">
            <div className="text-[8.5px] text-[#6E6A62]">Won Deals</div>
            <div className="text-xs font-bold text-emerald-700">142</div>
          </div>
        </div>
        {/* Mini Donut & Bar Chart */}
        <div className="flex items-center gap-2.5">
          <svg className="w-9 h-9 shrink-0" viewBox="0 0 36 36">
            <circle
              cx="18"
              cy="18"
              r="13"
              fill="none"
              stroke="#EAE0CC"
              strokeWidth="4.5"
            />
            <circle
              cx="18"
              cy="18"
              r="13"
              fill="none"
              stroke="#C6923A"
              strokeWidth="4.5"
              strokeDasharray="56 82"
              strokeLinecap="round"
              transform="rotate(-90 18 18)"
            />
          </svg>
          <div className="flex items-end gap-1.5 h-8 flex-1 pt-1">
            {[42, 65, 54, 82, 70, 96].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t bg-gradient-to-t from-[#C6923A] to-[#E8C57B]"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 2) Top-Right Card: Chatbot */}
      <div
        ref={(el) => (cardRefs.current[1] = el)}
        onMouseEnter={() => handleCardEnter(1)}
        onMouseLeave={() => handleCardLeave(1)}
        onClick={() => handleCardClick(1)}
        className={`projected-card w-[200px] sm:w-[230px] p-3 text-left ${
          activeNode === 1 ? 'is-highlighted' : ''
        }`}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-[11px] font-bold text-[#1D1C1A]">Chatbot</span>
          </div>
          <span className="text-[9px] text-[#6E6A62]">Instant Reply</span>
        </div>
        <div className="space-y-1.5 mb-2">
          <div className="flex items-start gap-1.5">
            <div className="w-5 h-5 rounded-full bg-[#C6923A] text-white flex items-center justify-center shrink-0 mt-0.5">
              <Bot className="w-3 h-3" />
            </div>
            <div className="bg-[#FAF5EA] border border-[#D4A449]/25 rounded-xl rounded-tl-none px-2 py-1 text-[10px] text-[#2D2B27] leading-snug">
              Hi! How can I help you today?
            </div>
          </div>
          <div className="flex justify-end">
            <div className="bg-[#C6923A]/15 border border-[#D4A449]/35 rounded-xl rounded-tr-none px-2 py-1 text-[10px] text-[#1D1C1A] font-medium">
              I'm interested in your services.
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between bg-white border border-[#EAE0CC] rounded-lg px-2 py-1 text-[9px] text-[#6E6A62]">
          <span>Type your message...</span>
          <span className="w-4 h-4 rounded bg-[#C6923A] text-white flex items-center justify-center">
            <Send className="w-2.5 h-2.5" />
          </span>
        </div>
      </div>

      {/* 3) Middle-Left Card: Voice Calling */}
      <div
        ref={(el) => (cardRefs.current[2] = el)}
        onMouseEnter={() => handleCardEnter(2)}
        onMouseLeave={() => handleCardLeave(2)}
        onClick={() => handleCardClick(2)}
        className={`projected-card w-[168px] sm:w-[190px] p-2.5 text-left ${
          activeNode === 2 ? 'is-highlighted' : ''
        }`}
      >
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-bold text-[#1D1C1A]">
            Voice Calling
          </span>
          <span className="text-[10px] font-mono font-semibold text-[#8C621C]">
            00:24
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-[3px] h-6 flex-1">
            {[
              { h: 'h-3', c: 'bg-[#D4A449]', d: '0.0s' },
              { h: 'h-5', c: 'bg-[#C6923A]', d: '0.1s' },
              { h: 'h-6', c: 'bg-[#9E6F21]', d: '0.2s' },
              { h: 'h-4', c: 'bg-[#D4A449]', d: '0.3s' },
              { h: 'h-6', c: 'bg-[#C6923A]', d: '0.4s' },
              { h: 'h-3', c: 'bg-[#D4A449]', d: '0.5s' },
              { h: 'h-5', c: 'bg-[#9E6F21]', d: '0.25s' },
              { h: 'h-4', c: 'bg-[#C6923A]', d: '0.15s' },
            ].map((bar, i) => (
              <span
                key={i}
                className={`wave-bar w-1 ${bar.h} ${bar.c} rounded-full`}
                style={{ animationDelay: bar.d }}
              />
            ))}
          </div>
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#D4A449] to-[#9E6F21] text-white flex items-center justify-center shadow-sm shrink-0">
            <Phone className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>

      {/* 4) Bottom-Center Card: Marketing Automation */}
      <div
        ref={(el) => (cardRefs.current[3] = el)}
        onMouseEnter={() => handleCardEnter(3)}
        onMouseLeave={() => handleCardLeave(3)}
        onClick={() => handleCardClick(3)}
        className={`projected-card w-[215px] sm:w-[242px] p-2.5 text-left ${
          activeNode === 3 ? 'is-highlighted' : ''
        }`}
      >
        <div className="flex items-center gap-1.5 mb-2">
          <Sparkles className="w-3.5 h-3.5 text-[#9E6F21]" />
          <span className="text-[11px] font-bold text-[#1D1C1A]">
            Marketing Automation
          </span>
        </div>
        <div className="grid grid-cols-5 gap-1 text-center">
          {[
            { Icon: Mail, label: 'Email', color: 'text-[#9E6F21]' },
            { Icon: MessageSquare, label: 'SMS', color: 'text-[#9E6F21]' },
            { Icon: MessageCircle, label: 'WhatsApp', color: 'text-emerald-600' },
            { Icon: Globe, label: 'Social', color: 'text-[#9E6F21]' },
            { Icon: Megaphone, label: 'Ads', color: 'text-[#9E6F21]' },
          ].map(({ Icon, label, color }) => (
            <div
              key={label}
              className="bg-[#FAF5EA] rounded-lg py-1.5 px-0.5 flex flex-col items-center"
            >
              <Icon className={`w-3.5 h-3.5 ${color}`} />
              <div className="text-[8.5px] font-semibold text-[#524F49] mt-1">
                {label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5) Bottom-Right Card: Lead Pipeline */}
      <div
        ref={(el) => (cardRefs.current[4] = el)}
        onMouseEnter={() => handleCardEnter(4)}
        onMouseLeave={() => handleCardLeave(4)}
        onClick={() => handleCardClick(4)}
        className={`projected-card w-[215px] sm:w-[240px] p-2.5 text-left ${
          activeNode === 4 ? 'is-highlighted' : ''
        }`}
      >
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-bold text-[#1D1C1A]">
            Lead Pipeline
          </span>
          <span className="text-[9px] font-semibold text-[#8C621C]">
            +28% Conv.
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-[#F5EFE2] overflow-hidden flex mb-2">
          <div className="bg-[#E8C57B] h-full" style={{ width: '32%' }} />
          <div className="bg-[#D4A449] h-full" style={{ width: '24%' }} />
          <div className="bg-[#C6923A] h-full" style={{ width: '20%' }} />
          <div className="bg-[#9E6F21] h-full" style={{ width: '14%' }} />
          <div className="bg-emerald-600 h-full" style={{ width: '10%' }} />
        </div>
        <div className="grid grid-cols-5 gap-1 text-center">
          {[
            { stage: 'New', val: '320', color: 'text-[#1D1C1A]' },
            { stage: 'Contacted', val: '180', color: 'text-[#1D1C1A]' },
            { stage: 'Qualified', val: '98', color: 'text-[#1D1C1A]' },
            { stage: 'Proposal', val: '45', color: 'text-[#1D1C1A]' },
            { stage: 'Won', val: '21', color: 'text-emerald-700' },
          ].map((col) => (
            <div key={col.stage}>
              <div className="text-[7.5px] text-[#6E6A62] truncate">
                {col.stage}
              </div>
              <div className={`text-[10px] font-bold ${col.color}`}>
                {col.val}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * 3. Hero Section Component (Editorial Left Column + Interactive 3D Stage + Bottom Feature Strip)
 */
const HeroSection = ({ onOpenModal }) => {
  return (
    <section
      id="home"
      className="relative pt-[66px] sm:pt-[78px] lg:pt-[7px] pb-10 lg:pb-12 overflow-hidden bg-architectural-grid"
    >
      {/* Subtle Radial Golden Glows */}
      <div className="pointer-events-none absolute -top-24 right-1/4 w-[520px] h-[520px] rounded-full bg-[#D4A449]/12 blur-3xl" />
      <div className="pointer-events-none absolute top-40 -left-24 w-[380px] h-[380px] rounded-full bg-[#E8C57B]/16 blur-3xl" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Editorial Typography & CTAs */}
          <div className="lg:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-[#D4A449]/40 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#E8C57B] animate-pulse" />
              <span className="text-xs font-semibold tracking-wide uppercase text-[#FDE68A]">
                Enterprise AI & Workflow Automation
              </span>
            </div>

            <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[42px] xl:text-[48px] font-bold leading-[1.12] tracking-tight text-white">
              AI Solutions & Automation Services for{' '}
              <span className="gold-text-gradient block sm:inline">
                Smarter Business Growth
              </span>
            </h1>

            <p className="text-sm sm:text-[15.5px] leading-relaxed text-slate-300">
              Transform the way your business operates with intelligent AI
              solutions, automated workflows, and smart customer engagement
              systems. From AI-powered CRM and lead management to chatbots, AI
              calling, and marketing automation,{' '}
              <strong className="font-semibold text-white">VDigimarks</strong>{' '}
              helps businesses simplify operations, improve customer
              interactions, and build scalable growth systems.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 pt-1">
              <button
                onClick={() => onOpenModal('Full AI Solutions & Automation')}
                className="gold-gradient-btn text-white font-semibold px-4 xl:px-5 py-3 rounded-xl shadow-gold-glow flex items-center gap-2 text-sm whitespace-nowrap cursor-pointer"
              >
                <span>Get a Free Consultation</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <a
                href="#ai-solutions"
                className="bg-black/65 hover:bg-black/85 text-[#FDE68A] border border-[#D4A449]/50 hover:border-[#E8C57B] font-semibold px-4 xl:px-5 py-3 rounded-xl shadow-sm backdrop-blur-md transition-all flex items-center gap-2 text-sm whitespace-nowrap"
              >
                <span>Explore Our AI Solutions</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>
            </div>
          </div>

          {/* Right Column: Interactive Three.js 3D Stage */}
          <div className="lg:col-span-7 relative lg:pt-[71px]">
            <ThreeHeroStage />
          </div>
        </div>

        {/* Full-Width Live Status Strip (Eliminates uneven column gap) */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Badge 1: New Lead */}
          <div className="flex items-center gap-3 bg-[#0a0b12]/80 backdrop-blur-md border border-[#D4A449]/35 rounded-xl px-4 py-2.5 shadow-sm">
            <div className="w-8 h-8 rounded-full bg-[#D4A449]/20 text-[#E8C57B] flex items-center justify-center shrink-0">
              <User className="w-4 h-4" />
            </div>
            <div className="leading-tight">
              <div className="text-xs font-bold text-white">New Lead</div>
              <div className="text-[11px] text-slate-300">
                John Doe •{' '}
                <span className="text-emerald-400 font-medium">(Just now)</span>
              </div>
            </div>
          </div>

          {/* Badge 2: AI Assistant */}
          <div className="flex items-center gap-3 bg-[#0a0b12]/80 backdrop-blur-md border border-[#D4A449]/35 rounded-xl px-4 py-2.5 shadow-sm">
            <div className="w-8 h-8 rounded-full bg-[#D4A449]/20 text-[#E8C57B] flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="leading-tight">
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                AI Assistant
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <div className="text-[11px] text-slate-300">Always On</div>
            </div>
          </div>

          {/* Badge 3: Workflow Active */}
          <div className="flex items-center gap-3 bg-[#0a0b12]/80 backdrop-blur-md border border-[#D4A449]/35 rounded-xl px-4 py-2.5 shadow-sm">
            <div className="w-8 h-8 rounded-full bg-[#D4A449]/20 text-[#E8C57B] flex items-center justify-center shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <div className="leading-tight">
              <div className="text-xs font-bold text-white">
                Workflow Active
              </div>
              <div className="text-[11px] text-[#E8C57B] font-medium">
                Auto-Routing
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Feature Strip (3 Horizontal Pillars) */}
        <div
          id="ai-solutions"
          className="mt-4 bg-[#0a0b12]/80 backdrop-blur-md border border-[#D4A449]/35 rounded-2xl shadow-luxury p-5 sm:p-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-[#D4A449]/25">
            {/* Pillar 1 */}
            <div className="flex items-start gap-4 pt-2 md:pt-0">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#D4A449] to-[#9E6F21] text-white flex items-center justify-center shrink-0 shadow-sm">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-white text-base">
                  Smarter Workflows
                </h2>
                <p className="text-sm text-slate-300 mt-0.5">
                  Automate repetitive tasks and focus on growth.
                </p>
              </div>
            </div>

            {/* Pillar 2 */}
            <div className="flex items-start gap-4 pt-4 md:pt-0 md:pl-6">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#D4A449] to-[#9E6F21] text-white flex items-center justify-center shrink-0 shadow-sm">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-white text-base">
                  Faster Lead Response
                </h2>
                <p className="text-sm text-slate-300 mt-0.5">
                  Engage leads instantly and close more deals.
                </p>
              </div>
            </div>

            {/* Pillar 3 */}
            <div className="flex items-start gap-4 pt-4 md:pt-0 md:pl-6">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#D4A449] to-[#9E6F21] text-white flex items-center justify-center shrink-0 shadow-sm">
                <Share2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-white text-base">
                  Connected Customer Journeys
                </h2>
                <p className="text-sm text-slate-300 mt-0.5">
                  Deliver seamless experiences across every touchpoint.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/**
 * 4. Consultation Booking Modal Component
 */
const ConsultationModal = ({ selectedService, onClose }) => {
  const [service, setService] = useState(
    selectedService || 'Full AI Solutions & Automation'
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1D1C1A]/60 backdrop-blur-sm"
    >
      <div className="bg-[#FBF8F1] border border-[#D4A449]/45 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative">
        <button
          onClick={onClose}
          aria-label="Close Modal"
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white border border-[#EAE0CC] text-[#524F49] hover:text-[#1D1C1A] flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {!submitted ? (
          <div>
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#8C621C] bg-[#D4A449]/15 px-3 py-1 rounded-full mb-2">
              Free Strategy Session
            </span>
            <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1D1C1A]">
              Get a Free AI Consultation
            </h3>
            <p className="text-sm text-[#524F49] mt-1 mb-5">
              Tell us about your business workflows and our AI specialists will
              tailor a roadmap for you.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#2D2B27] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full rounded-xl bg-white border border-[#EAE0CC] focus:border-[#C6923A] focus:outline-none px-3.5 py-2.5 text-sm text-[#1D1C1A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#2D2B27] mb-1">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="john@company.com"
                    className="w-full rounded-xl bg-white border border-[#EAE0CC] focus:border-[#C6923A] focus:outline-none px-3.5 py-2.5 text-sm text-[#1D1C1A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#2D2B27] mb-1">
                    Company / Website
                  </label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="company.com"
                    className="w-full rounded-xl bg-white border border-[#EAE0CC] focus:border-[#C6923A] focus:outline-none px-3.5 py-2.5 text-sm text-[#1D1C1A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D2B27] mb-1">
                  Primary Area of Interest
                </label>
                <select
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full rounded-xl bg-white border border-[#EAE0CC] focus:border-[#C6923A] focus:outline-none px-3.5 py-2.5 text-sm text-[#1D1C1A]"
                >
                  <option value="Full AI Solutions & Automation">
                    Full AI Solutions & Automation
                  </option>
                  <option value="AI-Powered CRM & Lead Management">
                    AI-Powered CRM & Lead Management
                  </option>
                  <option value="AI Chatbot Development & Integration">
                    AI Chatbot Development & Integration
                  </option>
                  <option value="AI Voice Calling & Marketing Automation">
                    AI Voice Calling & Marketing Automation
                  </option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full gold-gradient-btn text-white font-semibold py-3.5 rounded-xl shadow-gold-glow text-sm mt-2 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Confirm Free Consultation</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        ) : (
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <Check className="w-7 h-7" />
            </div>
            <h3 className="font-editorial text-2xl font-bold text-[#1D1C1A]">
              Consultation Request Received!
            </h3>
            <p className="text-sm text-[#524F49] max-w-sm mx-auto">
              Thank you{name ? `, ${name}` : ''}! A VDigimarks AI Solutions
              Architect will reach out shortly regarding{' '}
              <strong className="text-[#1D1C1A]">{service}</strong>.
            </p>
            <button
              onClick={onClose}
              className="gold-gradient-btn text-white text-sm font-semibold px-6 py-2.5 rounded-xl cursor-pointer"
            >
              Return to Page
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Main App Component (Hero Page Only)
 */
export default function App() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(
    'Full AI Solutions & Automation'
  );

  const handleOpenModal = (serviceName) => {
    setSelectedService(serviceName || 'Full AI Solutions & Automation');
    setModalOpen(true);
  };

  return (
    <div className="ai-home-shell flex flex-col">
      <ThemeStyles />
      <main className="flex-1">
        <HeroSection onOpenModal={handleOpenModal} />
      </main>
      {modalOpen && (
        <ConsultationModal
          key={selectedService}
          selectedService={selectedService}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}