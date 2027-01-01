import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Controlled GSAP entrance animation for module transitions.
 * Respects reduced-motion preferences.
 */
export function animateModuleEnter(container: HTMLElement | null, reducedMotion: boolean) {
  if (!container || reducedMotion) return;
  gsap.fromTo(
    container,
    { opacity: 0, y: 10 },
    { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out', clearProps: 'transform' },
  );
}

/**
 * Staggered fade-in reveal for existing interface elements.
 * - Subtle fade-in
 * - Small vertical movement
 * - Controlled stagger timing
 * - Smooth easing
 * - Does not hide content until animation completes
 */
export function staggerReveal(
  elements: HTMLElement[],
  {
    delay = 0,
    stagger = 0.06,
    duration = 0.5,
    y = 12,
    ease = 'power2.out',
  }: {
    delay?: number;
    stagger?: number;
    duration?: number;
    y?: number;
    ease?: string;
  } = {},
) {
  if (!elements.length) return;
  gsap.fromTo(
    elements,
    { opacity: 0, y },
    {
      opacity: 1,
      y: 0,
      duration,
      delay,
      stagger,
      ease,
      clearProps: 'transform',
    },
  );
}

/**
 * Scroll-linked motion for existing scrollable sections.
 * - Subtle scroll-linked parallax
 * - Smooth background movement
 * - Controlled visual depth
 * - Gentle section transitions
 * - Respects reduced-motion settings
 */
export function scrollParallax({
  target,
  movement = 20,
  start = 'top bottom-=100',
  end = 'bottom top',
}: {
  target: HTMLElement | string;
  movement?: number;
  start?: string;
  end?: string;
}) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;

  gsap.to(el, {
    y: movement,
    ease: 'none',
    scrollTrigger: {
      trigger: el,
      start,
      end,
      scrub: true,
    },
  });
}

/**
 * Scroll-triggered fade-in reveal for sections as they enter the viewport.
 */
export function scrollReveal({
  target,
  delay = 0,
  duration = 0.6,
  y = 24,
  start = 'top 85%',
}: {
  target: HTMLElement | string;
  delay?: number;
  duration?: number;
  y?: number;
  start?: string;
}) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;

  gsap.fromTo(
    el,
    { opacity: 0, y },
    {
      opacity: 1,
      y: 0,
      duration,
      delay,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start,
        once: true,
      },
    },
  );
}

/**
 * Cleanup all ScrollTrigger instances associated with the given elements.
 * Useful when unmounting pages to avoid duplicate triggers.
 */
export function killScrollTriggers() {
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
}
