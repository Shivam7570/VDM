import { useEffect, useRef } from 'react';
import { useNearViewport } from '../../hooks/useNearViewport';

/**
 * Purple shards spiraling into a liquid metal AI core above a glowing chip.
 * Lazily loads Three.js and initializes WebGL only when scrolled near the viewport.
 */
export default function AICoreScene() {
  const containerRef = useRef(null);
  const isNear = useNearViewport(containerRef);

  useEffect(() => {
    if (!isNear) return undefined;
    const container = containerRef.current;
    if (!container) return undefined;

    let cancelled = false;
    let controller = null;
    let canvas = null;

    import('../../three/aiCore/createAICoreScene')
      .then(({ createAICoreScene }) => {
        if (cancelled) return;
        canvas = document.createElement('canvas');
        canvas.className = 'block w-full h-full';
        container.appendChild(canvas);
        controller = createAICoreScene({ container, canvas });
      })
      .catch(() => {
        if (canvas && canvas.parentNode === container) {
          container.removeChild(canvas);
        }
      });

    return () => {
      cancelled = true;
      controller?.dispose();
      if (canvas && canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [isNear]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="Purple shards melting into a liquid metal orb above a glowing chip"
      className="w-full h-full flex items-center justify-center cursor-grab active:cursor-grabbing touch-pan-y rounded-2xl overflow-hidden"
    />
  );
}
