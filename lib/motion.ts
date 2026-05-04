"use client";

import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let lenis: Lenis | null = null;

export function initSmoothScroll() {
  if (typeof window === "undefined") return null;
  if (lenis) return lenis;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return null;

  gsap.registerPlugin(ScrollTrigger);

  lenis = new Lenis({
    lerp: 0.1, // Apple-tier feel
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.5,
    syncTouch: false,
    infinite: false,
    gestureOrientation: "vertical",
    orientation: "vertical",
  });

  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // Anchor links
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      lenis?.scrollTo(target as HTMLElement, {
        offset: -60,
        duration: 1.2,
        easing: (t: number) => 1 - Math.pow(1 - t, 4),
      });
    });
  });

  return lenis;
}

export function refreshScrollTriggers() {
  if (typeof window !== "undefined") {
    ScrollTrigger.refresh();
  }
}

export function getLenis() {
  return lenis;
}
