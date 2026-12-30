import { useEffect, useRef, useState, type RefObject } from "react";

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** True once hydrated: after one frame normally, immediately when the reader prefers reduced motion. */
export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    if (prefersReducedMotion()) {
      setMounted(true);
      return;
    }
    const t = setTimeout(() => setMounted(true), 30);
    return () => clearTimeout(t);
  }, []);
  return mounted;
}

/**
 * Runs step every ms while the element is on screen and its tab is in front, like a muted video:
 * an idle or scrolled-past widget starts no timers. Returns whether it is live, so CSS loops
 * inside can pause too (data-live). Under reduced motion nothing runs.
 */
export function useLoop(ref: RefObject<HTMLElement | null>, step: () => void, ms: number) {
  const latest = useRef(step);
  latest.current = step;
  const [live, setLive] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element || prefersReducedMotion()) return;
    let onScreen = false;
    let timer: ReturnType<typeof setInterval> | undefined;
    const sync = () => {
      const run = onScreen && !document.hidden;
      setLive(run);
      if (run && !timer) timer = setInterval(() => latest.current(), ms);
      if (!run && timer) {
        clearInterval(timer);
        timer = undefined;
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      clearInterval(timer);
    };
  }, [ref, ms]);
  return live;
}
