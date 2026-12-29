import { useEffect, useState } from 'react';

/**
 * Latches to true once the target element enters (or comes within rootMargin of) the viewport.
 * Keeps heavy 3D WebGL scenes out of the initial page load until the user scrolls near them.
 */
export function useNearViewport(ref, rootMargin = '300px 0px') {
  const [isNear, setIsNear] = useState(
    () => typeof window === 'undefined' || !('IntersectionObserver' in window)
  );

  useEffect(() => {
    if (isNear) return undefined;
    const node = ref.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsNear(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, rootMargin, isNear]);

  return isNear;
}
