import { useCallback, useEffect, useRef } from "react";

/** True when nothing should move: the system asks for it, or the visitor paused. */
export const isStill = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
  document.documentElement.dataset.motion === "off";

/**
 * Plays a scene once, the first time it's properly on screen.
 *
 * `script(step)` is async and calls `await step(ms)` between moves; `step`
 * answers false once the scene should stop, because the visitor took over or
 * left. Returns `run`, to play something of the visitor's own through the same
 * machinery: starting a new run ends the one before it.
 */
export const useScene = (ref, script, { onReady } = {}) => {
  const current = useRef(0);
  const started = useRef(false);
  const latest = useRef({ script, onReady });
  latest.current = { script, onReady };

  const run = useCallback((play) => {
    started.current = true;
    const id = ++current.current;
    const alive = () => current.current === id;
    const step = (ms) =>
      new Promise((resolve) => setTimeout(() => resolve(alive()), isStill() ? 0 : ms));
    return play(step);
  }, []);

  useEffect(() => {
    const node = ref.current;
    if (!node || isStill()) return;

    // The page is delivered showing how each scene ends. Rewind it now, while
    // it's still off screen.
    const box = node.getBoundingClientRect();
    const onScreen = box.top < window.innerHeight && box.bottom > 0;
    if (!onScreen) latest.current.onReady?.();

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (!started.current) run((step) => latest.current.script(step));
      },
      { threshold: 0, rootMargin: "-35% 0px -35% 0px" },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      current.current += 1;
    };
  }, [ref, run]);

  return run;
};

const centre = (node, origin) => {
  const box = node.getBoundingClientRect();
  return [box.left + box.width / 2 - origin.left, box.top + box.height / 2 - origin.top];
};

/**
 * Carries `token` from one element to another along an arc. Only `transform`
 * and `opacity` change, so the browser can do it without repainting.
 */
export const fly = (token, from, to, { lift = 60, ms = 900 } = {}) => {
  if (!token || !from || !to || isStill()) return Promise.resolve();
  const origin = token.offsetParent.getBoundingClientRect();
  const [x0, y0] = centre(from, origin);
  const [x1, y1] = centre(to, origin);

  const frames = Array.from({ length: 25 }, (_, i) => {
    const t = i / 24;
    const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    const x = x0 + (x1 - x0) * e;
    const y = y0 + (y1 - y0) * e - lift * 4 * e * (1 - e);
    return {
      transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`,
      opacity: t < 0.06 || t > 0.96 ? 0 : 1,
    };
  });
  return token.animate(frames, { duration: ms, easing: "linear" }).finished.catch(() => {});
};
