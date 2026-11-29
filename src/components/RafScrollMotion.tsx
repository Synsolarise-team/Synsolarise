import { useEffect, useRef, type ReactNode } from 'react';
import { subscribeRafScroll } from '../utils/rafScroll';

function isReducedMotionPreferred(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Top hairline scroll progress indicator driven solely by GPU scaleX transform via rAF.
 * Zero React re-renders during scroll.
 */
export function RafScrollProgressBar() {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isReducedMotionPreferred()) return;

    let currentScale = 0;
    let targetScale = 0;
    let settleRafId = 0;

    const tick = () => {
      const el = barRef.current;
      if (!el) {
        settleRafId = 0;
        return;
      }

      const delta = targetScale - currentScale;
      if (Math.abs(delta) < 0.001) {
        currentScale = targetScale;
        el.style.transform = `scaleX(${currentScale.toFixed(4)})`;
        settleRafId = 0;
        return;
      }

      currentScale += delta * 0.22;
      el.style.transform = `scaleX(${currentScale.toFixed(4)})`;
      settleRafId = window.requestAnimationFrame(tick);
    };

    const unsubscribe = subscribeRafScroll(({ progress }) => {
      targetScale = progress;
      if (!settleRafId) {
        settleRafId = window.requestAnimationFrame(tick);
      }
    });

    return () => {
      unsubscribe();
      if (settleRafId) {
        window.cancelAnimationFrame(settleRafId);
      }
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 h-[2.5px] z-50 pointer-events-none bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-gradient-to-r from-emerald-500 via-sky-400 to-emerald-400 will-change-transform"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
}

interface RafScrollRevealProps {
  children: ReactNode;
  className?: string;
  /** Initial Y travel in pixels before settling into viewport (kept subtle to preserve zero-latency availability) */
  distance?: number;
  /** Optional index stagger offset in px scale */
  staggerIndex?: number;
}

/**
 * Scroll-linked entrance & micro-settle motion driven by requestAnimationFrame lerp + IntersectionObserver.
 * Keeps content legible immediately and settles to exact transform: none / opacity: 1 when idle.
 */
export function RafScrollReveal({
  children,
  className = '',
  distance = 22,
  staggerIndex = 0,
}: RafScrollRevealProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || isReducedMotionPreferred()) return;

    let currentY = 0;
    let targetY = 0;
    let currentOpacity = 1;
    let targetOpacity = 1;
    let settleRafId = 0;
    let isNearViewport = true;

    const computeTargets = (viewportHeight: number) => {
      const rect = el.getBoundingClientRect();
      // Reveal window spans bottom of viewport (1.02) up to 0.72 of viewport height
      const enterStart = viewportHeight * 1.02 + staggerIndex * 28;
      const settlePoint = viewportHeight * 0.74;

      if (rect.top <= settlePoint) {
        targetY = 0;
        targetOpacity = 1;
      } else if (rect.top >= enterStart) {
        targetY = distance;
        targetOpacity = 0.25;
      } else {
        const span = Math.max(1, enterStart - settlePoint);
        const ratio = Math.min(1, Math.max(0, (enterStart - rect.top) / span));
        // Ease-out curve
        const eased = 1 - Math.pow(1 - ratio, 3);
        targetY = distance * (1 - eased);
        targetOpacity = 0.25 + 0.75 * eased;
      }
    };

    const animate = () => {
      const dy = targetY - currentY;
      const dOp = targetOpacity - currentOpacity;

      if (Math.abs(dy) < 0.15 && Math.abs(dOp) < 0.005) {
        currentY = targetY;
        currentOpacity = targetOpacity;
        if (currentY === 0 && currentOpacity === 1) {
          el.style.transform = '';
          el.style.opacity = '';
          el.style.willChange = 'auto';
        } else {
          el.style.transform = `translate3d(0, ${currentY.toFixed(2)}px, 0)`;
          el.style.opacity = currentOpacity.toFixed(3);
        }
        settleRafId = 0;
        return;
      }

      currentY += dy * 0.2;
      currentOpacity += dOp * 0.2;
      el.style.willChange = 'transform, opacity';
      el.style.transform = `translate3d(0, ${currentY.toFixed(2)}px, 0)`;
      el.style.opacity = currentOpacity.toFixed(3);
      settleRafId = window.requestAnimationFrame(animate);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isNearViewport = entry.isIntersecting;
          if (isNearViewport) {
            computeTargets(window.innerHeight || 800);
            if (!settleRafId) {
              settleRafId = window.requestAnimationFrame(animate);
            }
          }
        }
      },
      { rootMargin: '160px 0px 160px 0px' }
    );
    observer.observe(el);

    const unsubscribe = subscribeRafScroll(({ viewportHeight }) => {
      if (!isNearViewport) return;
      computeTargets(viewportHeight);
      if (!settleRafId) {
        settleRafId = window.requestAnimationFrame(animate);
      }
    });

    // Initialize frame once
    computeTargets(window.innerHeight || 800);
    currentY = targetY;
    currentOpacity = targetOpacity;
    if (currentY > 0.15) {
      el.style.transform = `translate3d(0, ${currentY.toFixed(2)}px, 0)`;
      el.style.opacity = currentOpacity.toFixed(3);
    }

    return () => {
      observer.disconnect();
      unsubscribe();
      if (settleRafId) {
        window.cancelAnimationFrame(settleRafId);
      }
      el.style.transform = '';
      el.style.opacity = '';
      el.style.willChange = 'auto';
    };
  }, [distance, staggerIndex]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}

interface RafScrollParallaxProps {
  children: ReactNode;
  className?: string;
  /** Max vertical drift in pixels across viewport traversal */
  speed?: number;
}

/**
 * Lightweight GPU translate3d depth parallax driven by requestAnimationFrame without layout reflow.
 */
export function RafScrollParallax({
  children,
  className = '',
  speed = 24,
}: RafScrollParallaxProps) {
  const layerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = layerRef.current;
    if (!el || isReducedMotionPreferred()) return;

    let currentOffset = 0;
    let targetOffset = 0;
    let rafId = 0;
    let isVisible = true;

    const updateTarget = (viewportHeight: number) => {
      const rect = el.getBoundingClientRect();
      const centerDelta =
        (rect.top + rect.height / 2 - viewportHeight / 2) /
        Math.max(1, viewportHeight);
      const clamped = Math.max(-1, Math.min(1, centerDelta));
      targetOffset = clamped * speed;
    };

    const tick = () => {
      const diff = targetOffset - currentOffset;
      if (Math.abs(diff) < 0.1) {
        currentOffset = targetOffset;
        el.style.transform = `translate3d(0, ${currentOffset.toFixed(2)}px, 0)`;
        rafId = 0;
        return;
      }
      currentOffset += diff * 0.18;
      el.style.transform = `translate3d(0, ${currentOffset.toFixed(2)}px, 0)`;
      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
      },
      { rootMargin: '120px 0px 120px 0px' }
    );
    observer.observe(el);

    const unsubscribe = subscribeRafScroll(({ viewportHeight }) => {
      if (!isVisible) return;
      updateTarget(viewportHeight);
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    });

    return () => {
      observer.disconnect();
      unsubscribe();
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      el.style.transform = '';
    };
  }, [speed]);

  return (
    <div ref={layerRef} className={`${className} will-change-transform`}>
      {children}
    </div>
  );
}
