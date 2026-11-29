import { useEffect, useState, type RefObject } from 'react';

/**
 * Non-blocking requestAnimationFrame scroll engine.
 * - Single shared passive scroll listener coalesced to 1 rAF read/write cycle per frame.
 * - Zero React re-renders during scroll; subscribers mutate GPU-composited styles directly.
 * - Automatically goes idle (0 CPU) when scroll & spring interpolation settle.
 */

export interface ScrollFrameMetrics {
  scrollY: number;
  viewportHeight: number;
  maxScrollY: number;
  progress: number;
}

type ScrollSubscriber = (metrics: ScrollFrameMetrics) => void;

const subscribers = new Set<ScrollSubscriber>();
let listenerAttached = false;
let rafScheduled = false;
let activeScrollCancel: (() => void) | null = null;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function readScrollMetrics(): ScrollFrameMetrics {
  if (typeof window === 'undefined') {
    return { scrollY: 0, viewportHeight: 800, maxScrollY: 1, progress: 0 };
  }
  const scrollY = window.scrollY || window.pageYOffset || 0;
  const viewportHeight = window.innerHeight || 800;
  const docHeight = Math.max(
    document.documentElement?.scrollHeight || 0,
    document.body?.scrollHeight || 0
  );
  const maxScrollY = Math.max(1, docHeight - viewportHeight);
  const progress = Math.min(1, Math.max(0, scrollY / maxScrollY));
  return { scrollY, viewportHeight, maxScrollY, progress };
}

function flushScrollFrame() {
  rafScheduled = false;
  const metrics = readScrollMetrics();
  subscribers.forEach((cb) => cb(metrics));
}

function scheduleScrollFlush() {
  if (rafScheduled || typeof window === 'undefined') return;
  rafScheduled = true;
  window.requestAnimationFrame(flushScrollFrame);
}

function ensureGlobalListeners() {
  if (listenerAttached || typeof window === 'undefined') return;
  listenerAttached = true;
  window.addEventListener('scroll', scheduleScrollFlush, { passive: true });
  window.addEventListener('resize', scheduleScrollFlush, { passive: true });
}

function cleanupGlobalListenersIfIdle() {
  if (!listenerAttached || subscribers.size > 0 || typeof window === 'undefined') return;
  listenerAttached = false;
  window.removeEventListener('scroll', scheduleScrollFlush);
  window.removeEventListener('resize', scheduleScrollFlush);
}

export function subscribeRafScroll(callback: ScrollSubscriber): () => void {
  subscribers.add(callback);
  ensureGlobalListeners();
  scheduleScrollFlush();

  return () => {
    subscribers.delete(callback);
    cleanupGlobalListenersIfIdle();
  };
}

/**
 * Lightweight IntersectionObserver hook to pause WebGL / SMIL / CSS animations
 * and timers whenever a section scrolls outside the viewport.
 */
export function useInViewport(
  ref: RefObject<Element | null>,
  rootMargin = '120px 0px 120px 0px'
): boolean {
  const [inView, setInView] = useState<boolean>(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInView(entry.isIntersecting);
        }
      },
      { rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin]);

  return inView;
}

/**
 * Smoothly scroll to an exact vertical pixel offset using requestAnimationFrame.
 */
export function rafScrollToY(rawTargetY: number, durationMs = 680): void {
  if (typeof window === 'undefined') return;

  if (activeScrollCancel) {
    activeScrollCancel();
    activeScrollCancel = null;
  }

  const startY = window.scrollY || window.pageYOffset || 0;
  const docHeight = Math.max(
    document.documentElement?.scrollHeight || 0,
    document.body?.scrollHeight || 0
  );
  const maxScrollY = Math.max(0, docHeight - window.innerHeight);
  const targetY = Math.min(maxScrollY, Math.max(0, rawTargetY));

  if (prefersReducedMotion() || Math.abs(targetY - startY) < 2) {
    window.scrollTo(0, targetY);
    return;
  }

  let rafId = 0;
  let cancelled = false;
  const startTime = performance.now();

  const cancelOnNavKey = (e: KeyboardEvent) => {
    if (
      e.key === 'ArrowUp' ||
      e.key === 'ArrowDown' ||
      e.key === 'PageUp' ||
      e.key === 'PageDown' ||
      e.key === 'Home' ||
      e.key === 'End' ||
      e.key === ' '
    ) {
      cancel();
    }
  };

  const cancel = () => {
    if (cancelled) return;
    cancelled = true;
    if (rafId) {
      window.cancelAnimationFrame(rafId);
    }
    window.removeEventListener('wheel', cancel);
    window.removeEventListener('touchstart', cancel);
    window.removeEventListener('keydown', cancelOnNavKey);
    if (activeScrollCancel === cancel) {
      activeScrollCancel = null;
    }
  };

  activeScrollCancel = cancel;
  window.addEventListener('wheel', cancel, { passive: true });
  window.addEventListener('touchstart', cancel, { passive: true });
  window.addEventListener('keydown', cancelOnNavKey);

  const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5);

  const step = (now: number) => {
    if (cancelled) return;
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / durationMs);
    const eased = easeOutQuint(progress);
    window.scrollTo(0, startY + (targetY - startY) * eased);

    if (progress < 1) {
      rafId = window.requestAnimationFrame(step);
    } else {
      cancel();
    }
  };

  rafId = window.requestAnimationFrame(step);
}

/**
 * Interruptible, GPU-friendly smooth scroll driven by requestAnimationFrame.
 */
export function rafScrollToElement(
  target: string | HTMLElement | null,
  options: { offsetY?: number; durationMs?: number; block?: 'start' | 'center' } = {}
): void {
  if (typeof window === 'undefined') return;
  const el =
    typeof target === 'string' ? document.getElementById(target) : target;
  if (!el) return;

  const { offsetY = 12, durationMs = 680, block = 'start' } = options;
  const rect = el.getBoundingClientRect();
  const startY = window.scrollY || window.pageYOffset || 0;

  let rawTargetY = rect.top + startY - offsetY;
  if (block === 'center') {
    rawTargetY =
      rect.top + startY - Math.max(0, (window.innerHeight - rect.height) / 2);
  }
  rafScrollToY(rawTargetY, durationMs);
}
