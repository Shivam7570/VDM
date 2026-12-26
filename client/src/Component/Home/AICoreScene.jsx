import { useEffect, useRef } from 'react';
import { createAICoreScene } from '../../three';

/**
 * Purple shards spiraling into a liquid metal AI core above a glowing chip.
 * Transparent background blends cleanly into the glass card.
 */
export default function AICoreScene() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'block w-full h-full';
    container.appendChild(canvas);

    let controller = null;
    try {
      controller = createAICoreScene({ container, canvas });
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
      aria-label="Purple shards melting into a liquid metal orb above a glowing chip"
      className="w-full h-full flex items-center justify-center cursor-grab active:cursor-grabbing touch-pan-y rounded-2xl overflow-hidden"
    />
  );
}
