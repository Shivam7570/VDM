import { useEffect, useRef } from 'react';
import { createMarketplaceScene } from '../../three';

/**
 * Interactive 3D Marketplace Globe with orbiting shopping/commerce icon tiles.
 * Drag to rotate/tilt the globe or focus and press Left/Right arrow keys.
 */
export default function MarketplaceGlobe3D() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'block w-full h-full';
    container.appendChild(canvas);

    let controller = null;
    try {
      controller = createMarketplaceScene({ container, canvas });
    } catch {
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
      return;
    }

    return () => {
      controller?.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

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
