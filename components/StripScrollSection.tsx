"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Pin-scroll horizontal cinema · TWO synced strip videos + 6 chapter text band
 *
 *   ┌─────────────────────────────────────────┐
 *   │ TOP STRIP (sphere paneando right)       │ ← 28vh · masked at bottom edge
 *   │░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░│
 *   │                                          │
 *   │     KICKER · 01 / 06                    │
 *   │     CHAPTER TITLE                       │ ← 44vh text band (pure void)
 *   │     subtitle                            │
 *   │     body copy                           │
 *   │                                          │
 *   │░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░│
 *   │ BOTTOM STRIP (mirror paneando right)    │ ← 28vh · masked at top edge
 *   └─────────────────────────────────────────┘
 *
 * Section pinned for 700vh of scroll · scroll progress 0→1 drives:
 *   - top strip frame index 1→361
 *   - bottom strip frame index 1→361 (synced)
 *   - chapter text crossfade (6 chapters across the timeline)
 */

const FRAME_COUNT = 361; // 24fps × 15.04s
const PIN_HEIGHT_VH = 700;

const FRAME_URL_TOP = (n: number) =>
  `/frames-strip-top/frame-${String(n).padStart(4, "0")}.webp`;
const FRAME_URL_BOTTOM = (n: number) =>
  `/frames-strip-bottom/frame-${String(n).padStart(4, "0")}.webp`;

interface Chapter {
  id: number;
  kicker: string;
  title: string;
  subtitle: string;
  body: string;
  accent?: "cyan" | "magenta";
}

const CHAPTERS: Chapter[] = [
  {
    id: 1,
    kicker: "01 / 06",
    title: "Studio of impossible systems.",
    subtitle: "Playa del Carmen · 2026",
    body: "Agencia UX/UI multi-sensorial. Sound, voz, biometría, visual, táctil — calibradas como un keynote de Apple.",
  },
  {
    id: 2,
    kicker: "02 / 06",
    title: "Capacidades.",
    subtitle: "AI · Automation · Immersive · Video · CRM",
    body: "AI Agents que cierran ventas. Workflows backend custom. WebGL scroll-driven. Videos cinematográficos con IA. Software custom y CRMs full-stack.",
  },
  {
    id: 3,
    kicker: "03 / 06",
    title: "Marcas.",
    subtitle: "Influence IA · Intelligence Architecture",
    body: "Influence IA — capacitación corporativa hands-on, live. Intelligence Architecture — arquitectura digital, Q3 2026.",
    accent: "magenta",
  },
  {
    id: 4,
    kicker: "04 / 06",
    title: "We don't pitch.",
    subtitle: "We build the systems they study.",
    body: "Construimos los sistemas que tu competencia, después, intenta copiar. La UX/UI es la moat. La obsesión por el detalle es la marca.",
  },
  {
    id: 5,
    kicker: "05 / 06",
    title: "10× ROI tracked.",
    subtitle: "Cohorte 2026 · 12 proyectos building",
    body: "Influence IA (live). Costa Negra (live). Pipeline 12 proyectos building Q2-Q4 2026.",
  },
  {
    id: 6,
    kicker: "06 / 06",
    title: "Hablemos.",
    subtitle: "hello@victor-ia.com.mx",
    body: "¿Tienes algo en mente que todavía no existe? Empecemos a construirlo.",
    accent: "cyan",
  },
];

