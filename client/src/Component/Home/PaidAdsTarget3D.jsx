import { useEffect, useRef } from 'react';
import { createTargetScene } from '../../three';

/**
 * Looping cinematic 3D Target & Dart scene for the Paid Ads & Performance card.
 * Drag horizontally to orbit slightly around the bullseye impact.
 */
export default function PaidAdsTarget3D() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'block w-full h-full';
    container.appendChild(canvas);

    let controller = null;
    try {
      controller = createTargetScene({ container, canvas });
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
      aria-label="3D target and dart animation with coins and spark burst"
      className="w-full h-full flex items-center justify-center cursor-grab active:cursor-grabbing touch-pan-y rounded-2xl overflow-hidden"
    />
  );
}
