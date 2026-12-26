import * as THREE from 'three';
import { SCENE_COLORS } from './config';
import { createRoundDotTexture, disposeObject3D } from './utils/geometry';
import { createMorphParticles } from './builders/particles';
import { createDataWavesScene } from './builders/dataWaves';
import { createInfinityCoreScene } from './builders/infinityCore';
import { createRingsKnotScene } from './builders/ringsKnot';

const { PI, sin, pow, exp, floor, min, max } = Math;
const smoothstep = THREE.MathUtils.smoothstep;

/**
 * Create and orchestrate the full scroll-driven 3D story scene:
 *  - Stage 0: Funnel particles
 *  - Stage 1: Flapping butterfly particles
 *  - Stage 2: Data waves terrain, silk ribbons & background stems/bars
 *  - Stage 3: Braided infinity core & orbital halo network
 *  - Stage 4: Dual rings merging into a trefoil knot
 *  - Stage 5: Connected global network globe
 */
export function createScrollScene(canvas, particleCount, initialProgress = 0) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  const scene = new THREE.Scene();

  const colorDark = new THREE.Color(SCENE_COLORS.dark);
  const colorDusk = new THREE.Color(SCENE_COLORS.dusk);
  const colorViolet = new THREE.Color(SCENE_COLORS.violet);
  const colorNavy = new THREE.Color(SCENE_COLORS.navy);
  scene.background = colorDark.clone();

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 50);

  // Lights for the instanced faceted gems in the Infinity Core scene
  const keyLight = new THREE.DirectionalLight('#ffffff', 2.2);
  keyLight.position.set(2, 4, 5);
  const ambientLight = new THREE.AmbientLight('#7a6cff', 1.2);
  scene.add(keyLight, ambientLight);

  const roundTexture = createRoundDotTexture();

  // Primary morphing dot cloud + stage-specific hero scenes
  const particles = createMorphParticles(particleCount, initialProgress);
  const dataWaves = createDataWavesScene(particles.uniforms, roundTexture);
  const infinityCore = createInfinityCoreScene(particles.uniforms, roundTexture);
  const ringsKnot = createRingsKnotScene(particles.uniforms);

  scene.add(
    particles.points,
    dataWaves.group,
    infinityCore.group,
    ringsKnot.group
  );

  let baseX = 0;
  let baseY = 0;
  let scale = 1;
  let currentProgress = initialProgress;
  let lastTargetProgress = initialProgress;
  let smoothPointerX = 0;
  let smoothPointerY = 0;

  const followParticles = (target) => {
    target.position.copy(particles.points.position);
    target.rotation.copy(particles.points.rotation);
    target.scale.copy(particles.points.scale);
  };

  return {
    resize(width, height, pixelRatio) {
      if (!width || !height) return;
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      const isPortrait = camera.aspect < 1;
      particles.uniforms.px.value = (pixelRatio * height) / (isPortrait ? 950 : 800);
      scale = isPortrait ? 0.5 : min(0.95, 0.6 * camera.aspect);
      baseX = isPortrait ? 0 : 1.25 * camera.aspect;
      baseY = isPortrait ? 1.1 : 0;
      particles.points.scale.setScalar(scale);
    },

    render(targetProgress, dt, pointerX, pointerY, shouldAnimate, reducedMotion) {
      const lerpFactor = reducedMotion ? 1 : 1 - exp(-dt * 2.8);
      currentProgress += (targetProgress - currentProgress) * lerpFactor;
      const c = currentProgress;

      const rawVelocity = max(-2.5, min(2.5, ((targetProgress - lastTargetProgress) * 1.8) / dt));
      lastTargetProgress = targetProgress;

      particles.uniforms.progress.value = c;

      if (shouldAnimate) {
        particles.uniforms.time.value += dt;
        smoothPointerX += (pointerX - smoothPointerX) * 0.05;
        smoothPointerY += (pointerY - smoothPointerY) * 0.05;
      }

      if (!reducedMotion) {
        particles.uniforms.vel.value += (rawVelocity - particles.uniforms.vel.value) * (1 - exp(-dt * 6));
      }

      const t = particles.uniforms.time.value;
      const zoomPulse = reducedMotion ? 0 : pow(sin(PI * c), 2);

      camera.position.set(smoothPointerX * 0.5, -smoothPointerY * 0.3, 7 - zoomPulse * 1.2);
      particles.points.rotation.set(
        smoothPointerY * 0.35 + particles.uniforms.vel.value * 0.05,
        smoothPointerX * 0.6 + (reducedMotion ? 0 : sin(2 * PI * c) * 0.35),
        0
      );
      particles.points.position.set(
        baseX * (1 - zoomPulse * 0.75),
        baseY + sin(t * 0.8) * 0.06,
        0
      );

      // Update stage-specific 3D compositions
      dataWaves.update(c, followParticles);
      const infinityWeight = infinityCore.update(c, t, smoothPointerX, baseX, baseY, scale);
      ringsKnot.update(c, followParticles);

      // Smoothly blend background palette & throttle particle draw range when hero meshes take focus
      const waveWeight = smoothstep(c, 1.6, 1.95) * (1 - smoothstep(c, 2.1, 2.4));
      const ringWeight = smoothstep(c, 3.15, 3.35) * (1 - smoothstep(c, 4.12, 4.3));

      scene.background
        .copy(colorDark)
        .lerp(colorDusk, waveWeight)
        .lerp(colorViolet, infinityWeight)
        .lerp(colorNavy, ringWeight);

      const drawFraction = min(
        1 - waveWeight * 0.9,
        1 - infinityWeight * 0.85,
        1 - ringWeight * 0.95
      );
      particles.geometry.setDrawRange(0, floor(particleCount * drawFraction));

      renderer.render(scene, camera);
    },

    dispose() {
      disposeObject3D(scene);
      roundTexture.dispose();
      renderer.dispose();
    },
  };
}