export default function StripScrollSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const topCanvasRef = useRef<HTMLCanvasElement>(null);
  const bottomCanvasRef = useRef<HTMLCanvasElement>(null);
  const topImagesRef = useRef<Array<HTMLImageElement | null>>(
    new Array(FRAME_COUNT + 1).fill(null),
  );
  const bottomImagesRef = useRef<Array<HTMLImageElement | null>>(
    new Array(FRAME_COUNT + 1).fill(null),
  );
  const lastFrameRef = useRef(-1);
  const [progress, setProgress] = useState(0);
  const [loadedPct, setLoadedPct] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let topLoaded = 0;
    let bottomLoaded = 0;
    const totalToLoad = FRAME_COUNT * 2;
    const updatePct = () => {
      const pct = Math.round(((topLoaded + bottomLoaded) / totalToLoad) * 100);
      setLoadedPct(pct);
    };

    function preload(
      n: number,
      url: string,
      target: typeof topImagesRef,
      onLoad: () => void,
    ) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = onLoad;
      img.onerror = onLoad;
      img.src = url;
      target.current[n] = img;
    }

    // Priority load frame 1 of both strips, then batch the rest
    preload(1, FRAME_URL_TOP(1), topImagesRef, () => {
      topLoaded++;
      updatePct();
      drawAtProgress(0);
    });
    preload(1, FRAME_URL_BOTTOM(1), bottomImagesRef, () => {
      bottomLoaded++;
      updatePct();
      drawAtProgress(0);
    });

    let i = 2;
    function loadBatch() {
      if (i > FRAME_COUNT) return;
      const end = Math.min(i + 8, FRAME_COUNT);
      for (; i <= end; i++) {
        preload(i, FRAME_URL_TOP(i), topImagesRef, () => {
          topLoaded++;
          updatePct();
        });
        preload(i, FRAME_URL_BOTTOM(i), bottomImagesRef, () => {
          bottomLoaded++;
          updatePct();
        });
      }
      requestAnimationFrame(loadBatch);
    }
    requestAnimationFrame(loadBatch);

    function drawCanvas(
      canvas: HTMLCanvasElement | null,
      img: HTMLImageElement | null,
    ) {
      if (!canvas || !img || !img.complete || img.naturalWidth === 0) return;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return;
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, W, H);
      // Cover scale — fills strip, crops sides if source wider than container
      // Source 1920x1080 horizontal, strip ~100vw × 28vh (e.g., 1440×252 desktop, 390×236 mobile)
      // Using cover: sphere/reflection (vertically centered in source) renders centered in strip
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const scale = Math.max(W / iw, H / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (W - dw) / 2;
      const dy = (H - dh) / 2;
      ctx.drawImage(img, dx, dy, dw, dh);
    }

    function drawAtProgress(p: number) {
      const f = Math.max(
        1,
        Math.min(FRAME_COUNT, Math.round(p * (FRAME_COUNT - 1)) + 1),
      );
      if (f === lastFrameRef.current) return;
      lastFrameRef.current = f;
      drawCanvas(topCanvasRef.current, topImagesRef.current[f]);
      drawCanvas(bottomCanvasRef.current, bottomImagesRef.current[f]);
    }

    function resize() {
      [topCanvasRef.current, bottomCanvasRef.current].forEach((c) => {
        if (!c) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        c.width = c.clientWidth * dpr;
        c.height = c.clientHeight * dpr;
        const ctx = c.getContext("2d", { alpha: false });
        if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      });
      lastFrameRef.current = -1; // force redraw
      drawAtProgress(progress);
    }
    resize();

    let rafPending = false;
    function tick() {
      rafPending = false;
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const sectionHeight = section.offsetHeight;
      const vh = window.innerHeight;
      const scrolled = -rect.top;
      const totalScrollableInside = sectionHeight - vh;
      const p =
        totalScrollableInside <= 0
          ? 0
          : Math.max(0, Math.min(1, scrolled / totalScrollableInside));
      setProgress(p);
      drawAtProgress(p);
    }

    function onScroll() {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(tick);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize);
    tick();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Map progress to current chapter and local-within-chapter progress
  const segmentSize = 1 / CHAPTERS.length;
  const currentIdx = Math.min(
    CHAPTERS.length - 1,
    Math.floor(progress / segmentSize),
  );
  const segmentLocal =
    (progress - currentIdx * segmentSize) / segmentSize; // 0..1

  // Cubic easing — much more cinematic than linear
  function easeOutCubic(t: number) {
    return 1 - Math.pow(1 - t, 3);
  }
  function easeInCubic(t: number) {
    return t * t * t;
  }

  // In/hold/out within each chapter — fade-in 0-0.18, hold 0.18-0.82, fade-out 0.82-1
  function chapterOpacity(local: number) {
    if (local < 0.18) return easeOutCubic(local / 0.18);
    if (local < 0.82) return 1;
    return Math.max(0, 1 - easeInCubic((local - 0.82) / 0.18));
  }

  return (
    <section
      ref={sectionRef}
      className="relative bg-void"
      style={{ height: `${PIN_HEIGHT_VH}vh` }}
      data-strip-scroll
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        {/* TOP STRIP — sphere paneando right · masked at bottom edge to fade into void */}
        <div
          className="absolute inset-x-0 top-0 h-[28vh] overflow-hidden"
          style={{
            maskImage:
              "linear-gradient(to bottom, black 0%, black 65%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, black 0%, black 65%, transparent 100%)",
          }}
        >
          <canvas
            ref={topCanvasRef}
            className="block w-full h-full"
            aria-hidden
          />
        </div>

        {/* BOTTOM STRIP — mirror reflection paneando right · masked at top edge */}
        <div
          className="absolute inset-x-0 bottom-0 h-[28vh] overflow-hidden"
          style={{
            maskImage:
              "linear-gradient(to top, black 0%, black 65%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to top, black 0%, black 65%, transparent 100%)",
          }}
        >
          <canvas
            ref={bottomCanvasRef}
            className="block w-full h-full"
            aria-hidden
          />
        </div>

        {/* CENTER TEXT BAND — pure void, no video underneath, text floats clean */}
        <div className="absolute inset-x-0 top-[28vh] bottom-[28vh] flex items-center justify-center px-[5vw]">
          {CHAPTERS.map((chapter, idx) => {
            const isActive = idx === currentIdx;
            const opacity = isActive
              ? chapterOpacity(segmentLocal)
              : 0;
            const accentClass =
              chapter.accent === "magenta" ? "text-magenta" : "text-cyan";
            const accentBg =
              chapter.accent === "magenta" ? "bg-magenta" : "bg-cyan";
            return (
              <div
                key={chapter.id}
                className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-[clamp(1rem,5vw,3rem)]"
                style={{
                  opacity,
                  transform: `translateY(${(1 - opacity) * 16}px) scale(${0.985 + opacity * 0.015})`,
                  filter: `blur(${(1 - opacity) * 3}px)`,
                  willChange: "opacity, transform, filter",
                }}
                aria-hidden={!isActive}
              >
                {/* Watermark · gigante chapter number ghost · subtle 3D depth backdrop · subtle parallax */}
                <div
                  className="absolute inset-0 flex items-center justify-center pointer-events-none select-none"
                  style={{
                    transform: `translateY(${(1 - opacity) * -32}px)`,
                  }}
                  aria-hidden
                >
                  <span
                    className="font-mono leading-none tracking-tight font-medium tabular-nums text-bone"
                    style={{
                      fontSize: "clamp(160px, 28vw, 480px)",
                      opacity: opacity * 0.04,
                      letterSpacing: "-0.05em",
                    }}
                  >
                    {String(chapter.id).padStart(2, "0")}
                  </span>
                </div>

                {/* Kicker · mono small caps */}
                <div className="relative z-10 flex items-center gap-3 mb-5">
                  <span
                    className={`font-mono text-[clamp(0.55rem,1.1vw,0.7rem)] tracking-[0.36em] uppercase font-medium tabular-nums ${accentClass}`}
                  >
                    {chapter.kicker}
                  </span>
                  <span className={`h-px w-10 ${accentBg} opacity-40`} />
                </div>

                {/* Title · Fraunces italic display gigante · gradient fill bone→bone-dim for subtle 3D depth + kinetic letter-spacing on entry */}
                <h2
                  className="relative z-10 font-serif italic font-normal text-[clamp(40px,9vw,128px)] leading-[0.9] max-w-[16ch]"
                  style={{
                    fontVariationSettings: '"opsz" 144, "SOFT" 0',
                    letterSpacing: `${-0.035 - (1 - opacity) * 0.05}em`,
                    background:
                      "linear-gradient(180deg, #F5F0E5 0%, #C5BFB1 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                    color: "transparent",
                    textShadow:
                      "0 1px 0 rgba(0,0,0,0.5), 0 0 24px rgba(0,240,255,0.08)",
                  }}
                >
                  {chapter.title}
                </h2>

                {/* Subtitle · mono med */}
                <p className="relative z-10 mt-6 font-mono text-[clamp(0.65rem,1.4vw,0.85rem)] tracking-[0.32em] uppercase text-bone-dim font-medium">
                  {chapter.subtitle}
                </p>

                {/* Body · sans light */}
                <p className="relative z-10 mt-7 max-w-[52ch] font-sans font-light text-[clamp(14px,1.4vw,17px)] leading-[1.55] text-bone/70 tracking-[-0.005em]">
                  {chapter.body}
                </p>
              </div>
            );
          })}
        </div>

        {/* Progress rail · right side · vertical chapter ticks */}
        <div className="absolute right-[clamp(1rem,3vw,2.5rem)] top-1/2 -translate-y-1/2 flex flex-col gap-2 z-10">
          {CHAPTERS.map((c, idx) => {
            const active = idx === currentIdx;
            const passed = idx < currentIdx;
            return (
              <div
                key={c.id}
                className={`h-[clamp(20px,3vh,32px)] w-[2px] rounded-full transition-all duration-400 ${
                  active
                    ? "bg-cyan scale-y-110 shadow-[0_0_12px_rgba(0,240,255,0.7)]"
                    : passed
                      ? "bg-cyan/50"
                      : "bg-line"
                }`}
                aria-hidden
              />
            );
          })}
        </div>

        {/* Loader · top-left mono · only while strips loading */}
        {loadedPct < 100 && (
          <div className="absolute top-6 left-6 z-50 font-mono text-[0.5rem] tracking-[0.32em] uppercase text-bone-dim/60 font-medium tabular-nums">
            strips {String(loadedPct).padStart(3, "0")} / 100
          </div>
        )}
      </div>
    </section>
  );
}
