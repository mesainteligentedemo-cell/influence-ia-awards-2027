"use client";

import { useEffect, useRef, useState } from "react";

// Local frames extracted from Higgsfield Seedance 2.0 native 1080p
// 15s · 24fps · 361 frames · obsidian sphere → VICTOR IA
//   /frames/          horizontal 1280px (desktop) · v5 amorphous fragmenting
//   /frames-vertical/ vertical   720px  (mobile)  · v7 organic creature (octopus/jellyfish)
const FRAME_COUNT = 361;
const FRAME_URL = (n: number, vertical = false) => {
  const num = String(n).padStart(4, "0");
  return vertical
    ? `/frames-vertical/frame-${num}.webp`
    : `/frames/frame-${num}.webp`;
};

export default function HeroFrameScrub() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loadedPct, setLoadedPct] = useState(0);
  const lastFrameRef = useRef(-1);
  const imagesRef = useRef<Array<HTMLImageElement | null>>(
    new Array(FRAME_COUNT + 1).fill(null),
  );
  const isVerticalRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Use vertical frames on mobile, horizontal on desktop for better quality.
    isVerticalRef.current = window.innerWidth < 768;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() {
      if (!canvas) return;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    function drawFrame(idx: number) {
      const img = imagesRef.current[idx];
      if (!img || !img.complete || img.naturalWidth === 0) return;
      const W = window.innerWidth;
      const H = window.innerHeight;
      ctx!.fillStyle = "#000";
      ctx!.fillRect(0, 0, W, H);
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      // Always cover · vertical frames on mobile fill the screen, creature stays centered.
      // Top/bottom of the frame are pure black void → text safe zones never cross the subject.
      const scale = Math.max(W / iw, H / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (W - dw) / 2;
      const dy = (H - dh) / 2;
      ctx!.drawImage(img, dx, dy, dw, dh);
    }

    let loaded = 0;
    function preloadFrame(n: number, onLoad?: () => void) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        loaded++;
        setLoadedPct(Math.round((loaded / FRAME_COUNT) * 100));
        if (n === 1) drawFrame(1);
        onLoad?.();
      };
      img.onerror = () => {
        loaded++;
        setLoadedPct(Math.round((loaded / FRAME_COUNT) * 100));
        onLoad?.();
      };
      img.src = FRAME_URL(n, isVerticalRef.current);
      imagesRef.current[n] = img;
    }

    // Prioritize first frame, then load rest in batches
    preloadFrame(1, () => {
      let i = 2;
      function loadBatch() {
        if (i > FRAME_COUNT) return;
        const end = Math.min(i + 10, FRAME_COUNT);
        for (; i <= end; i++) preloadFrame(i);
        requestAnimationFrame(loadBatch);
      }
      loadBatch();
    });

    let rafPending = false;
    function tickScroll() {
      rafPending = false;
      const sy = window.scrollY;
      const vh = window.innerHeight;
      // Read real scroll-runway from the #hero section so the animation scrubs across the
      // full scrollable distance regardless of section height (tunable in page.tsx).
      const heroEl = document.querySelector("#hero") as HTMLElement | null;
      const heroH = heroEl?.offsetHeight ?? vh * 3.5;
      const runway = Math.max(1, heroH - vh);
      const heroProgress = Math.max(0, Math.min(1, sy / runway));
      const f = Math.max(
        1,
        Math.min(FRAME_COUNT, Math.round(heroProgress * (FRAME_COUNT - 1)) + 1),
      );
      if (f !== lastFrameRef.current) {
        drawFrame(f);
        lastFrameRef.current = f;
      }
      // Video stays full opacity through the entire hero scroll, no fade (nothing below).
      const stage = document.querySelector("[data-bg-stage]") as HTMLElement | null;
      if (stage) {
        stage.style.opacity = "1";
      }
    }

    function onScroll() {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(tickScroll);
      }
    }

    function onResize() {
      resize();
      drawFrame(lastFrameRef.current > 0 ? lastFrameRef.current : 1);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <>
      <div
        data-bg-stage
        className="fixed inset-0 z-0 bg-void overflow-hidden transition-opacity duration-200"
        aria-hidden
        style={{
          willChange: "transform, opacity",
        }}
      >
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      </div>
      {/* Spotlight that follows cursor */}
      <SpotlightLayer />
      {/* Loading indicator (top-right discrete) */}
      {loadedPct < 100 && (
        <div className="fixed z-50 font-mono text-[0.5rem] tracking-[0.32em] uppercase text-bone-dim/60 font-medium tabular-nums" style={{ top: "calc(env(safe-area-inset-top, 24px) + 8px)", right: "calc(env(safe-area-inset-right, 0px) + 24px)" }}>
          {String(loadedPct).padStart(3, "0")} / 100
        </div>
      )}
    </>
  );
}

function SpotlightLayer() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(hover: hover)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const el = ref.current;
    if (!el) return;
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let cx = tx;
    let cy = ty;

    const onMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    let raf: number;
    function loop() {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      el!.style.setProperty("--mx", `${cx}px`);
      el!.style.setProperty("--my", `${cy}px`);
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={ref}
      className="fixed inset-0 z-[1] pointer-events-none mix-blend-screen"
      style={{
        background:
          "radial-gradient(circle 600px at var(--mx, 50%) var(--my, 50%), color-mix(in srgb, var(--color-cyan) 14%, transparent) 0%, transparent 70%)",
        transition: "background 0.15s linear",
      }}
      aria-hidden
    />
  );
}
