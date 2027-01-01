import { useEffect, useRef, useState, type RefObject } from 'react';

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return reduced;
}

/**
 * Returns a smoothly damped, GPU-friendly vertical parallax offset in pixels
 * using requestAnimationFrame lerp interpolation. Disabled for reduced motion.
 */
export function useSectionParallax(
  ref: RefObject<HTMLElement | null>,
  speed = 0.24,
  maxOffset = 96,
): number {
  const [offset, setOffset] = useState(0);
  const reduced = usePrefersReducedMotion();
  const currentRef = useRef(0);
  const targetRef = useRef(0);

  useEffect(() => {
    if (reduced) {
      currentRef.current = 0;
      targetRef.current = 0;
      setOffset(0);
      return;
    }

    let rafId = 0;
    let animating = false;
    const computeTarget = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vv = window.visualViewport;
      const vh = vv?.height || window.innerHeight || 800;
      const vw = vv?.width || window.innerWidth || 1440;
      const scaleFactor = Math.min(1.25, Math.max(0.28, Math.min(vw / 1440, vh / 820)));
      const centerDelta = rect.top + rect.height / 2 - vh / 2;
      const effectiveSpeed = speed * scaleFactor;
      const effectiveMax = maxOffset * scaleFactor;
      const raw = -centerDelta * effectiveSpeed;
      targetRef.current = Math.max(-effectiveMax, Math.min(effectiveMax, raw));
    };

    const tick = () => {
      const diff = targetRef.current - currentRef.current;
      if (Math.abs(diff) < 0.08) {
        currentRef.current = targetRef.current;
        setOffset(Math.round(currentRef.current * 10) / 10);
        animating = false;
        return;
      }
      currentRef.current += diff * 0.14;
      setOffset(Math.round(currentRef.current * 10) / 10);
      rafId = requestAnimationFrame(tick);
    };

    const kick = () => {
      computeTarget();
      if (!animating) {
        animating = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    let t1 = 0;
    let t2 = 0;
    const onOrientationChange = () => {
      kick();
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      t1 = window.setTimeout(kick, 180);
      t2 = window.setTimeout(kick, 420);
    };

    computeTarget();
    currentRef.current = targetRef.current;
    setOffset(Math.round(currentRef.current * 10) / 10);

    const vv = window.visualViewport;
    const orient = window.screen?.orientation;
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick, { passive: true });
    window.addEventListener('orientationchange', onOrientationChange, { passive: true });
    vv?.addEventListener('resize', onOrientationChange);
    orient?.addEventListener?.('change', onOrientationChange);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', kick);
      window.removeEventListener('orientationchange', onOrientationChange);
      vv?.removeEventListener('resize', onOrientationChange);
      orient?.removeEventListener?.('change', onOrientationChange);
    };
  }, [ref, speed, maxOffset, reduced]);

  return offset;
}

/**
 * Tracks overall page reading progress (0..1) and whether the user has scrolled past hero threshold.
 */
export function useScrollProgress(): { progress: number; scrolled: boolean } {
  const [state, setState] = useState({ progress: 0, scrolled: false });

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      const scrollY = window.scrollY || 0;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      setState({ progress, scrolled: scrollY > 48 });
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    let t1 = 0;
    const onOrientationChange = () => {
      onScroll();
      window.clearTimeout(t1);
      t1 = window.setTimeout(onScroll, 220);
    };

    update();
    const vv = window.visualViewport;
    const orient = window.screen?.orientation;
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    window.addEventListener('orientationchange', onOrientationChange, { passive: true });
    vv?.addEventListener('resize', onOrientationChange);
    orient?.addEventListener?.('change', onOrientationChange);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('orientationchange', onOrientationChange);
      vv?.removeEventListener('resize', onOrientationChange);
      orient?.removeEventListener?.('change', onOrientationChange);
    };
  }, []);

  return state;
}

/**
 * Lightweight IntersectionObserver visibility hook for subtle editorial reveals.
 */
export function useReveal(ref: RefObject<HTMLElement | null>, threshold = 0.06): boolean {
  const reduced = usePrefersReducedMotion();
  const [visible, setVisible] = useState(reduced);

  useEffect(() => {
    if (reduced || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(el);
          }
        });
      },
      { threshold, rootMargin: '0px 0px -16px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, threshold, reduced]);

  return visible;
}
