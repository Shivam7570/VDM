import { useEffect, useRef } from 'react';
import { useNearViewport } from '../../hooks/useNearViewport';

/**
 * Interactive 3D Marketplace Globe with orbiting shopping/commerce icon tiles.
 * Lazily loads Three.js and initializes WebGL only when scrolled near the viewport.
 */
export default function MarketplaceGlobe3D() {
  const containerRef = useRef(null);
  const isNear = useNearViewport(containerRef);

  useEffect(() => {
    if (!isNear) return undefined;
    const container = containerRef.current;
    if (!container) return undefined;

    let cancelled = false;
    let controller = null;
    let canvas = null;

    import('../../three/marketplaceGlobe/createMarketplaceScene')
      .then(({ createMarketplaceScene }) => {
        if (cancelled) return;
        canvas = document.createElement('canvas');
        canvas.className = 'block w-full h-full';
        container.appendChild(canvas);
        controller = createMarketplaceScene({ container, canvas });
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
      tabIndex={0}
      aria-label="3D globe with shopping icons around it. Use the left and right arrow keys to rotate."
      className="w-full h-full flex items-center justify-center cursor-grab active:cursor-grabbing touch-pan-y focus-visible:outline-2 focus-visible:outline-white/70 focus-visible:outline-offset-2 rounded-2xl overflow-hidden"
    />
  );
}
