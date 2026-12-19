import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useLocation } from 'react-router-dom';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const MODE = {
  id: 'royal-violet',
  spherePrimary: '#a855f7',
  sphereSecondary: '#f1f5f9',
  plumageDark: '#3b0764',
  plumageMid: '#9333ea',
  plumageTip: '#c084fc',
  silver: '#f8fafc',
  eye: '#d946ef',
};

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export default function ThreeDragonBackground() {
  const mountRef = useRef(null);
  const scrollTargetRef = useRef(0);
  const isHomeRef = useRef(true);
  const location = useLocation();

  // Recalculate scroll progress when navigating between pages
  useEffect(() => {
    isHomeRef.current = location.pathname === '/';
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    scrollTargetRef.current = Math.max(
      0,
      Math.min(1, window.scrollY / maxScroll)
    );
  }, [location.pathname]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const isMobile = window.innerWidth < 768;
    const Q = isMobile ? 0.65 : 1;
    const rand = Math.random;
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    const TAU = Math.PI * 2;

    const width = mount.clientWidth || window.innerWidth;
    const height = mount.clientHeight || window.innerHeight;

    // 1. Renderer, Scene & Camera
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(pr);
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#010104');

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 200);
    let baseZ = 18;
    camera.position.set(0, 0, baseZ);

    const disposables = [];
    const track = (item) => {
      disposables.push(item);
      return item;
    };

    // 2. Pitch-Black Abyssal Backdrop
    const nebulaMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uScroll: { value: 0 },
          uAccent: { value: new THREE.Color(MODE.plumageDark) },
        },
        vertexShader:
          'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: /* glsl */ `
          varying vec2 vUv;
          uniform float uTime;
          uniform float uScroll;
          uniform vec3 uAccent;
          void main(){
            vec2 p = vUv - 0.5;
            p.x *= 1.6;
            float d = length(p);
            vec3 base = mix(vec3(0.008, 0.004, 0.018), vec3(0.0, 0.0, 0.002), smoothstep(0.0, 0.6, d));
            base += uAccent * 0.04 * (1.0 - smoothstep(0.0, 0.45, d)) * (0.3 + uScroll * 0.7);
            gl_FragColor = vec4(base, 1.0);
          }
        `,
        depthWrite: false,
      })
    );
    const nebula = new THREE.Mesh(
      track(new THREE.PlaneGeometry(220, 130)),
      nebulaMat
    );
    nebula.position.z = -45;
    scene.add(nebula);

    // 3. Build 3D Flying Hawk Particle Blueprint
    const P = [];
    const add = (p) => P.push(p);

    // A) Torso & Layered Breast Plumage
    for (let i = 0, n = Math.floor(3800 * Q); i < n; i++) {
      const t = rand();
      const angle = rand() * TAU;
      const profile =
        Math.sin(Math.pow(t, 0.65) * Math.PI) * 0.96 + 0.16 * (1 - t);
      const rx = 0.76 * profile;
      const ry = 0.94 * profile;

      const scaleWave = Math.sin(t * 48.0 + Math.cos(angle * 7.0) * 1.6);
      const ridge = 1.0 + 0.045 * scaleWave;
      const lx = Math.cos(angle) * rx * ridge;
      const ly = Math.sin(angle) * ry * ridge;
      const lz = 0.95 - t * 2.55;

      const pitch = -0.36;
      const yaw = 0.44;
      const py = ly * Math.cos(pitch) - lz * Math.sin(pitch);
      const pz1 = ly * Math.sin(pitch) + lz * Math.cos(pitch);
      const px = lx * Math.cos(yaw) + pz1 * Math.sin(yaw);
      const pz = -lx * Math.sin(yaw) + pz1 * Math.cos(yaw);

      const isScaleEdge = scaleWave > 0.62;
      let shade;
      if (t < 0.3) {
        shade = rand() > 0.18 ? 3 : 1;
      } else if (isScaleEdge && Math.sin(angle) > -0.25) {
        shade = 3;
      } else if (Math.sin(angle) < -0.15) {
        shade = rand() > 0.35 ? 2 : 0;
      } else {
        shade = rand() > 0.55 ? 1 : 0;
      }

      add({
        x: px + 0.35,
        y: py - 0.15,
        z: pz,
        part: 0,
        span: 0,
        chord: t,
        shade,
        size: 0.42 + rand() * 0.25,
        alpha: 0.92,
        seed: rand() * TAU,
      });
    }

    // B) Raptor Head, Fierce Brow Ridge, Neck Hackles, Hooked Beak & Glowing Eye
    for (let i = 0, n = Math.floor(1850 * Q); i < n; i++) {
      const t = rand();
      const a = rand() * TAU;
      const r = (0.31 + t * 0.44) * (0.9 + rand() * 0.14);
      const lx = Math.cos(a) * r * 0.88;
      const rawY = Math.sin(a) * r * 0.92;
      const ly =
        rawY > 0.18 ? 0.18 + (rawY - 0.18) * 0.45 : rawY + 0.06 * (1 - t);
      const lz = 1.58 - t * 0.92;

      const hackle =
        t > 0.58
          ? Math.abs(Math.sin(a * 13.0)) * 0.19 * ((t - 0.58) / 0.42)
          : 0;

      const yaw = 0.54;
      const px =
        (lx + Math.cos(a) * hackle) * Math.cos(yaw) + lz * Math.sin(yaw);
      const pz =
        -(lx + Math.cos(a) * hackle) * Math.sin(yaw) + lz * Math.cos(yaw);

      const shade =
        t < 0.38 && Math.sin(a) > 0.25
          ? 2
          : t > 0.55 && Math.sin(a * 13.0) > 0.3
          ? 3
          : rand() > 0.25
          ? 3
          : 0;

      add({
        x: px + 0.68,
        y: ly + 0.58,
        z: pz,
        part: 0,
        span: 0,
        chord: 0,
        shade,
        size: 0.4 + rand() * 0.22,
        alpha: 0.95,
        seed: rand() * TAU,
      });
    }

    // Sharp Hooked Raptor Beak
    for (let i = 0, n = Math.floor(420 * Q); i < n; i++) {
      const u = rand();
      const a = rand() * TAU;
      const isLowerMandible = u < 0.65 && Math.sin(a) < -0.25;
      const r = (1 - u) * (isLowerMandible ? 0.14 : 0.21);
      const hookDrop = isLowerMandible ? 0.08 : Math.pow(u, 2.4) * 0.36;
      const lx = Math.cos(a) * r * 0.68;
      const ly = Math.sin(a) * r * 0.78 - hookDrop;
      const lz = 1.62 + u * (isLowerMandible ? 0.46 : 0.74);

      const yaw = 0.54;
      const px = lx * Math.cos(yaw) + lz * Math.sin(yaw);
      const pz = -lx * Math.sin(yaw) + lz * Math.cos(yaw);

      add({
        x: px + 0.68,
        y: ly + 0.55,
        z: pz,
        part: 0,
        span: 0,
        chord: 0,
        shade: u < 0.22 ? 2 : 3,
        size: 0.36,
        alpha: 0.98,
        seed: rand() * TAU,
      });
    }

    // Fierce Glowing Raptor Eyes + Brow Shadow Ridge
    for (const side of [-1, 1]) {
      const yaw = 0.54;
      for (let j = 0; j < 36; j++) {
        const a = (j / 36) * TAU;
        const r = j === 0 ? 0 : 0.042;
        const lx = side * 0.27;
        const ly = 0.14 + Math.sin(a) * r * 0.85;
        const lz = 1.44 + Math.cos(a) * r * 1.15;

        const px = lx * Math.cos(yaw) + lz * Math.sin(yaw);
        const pz = -lx * Math.sin(yaw) + lz * Math.cos(yaw);

        add({
          x: px + 0.68,
          y: ly + 0.58,
          z: pz,
          part: 0,
          span: 0,
          chord: 0,
          shade: 4,
          size: j === 0 ? 0.95 : 0.48,
          alpha: 1.0,
          seed: 0,
        });
      }
      for (let b = 0; b < 32; b++) {
        const bt = b / 31;
        const lx = side * (0.25 + bt * 0.05);
        const ly = 0.21 - bt * 0.03;
        const lz = 1.54 - bt * 0.24;
        const px = lx * Math.cos(yaw) + lz * Math.sin(yaw);
        const pz = -lx * Math.sin(yaw) + lz * Math.cos(yaw);
        add({
          x: px + 0.68,
          y: ly + 0.58,
          z: pz,
          part: 0,
          span: 0,
          chord: 0,
          shade: 3,
          size: 0.42,
          alpha: 0.98,
          seed: 0,
        });
      }
    }

    // C) Sweeping Articulated Wings with Overlapping Covert Rows & 22 Flight Feathers
    for (const side of [-1, 1]) {
      const partId = side === -1 ? 1 : 2;
      const wingSpan = side === -1 ? 7.7 : 7.0;

      const covertDots = Math.floor(4600 * Q);
      for (let i = 0; i < covertDots; i++) {
        const spanT = Math.pow(rand(), 0.85);
        const chordT = rand();

        const x = side * (0.55 + spanT * wingSpan);
        const archY =
          Math.sin(spanT * Math.PI * 0.72) * 1.48 +
          Math.pow(spanT, 1.55) * (side === -1 ? 2.5 : 1.98);
        const chordWidth =
          (2.48 * (1 - spanT * 0.62) + 0.45) * (1 - chordT * 0.15);
        const y = archY - chordT * chordWidth * 0.55;
        const zSweep =
          0.35 +
          Math.sin(spanT * Math.PI * 0.65) * 0.75 -
          spanT * 1.45 -
          chordT * chordWidth * 0.75;

        const rowWave = Math.sin(
          chordT * 22.0 + Math.sin(spanT * 42.0) * 1.4
        );
        const edgeHighlight = rowWave > 0.58 || chordT < 0.14;

        let shade;
        if (spanT > 0.66) {
          shade = rand() > 0.22 ? 2 : 1;
        } else if (edgeHighlight) {
          shade = 3;
        } else {
          shade = rand() > 0.5 ? 1 : 0;
        }

        add({
          x: x + 0.25,
          y: y + 0.25,
          z: zSweep,
          part: partId,
          span: spanT,
          chord: chordT,
          shade,
          size: 0.4 + rand() * 0.22,
          alpha: 0.94,
          seed: rand() * TAU,
        });
      }

      const featherCount = 22;
      for (let fIdx = 0; fIdx < featherCount; fIdx++) {
        const fNorm = fIdx / (featherCount - 1);
        const spanBase = 0.14 + fNorm * 0.86;
        const featherLen =
          (1.65 + Math.sin(fNorm * Math.PI * 0.85) * 1.95) *
          (fNorm > 0.62 ? 1.18 : 0.92);
        const splayAngle = (fNorm - 0.32) * 0.72;

        const dotsPerFeather = Math.floor(155 * Q);
        for (let d = 0; d < dotsPerFeather; d++) {
          const u = d / (dotsPerFeather - 1);
          const isShaft = d % 5 === 0;
          const widthEnv = Math.sin(Math.pow(u, 0.62) * Math.PI) * 0.17;
          const vaneSide = isShaft
            ? 0
            : (d % 2 === 0 ? 1 : -1) * rand() * widthEnv;

          const baseX = side * (0.55 + spanBase * wingSpan);
          const baseArchY =
            Math.sin(spanBase * Math.PI * 0.72) * 1.48 +
            Math.pow(spanBase, 1.55) * (side === -1 ? 2.5 : 1.98);
          const baseZ =
            0.35 + Math.sin(spanBase * Math.PI * 0.65) * 0.75 - spanBase * 1.45;

          const fx =
            baseX +
            side * (Math.sin(splayAngle) * u * featherLen * 0.85 + vaneSide);
          const fy =
            baseArchY -
            u * featherLen * (0.52 - fNorm * 0.38) +
            Math.pow(u, 2) * (fNorm > 0.68 ? 0.48 : -0.1);
          const fz =
            baseZ -
            u * featherLen * (0.85 - fNorm * 0.28) +
            vaneSide * 0.5;

          const isOuterPrimary = fNorm > 0.56;
          const shade = isOuterPrimary
            ? isShaft || u > 0.22
              ? 2
              : 1
            : isShaft || u > 0.76
            ? 3
            : u > 0.38
            ? 1
            : 3;

          add({
            x: fx + 0.25,
            y: fy + 0.25,
            z: fz,
            part: partId,
            span: Math.min(1, spanBase + u * 0.15),
            chord: u,
            shade,
            size: isShaft ? 0.44 : 0.38 + (1 - u) * 0.14,
            alpha: 0.96,
            seed: rand() * TAU,
          });
        }
      }
    }

    // D) Fanned Tail Plumage
    const tailFeathers = 13;
    for (let tf = 0; tf < tailFeathers; tf++) {
      const fanNorm = (tf / (tailFeathers - 1)) * 2 - 1;
      const fanAngle = fanNorm * 0.55;
      const tDots = Math.floor(145 * Q);
      for (let d = 0; d < tDots; d++) {
        const u = d / (tDots - 1);
        const isShaft = d % 5 === 0;
        const w = Math.sin(Math.pow(u, 0.68) * Math.PI) * 0.19;
        const vane = isShaft ? 0 : (d % 2 === 0 ? 1 : -1) * rand() * w;

        const lx = Math.sin(fanAngle) * (0.25 + u * 2.6) + vane;
        const ly = -0.75 - u * 1.58 + Math.abs(fanNorm) * 0.2;
        const lz = -1.35 - Math.cos(fanAngle) * u * 2.6;

        const yaw = 0.35;
        const px = lx * Math.cos(yaw) + lz * Math.sin(yaw);
        const pz = -lx * Math.sin(yaw) + lz * Math.cos(yaw);

        const shade = u > 0.85 ? 3 : isShaft || u > 0.35 ? 2 : 1;
        add({
          x: px + 0.05,
          y: ly,
          z: pz,
          part: 0,
          span: 0,
          chord: u,
          shade,
          size: 0.4,
          alpha: 0.92,
          seed: rand() * TAU,
        });
      }
    }

    // E) Feathered Legs & Razor-Curved Talons
    for (const side of [-1, 1]) {
      const legOffsetX = side === -1 ? 0.12 : 0.72;
      const legOffsetY = side === -1 ? -0.95 : -1.08;
      const legOffsetZ = side === -1 ? 0.25 : 0.55;

      for (let i = 0, n = Math.floor(220 * Q); i < n; i++) {
        const u = rand();
        const a = rand() * TAU;
        const r = 0.26 * (1 - u * 0.55) * (0.85 + rand() * 0.25);
        add({
          x: legOffsetX + Math.cos(a) * r + u * 0.22,
          y: legOffsetY - u * 0.78,
          z: legOffsetZ + Math.sin(a) * r + u * 0.42,
          part: 0,
          span: 0,
          chord: 0,
          shade: u > 0.5 ? 3 : 1,
          size: 0.38,
          alpha: 0.94,
          seed: rand() * TAU,
        });
      }

      const toeAngles = [-0.5, -0.15, 0.22, 0.68];
      toeAngles.forEach((tAng, idx) => {
        const isRearTalon = idx === 3;
        for (let d = 0; d < 36; d++) {
          const u = d / 35;
          const dir = isRearTalon ? -1 : 1;
          const curl = Math.pow(u, 2.0) * 0.31;
          const tx = legOffsetX + 0.22 + Math.sin(tAng) * u * 0.44;
          const ty = legOffsetY - 0.78 - curl - u * 0.12;
          const tz = legOffsetZ + 0.42 + dir * Math.cos(tAng) * u * 0.5;

          add({
            x: tx,
            y: ty,
            z: tz,
            part: 0,
            span: 0,
            chord: 0,
            shade: 3,
            size: 0.38 * (1 - u * 0.45),
            alpha: 0.98,
            seed: rand() * TAU,
          });
        }
      });
    }

    // F) Ethereal Purple Stardust Wake Trailing Behind Wings & Tail
    for (let i = 0, n = Math.floor(1900 * Q); i < n; i++) {
      const side = rand() > 0.5 ? 1 : -1;
      const spanT = rand();
      const trail = rand();
      const x = side * (0.8 + spanT * 7.4) - trail * (1.2 + rand() * 2.2);
      const y =
        Math.sin(spanT * Math.PI * 0.72) * 1.4 +
        Math.pow(spanT, 1.5) * 2.1 -
        trail * (0.8 + rand() * 1.8) +
        (rand() - 0.5) * 1.4;
      const z = -spanT * 1.5 - trail * 2.8 + (rand() - 0.5) * 1.8;

      add({
        x,
        y,
        z,
        part: 3,
        span: spanT,
        chord: trail,
        shade: rand() > 0.25 ? 2 : 1,
        size: 0.3 + rand() * 0.26,
        alpha: 0.78 * (1 - trail * 0.65),
        seed: rand() * TAU,
      });
    }

    // Pack into Typed Arrays + Generate Initial 3D Dotted Sphere Coordinates
    const DN = P.length;
    const hBaseX = new Float32Array(DN);
    const hBaseY = new Float32Array(DN);
    const hBaseZ = new Float32Array(DN);
    const hPart = new Uint8Array(DN);
    const hSpan = new Float32Array(DN);
    const hChord = new Float32Array(DN);
    const hShade = new Uint8Array(DN);
    const hSeed = new Float32Array(DN);

    const sphereBaseX = new Float32Array(DN);
    const sphereBaseY = new Float32Array(DN);
    const sphereBaseZ = new Float32Array(DN);
    const assembleDelay = new Float32Array(DN);

    const dPos = new Float32Array(DN * 3);
    const dCol = new Float32Array(DN * 3);
    const dColSphere = new Float32Array(DN * 3);
    const dColHawk = new Float32Array(DN * 3);
    const dSize = new Float32Array(DN);
    const dAlpha = new Float32Array(DN);
    const dPhase = new Float32Array(DN);
    const dSphereKeep = new Float32Array(DN);

    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const SPHERE_RADIUS = 5.3;

    P.forEach((p, i) => {
      hBaseX[i] = p.x;
      hBaseY[i] = p.y;
      hBaseZ[i] = p.z;
      hPart[i] = p.part;
      hSpan[i] = p.span;
      hChord[i] = p.chord;
      hShade[i] = p.shade;
      hSeed[i] = p.seed;

      const yNorm = 1 - (i / Math.max(1, DN - 1)) * 2;
      const rSlice = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
      const theta = goldenAngle * i;
      const jitter = 0.95 + rand() * 0.08;

      sphereBaseX[i] = Math.cos(theta) * rSlice * SPHERE_RADIUS * jitter;
      sphereBaseY[i] = yNorm * SPHERE_RADIUS * jitter;
      sphereBaseZ[i] = Math.sin(theta) * rSlice * SPHERE_RADIUS * jitter;

      assembleDelay[i] = p.span * 0.28 + rand() * 0.14;

      dSize[i] = p.size;
      dAlpha[i] = p.alpha;
      dPhase[i] = rand() * TAU;
      dSphereKeep[i] = rand() < 0.05 ? 0.0 : 1.0;
    });
    P.length = 0;

    const cSphere1 = new THREE.Color(MODE.spherePrimary);
    const cSphere2 = new THREE.Color(MODE.sphereSecondary);
    const cDark = new THREE.Color(MODE.plumageDark);
    const cMid = new THREE.Color(MODE.plumageMid);
    const cTip = new THREE.Color(MODE.plumageTip);
    const cSilver = new THREE.Color(MODE.silver);
    const cEye = new THREE.Color(MODE.eye);

    for (let i = 0; i < DN; i++) {
      const sCol = i % 2 === 0 ? cSphere1 : cSphere2;
      dColSphere[i * 3] = sCol.r;
      dColSphere[i * 3 + 1] = sCol.g;
      dColSphere[i * 3 + 2] = sCol.b;

      const sh = hShade[i];
      const hC =
        sh === 4
          ? cEye
          : sh === 3
          ? cSilver
          : sh === 2
          ? cTip
          : sh === 1
          ? cMid
          : cDark;

      dColHawk[i * 3] = hC.r;
      dColHawk[i * 3 + 1] = hC.g;
      dColHawk[i * 3 + 2] = hC.b;

      dCol[i * 3] = sCol.r;
      dCol[i * 3 + 1] = sCol.g;
      dCol[i * 3 + 2] = sCol.b;
    }

    const hawkGeo = track(new THREE.BufferGeometry());
    const hawkPosAttr = new THREE.BufferAttribute(dPos, 3).setUsage(
      THREE.DynamicDrawUsage
    );
    const hawkColAttr = new THREE.BufferAttribute(dCol, 3).setUsage(
      THREE.DynamicDrawUsage
    );
    hawkGeo.setAttribute('position', hawkPosAttr);
    hawkGeo.setAttribute('aColor', hawkColAttr);
    hawkGeo.setAttribute('aSize', new THREE.BufferAttribute(dSize, 1));
    hawkGeo.setAttribute('aAlpha', new THREE.BufferAttribute(dAlpha, 1));
    hawkGeo.setAttribute('aPhase', new THREE.BufferAttribute(dPhase, 1));
    hawkGeo.setAttribute(
      'aSphereKeep',
      new THREE.BufferAttribute(dSphereKeep, 1)
    );

    const hawkMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPR: { value: pr },
          uScroll: { value: 0 },
          uDotScale: { value: isMobile ? 1.55 : 1.0 },
        },
        vertexShader: /* glsl */ `
          uniform float uTime;
          uniform float uPR;
          uniform float uScroll;
          uniform float uDotScale;
          attribute float aSize;
          attribute float aAlpha;
          attribute float aPhase;
          attribute float aSphereKeep;
          attribute vec3 aColor;
          varying vec3 vColor;
          varying float vAlpha;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * mv;
            float circleMask = mix(aSphereKeep, 1.0, smoothstep(0.05, 0.35, uScroll));
            float sphereSize = 0.13 * uDotScale;
            float hawkSize = aSize * 0.44 * uDotScale;
            float finalSize = mix(sphereSize, hawkSize, uScroll);
            float minPointSize = mix(0.95 * uPR, 1.5 * uPR, uScroll);
            gl_PointSize = circleMask > 0.01
              ? max(minPointSize, finalSize * uPR * (205.0 / max(-mv.z, 0.1)))
              : 0.0;
            vColor = aColor;
            float shimmer = 0.92 + 0.08 * sin(uTime * 2.2 + aPhase);
            vAlpha = aAlpha * shimmer * circleMask;
          }
        `,
        fragmentShader: /* glsl */ `
          varying vec3 vColor;
          varying float vAlpha;
          void main() {
            if (vAlpha < 0.01) discard;
            vec2 uv = gl_PointCoord - 0.5;
            float d = length(uv);
            if (d > 0.5) discard;
            float disc = 1.0 - smoothstep(0.36, 0.49, d);
            gl_FragColor = vec4(vColor, disc * vAlpha);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
      })
    );

    const hawkPoints = new THREE.Points(hawkGeo, hawkMat);
    hawkPoints.frustumCulled = false;
    scene.add(hawkPoints);

    // 3B. Violet & Silver-White Ornament Crown Cap, Loop Ring & Hanging Chain matching Sphere Dots
    const ornamentAmbient = new THREE.AmbientLight(0xf3e8ff, 1.25);
    scene.add(ornamentAmbient);
    const ornamentLight = new THREE.DirectionalLight(0xffffff, 2.8);
    ornamentLight.position.set(-4, 8, 10);
    scene.add(ornamentLight);

    const violetChainMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xa855f7,
        emissive: 0x581c87,
        emissiveIntensity: 0.55,
        metalness: 0.85,
        roughness: 0.2,
        transparent: true,
        opacity: 1,
      })
    );
    const silverChainMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf1f5f9,
        emissive: 0xc084fc,
        emissiveIntensity: 0.28,
        metalness: 0.88,
        roughness: 0.18,
        transparent: true,
        opacity: 1,
      })
    );

    const ornamentCapGroup = new THREE.Group();
    ornamentCapGroup.position.set(0, 5.42, -1.0);
    hawkPoints.add(ornamentCapGroup);

    const capBaseMesh = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.46, 0.56, 0.52, 24)),
      violetChainMat
    );
    ornamentCapGroup.add(capBaseMesh);

    const capRimMesh = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.52, 0.045, 10, 24)),
      silverChainMat
    );
    capRimMesh.rotation.x = Math.PI / 2;
    capRimMesh.position.y = -0.24;
    ornamentCapGroup.add(capRimMesh);

    const capLoopMesh = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.2, 0.045, 12, 24)),
      silverChainMat
    );
    capLoopMesh.position.y = 0.42;
    ornamentCapGroup.add(capLoopMesh);

    const chainLinkGeo = track(new THREE.TorusGeometry(0.08, 0.026, 8, 16));
    for (let i = 0; i < 54; i++) {
      const link = new THREE.Mesh(
        chainLinkGeo,
        i % 2 === 0 ? violetChainMat : silverChainMat
      );
      link.position.y = 0.65 + i * 0.18;
      link.rotation.y = (i % 2) * (Math.PI / 2);
      ornamentCapGroup.add(link);
    }

    // 4. Subtle Background Starfield
    const starCount = Math.floor(900 * Q);
    const starGeo = track(new THREE.BufferGeometry());
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (rand() - 0.5) * 140;
      starPos[i * 3 + 1] = (rand() - 0.5) * 90;
      starPos[i * 3 + 2] = -28 - rand() * 20;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = track(
      new THREE.PointsMaterial({
        color: 0xc084fc,
        size: 0.07,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      })
    );
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // 5. Post-Processing
    const composer = new EffectComposer(renderer);
    composer.setPixelRatio(pr);
    composer.setSize(width, height);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.06,
      0.08,
      0.9
    );
    composer.addPass(bloom);
    composer.addPass(new OutputPass());

    // 6. Scroll, Pointer & Resize Listeners
    const mouse = { x: 0, y: 0 };
    const orbit = { yaw: 0, pitch: 0 };
    let smoothScroll = 0;
    let isPortrait = width < height;

    const onScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollTargetRef.current = Math.max(
        0,
        Math.min(1, window.scrollY / maxScroll)
      );
    };

    const onMove = (e) => {
      const pt = e.touches ? e.touches[0] : e;
      if (!pt) return;
      mouse.x = (pt.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (pt.clientY / window.innerHeight) * 2 - 1;
    };

    const onResize = () => {
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      isPortrait = camera.aspect < 1;
      baseZ = isPortrait
        ? (18.5 / Math.max(camera.aspect, 0.45)) * 0.8
        : 18.5;
      hawkMat.uniforms.uDotScale.value = isPortrait
        ? 1.55
        : w <= 1440
        ? 1.15
        : 1.0;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
      bloom.setSize(w, h);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', onMove);
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('resize', onResize);
    onResize();
    onScroll();

    // 7. Animation Loop: Dotted Sphere -> Soaring Flapping Hawk in Center
    let time = 0;
    let last = performance.now();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += dt;

      smoothScroll += (scrollTargetRef.current - smoothScroll) * 0.08;

      const mobileSphereShift =
        isHomeRef.current && isPortrait
          ? 1 - smoothstep(0.0, 0.25, smoothScroll)
          : 0;
      const sphereScale = 1 - mobileSphereShift * 0.22;
      const sphereOffsetX = 0;
      const sphereOffsetY = -1.75 * mobileSphereShift;

      const wingCycle = time * 3.1;
      const soarBobY = -Math.sin(wingCycle - 0.55) * 0.34;
      const soarBankZ = Math.sin(time * 1.1) * 0.05;
      const hawkScale = 0.92 + smoothScroll * 0.78;

      const rotY = time * 0.22 + mouse.x * 0.35;
      const rotX = Math.sin(time * 0.15) * 0.15 + mouse.y * 0.22;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      for (let i = 0; i < DN; i++) {
        let hx = hBaseX[i];
        let hy = hBaseY[i];
        let hz = hBaseZ[i];
        const part = hPart[i];

        if (part === 1 || part === 2) {
          const span = hSpan[i];
          const phaseLag = span * 1.45 + hChord[i] * 0.35;
          const localFlap = Math.sin(wingCycle - phaseLag);
          const lift = Math.pow(span, 1.35) * localFlap * 1.55;
          const sweepPull = Math.abs(localFlap) * Math.pow(span, 1.4) * 0.35;

          hy += lift;
          hx += (part === 1 ? 1 : -1) * sweepPull;
          hz -= localFlap * span * 0.32;
        } else if (part === 3) {
          const drift = (time * 0.6 + hSeed[i]) % 1.0;
          hx -= drift * 1.35;
          hy -= drift * 0.75 + Math.sin(time * 2.5 + hSeed[i]) * 0.18;
          hz -= drift * 1.1;
        }

        const bx =
          (hx * Math.cos(soarBankZ) - hy * Math.sin(soarBankZ)) * hawkScale;
        const by =
          (hx * Math.sin(soarBankZ) + hy * Math.cos(soarBankZ) + soarBobY) *
          hawkScale;
        const bz = hz * hawkScale;

        const pulse = 1.0 + Math.sin(time * 1.6 + hSeed[i]) * 0.015;
        const sx0 = sphereBaseX[i] * pulse;
        const sy0 = sphereBaseY[i] * pulse;
        const sz0 = sphereBaseZ[i] * pulse;

        const sx1 = sx0 * cosY - sz0 * sinY;
        const sz1 = sx0 * sinY + sz0 * cosY;
        const sy2 = sy0 * cosX - sz1 * sinX;
        const sz2 = sy0 * sinX + sz1 * cosX;

        const fx = sx1 * sphereScale + sphereOffsetX;
        const fy = sy2 * sphereScale + 0.15 + sphereOffsetY;
        const fz = sz2 * sphereScale - 1.0;

        const start = assembleDelay[i] * 0.45;
        const end = Math.min(0.96, start + 0.52);
        const t = smoothstep(start, end, smoothScroll);

        const swirlAngle = (1 - t) * t * 3.2;
        const cosS = Math.cos(swirlAngle);
        const sinS = Math.sin(swirlAngle);

        const lx = fx + (bx - fx) * t;
        const ly = fy + (by - fy) * t;
        const lz = fz + (bz - fz) * t;

        const k = i * 3;
        dPos[k] = lx * cosS - lz * sinS;
        dPos[k + 1] = ly;
        dPos[k + 2] = lx * sinS + lz * cosS;

        dCol[k] = dColSphere[k] + (dColHawk[k] - dColSphere[k]) * t;
        dCol[k + 1] =
          dColSphere[k + 1] + (dColHawk[k + 1] - dColSphere[k + 1]) * t;
        dCol[k + 2] =
          dColSphere[k + 2] + (dColHawk[k + 2] - dColSphere[k + 2]) * t;
      }
      hawkPosAttr.needsUpdate = true;
      hawkColAttr.needsUpdate = true;

      hawkMat.uniforms.uTime.value = time;
      hawkMat.uniforms.uScroll.value = smoothScroll;
      nebulaMat.uniforms.uTime.value = time;
      nebulaMat.uniforms.uScroll.value = smoothScroll;
      stars.rotation.z = time * 0.003;

      const capVisibility = isHomeRef.current
        ? 1 - smoothstep(0.0, 0.16, smoothScroll)
        : 0;
      ornamentCapGroup.visible = capVisibility > 0.01;
      if (ornamentCapGroup.visible) {
        violetChainMat.opacity = capVisibility;
        silverChainMat.opacity = capVisibility;
        ornamentCapGroup.scale.setScalar(sphereScale);
        ornamentCapGroup.position.set(
          sphereOffsetX,
          0.15 + sphereOffsetY + 5.27 * sphereScale + smoothScroll * 3.5,
          -1.0
        );
      }

      const targetYaw = mouse.x * 0.72;
      const targetPitch = Math.max(-0.4, Math.min(0.4, mouse.y * 0.38));
      orbit.yaw += (targetYaw - orbit.yaw) * 0.075;
      orbit.pitch += (targetPitch - orbit.pitch) * 0.075;

      const dynamicDist = baseZ - smoothScroll * 4.4;
      const focusZ = -0.6;
      const cosP = Math.cos(orbit.pitch);
      camera.position.x = Math.sin(orbit.yaw) * cosP * dynamicDist;
      camera.position.y = Math.sin(orbit.pitch) * dynamicDist;
      camera.position.z = focusZ + Math.cos(orbit.yaw) * cosP * dynamicDist;
      camera.lookAt(0, 0, focusZ);

      hawkPoints.rotation.y += (mouse.x * 0.25 - hawkPoints.rotation.y) * 0.075;
      hawkPoints.rotation.x += (mouse.y * 0.14 - hawkPoints.rotation.x) * 0.075;

      composer.render();
    };
    animate();

    // 8. Cleanup
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => d.dispose && d.dispose());
      bloom.dispose();
      if (composer.dispose) composer.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <>
      {/* Fixed 3D WebGL Canvas (Only 3D Background) */}
      <div
        ref={mountRef}
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-[#010104]"
      />
      {/* Subtle Edge Vignette */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_30%,rgba(1,1,4,0.72)_100%)]"
      />
    </>
  );
}
