import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import {
  PARTICLE_COUNTS,
  STAGE_COUNT,
  createScrollScene,
} from '../three';

const MAX_STAGE = STAGE_COUNT - 1;

function getNormalizedScrollProgress() {
  const maxScroll = Math.max(
    1,
    document.documentElement.scrollHeight - window.innerHeight
  );
  const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
  return ratio * MAX_STAGE;
}

/**
 * Full-viewport fixed WebGL 3D background driven by page scroll position.
 * Cycles smoothly through Funnel -> Butterfly -> Data Waves -> Infinity Core -> Knot -> Globe.
 */
export default function ScrollStoryScene() {
  const containerRef = useRef(null);
  const scrollTargetRef = useRef(0);
  const location = useLocation();

  // Keep target progress aligned immediately on route changes
  useEffect(() => {
    scrollTargetRef.current = getNormalizedScrollProgress();
  }, [location.pathname]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'block w-full h-full';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;
    const isPhone = window.innerWidth < 800;
    const particleCount = isPhone
      ? PARTICLE_COUNTS.mobile
      : PARTICLE_COUNTS.desktop;

    scrollTargetRef.current = getNormalizedScrollProgress();
    const controller = createScrollScene(
      canvas,
      particleCount,
      scrollTargetRef.current
    );

    const handleResize = () => {
      const mobile = window.innerWidth < 800;
      const ratio = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
      controller.resize(
        container.clientWidth || window.innerWidth,
        container.clientHeight || window.innerHeight,
        ratio
      );
    };

    const handleScroll = () => {
      scrollTargetRef.current = getNormalizedScrollProgress();
    };

    let pointerX = 0;
    let pointerY = 0;
    const handlePointerMove = (e) => {
      pointerX = e.clientX / window.innerWidth - 0.5;
      pointerY = e.clientY / window.innerHeight - 0.5;
    };

    const handleMotionChange = (e) => {
      reducedMotion = e.matches;
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    if (motionQuery.addEventListener) {
      motionQuery.addEventListener('change', handleMotionChange);
    } else {
      motionQuery.addListener(handleMotionChange);
    }

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now) => {
      rafId = requestAnimationFrame(loop);
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
      lastTime = now;

      controller.render(
        scrollTargetRef.current,
        dt,
        pointerX,
        pointerY,
        !reducedMotion,
        reducedMotion
      );
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointermove', handlePointerMove);

      if (motionQuery.removeEventListener) {
        motionQuery.removeEventListener('change', handleMotionChange);
      } else {
        motionQuery.removeListener(handleMotionChange);
      }

      controller.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 w-screen h-screen pointer-events-none"
    />
  );
}
