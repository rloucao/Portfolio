import { useEffect } from "react";

/**
 * Marks a stretch of the page `is-live` while it's on screen. The dots on the
 * route only move under that class, so nothing keeps drawing frames out of
 * sight.
 */
export const useAmbient = (ref) => {
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) =>
      node.classList.toggle("is-live", entry.isIntersecting),
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);
};
