import { useEffect, useRef } from 'react';
import { useNearViewport } from '../../hooks/useNearViewport';

/**
 * Looping cinematic 3D Target & Dart scene for the Paid Ads & Performance card.
 * Lazily loads Three.js and initializes WebGL only when scrolled near the viewport.
 */
export default function PaidAdsTarget3D() {
  const containerRef = useRef(null);
  const isNear = useNearViewport(containerRef);

  useEffect(() => {
    if (!isNear) return undefined;
    const container = containerRef.current;
    if (!container) return undefined;

    let cancelled = false;
    let controller = null;
    let canvas = null;

    import('../../three/paidAdsTarget/createTargetScene')
      .then(({ createTargetScene }) => {
        if (cancelled) return;
        canvas = document.createElement('canvas');
        canvas.className = 'block w-full h-full';
        container.appendChild(canvas);
        controller = createTargetScene({ container, canvas });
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
      aria-label="3D target and dart animation with coins and spark burst"
      className="w-full h-full flex items-center justify-center cursor-grab active:cursor-grabbing touch-pan-y rounded-2xl overflow-hidden"
    />
  );
}
