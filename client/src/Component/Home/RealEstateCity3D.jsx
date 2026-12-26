import { useEffect, useRef } from 'react';
import { createCityScene } from '../../three';

/**
 * Interactive dusk skyline 3D scene for the Real Estate Marketing card.
 * Assembles itself on scroll, cycles LED ad slides, streams leads to the hero tower,
 * and shows floating tags ("New lead", "AI replied", "Visit booked").
 */
export default function RealEstateCity3D() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'block w-full h-full';
    container.appendChild(canvas);

    let controller = null;
    try {
      controller = createCityScene({ container, canvas });
    } catch (error) {
      console.warn('3D city scene could not start', error);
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
