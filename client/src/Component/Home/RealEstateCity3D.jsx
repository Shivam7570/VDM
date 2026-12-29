import { useEffect, useRef } from 'react';
import { useNearViewport } from '../../hooks/useNearViewport';

/**
 * Interactive dusk skyline 3D scene for the Real Estate Marketing card.
 * Lazily loads Three.js and initializes WebGL only when scrolled near the viewport.
 */
export default function RealEstateCity3D() {
  const containerRef = useRef(null);
  const isNear = useNearViewport(containerRef);

  useEffect(() => {
    if (!isNear) return undefined;
    const container = containerRef.current;
    if (!container) return undefined;

    let cancelled = false;
    let controller = null;
    let canvas = null;

    import('../../three/realEstateCity/createCityScene')
      .then(({ createCityScene }) => {
        if (cancelled) return;
        canvas = document.createElement('canvas');
        canvas.className = 'block w-full h-full';
        container.appendChild(canvas);
        controller = createCityScene({ container, canvas });
      })
      .catch((error) => {
        console.warn('3D city scene could not start', error);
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
      aria-label="Night skyline with an ad screen, new leads reaching a tower and a booked site visit"
      className="relative w-full h-full flex items-center justify-center cursor-grab active:cursor-grabbing touch-pan-y rounded-2xl overflow-hidden bg-[#0e131d]"
    >
      {/* Subtle top and bottom edge blend into the dark card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(rgba(22,22,22,0.75), transparent 14%, transparent 82%, rgba(22,22,22,0.75))',
        }}
      />
    </div>
  );
}
