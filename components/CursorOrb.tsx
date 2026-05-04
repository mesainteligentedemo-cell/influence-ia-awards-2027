"use client";

import { useEffect, useRef } from "react";

/**
 * CursorOrb · premium cursor for Víctor-IA
 *
 * Visual:
 *  - Main: 14px obsidian sphere with cyan rim + magenta accent (matches brand)
 *  - Trail: 8 ghost spheres lerping behind with decreasing opacity (galaxy dust)
 *  - On hover over interactive: expands to 80px with chromatic aberration
 *  - On click: ripple emanates from center + scales briefly
 *
 * Layered rendering:
 *  - Each frame, the trail array shifts: [x0,y0] → [x1,y1] → ... → [x7,y7]
 *  - Render trail back-to-front so head is on top
 *
 * Performance: pure CSS transforms, no canvas redraws (GPU-accelerated)
 */
export default function CursorOrb() {
  const headRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const trailRefs = useRef<(HTMLDivElement | null)[]>([]);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(hover: hover)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    const trail: { x: number; y: number }[] = Array.from(
      { length: 8 },
      () => ({ x: mx, y: my }),
    );
    let active = false;
    let hoveringInteractive = false;
    let pressing = false;

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      active = true;
      headRef.current?.classList.add("is-active");
      trailRefs.current.forEach((el) => el?.classList.add("is-active"));
      if (labelRef.current) {
        labelRef.current.style.transform = `translate(${mx}px, ${my + 36}px) translate(-50%, -50%)`;
      }
    };

    const onLeave = () => {
      active = false;
      headRef.current?.classList.remove("is-active");
      trailRefs.current.forEach((el) => el?.classList.remove("is-active"));
      labelRef.current?.classList.remove("is-on");
    };

    const onDown = () => {
      pressing = true;
      headRef.current?.classList.add("is-pressed");
      // Trigger ripple
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%) scale(1)`;
        ringRef.current.style.opacity = "1";
        requestAnimationFrame(() => {
          if (ringRef.current) {
            ringRef.current.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%) scale(6)`;
            ringRef.current.style.opacity = "0";
          }
        });
      }
    };
    const onUp = () => {
      pressing = false;
      headRef.current?.classList.remove("is-pressed");
    };

    const hoverSelector = "a, button, [data-cursor-text], [role='button']";

    const onOver = (e: MouseEvent) => {
      const t = (e.target as HTMLElement).closest(hoverSelector);
      if (t) {
        hoveringInteractive = true;
        headRef.current?.classList.add("is-hover");
        const txt = t.getAttribute("data-cursor-text");
        if (txt && labelRef.current) {
          labelRef.current.textContent = txt;
          labelRef.current.classList.add("is-on");
        }
      }
    };
    const onOut = (e: MouseEvent) => {
      const t = (e.target as HTMLElement).closest(hoverSelector);
      if (t) {
        hoveringInteractive = false;
        headRef.current?.classList.remove("is-hover");
        labelRef.current?.classList.remove("is-on");
      }
    };

    document.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("mouseup", onUp);
    document.addEventListener("mouseover", onOver);
    document.addEventListener("mouseout", onOut);

    let raf: number;
    function loop() {
      // Update trail · each follows the previous with lerp
      // Strongest lerp at head, weaker at tail
      let prevX = mx;
      let prevY = my;
      const lerps = [0.55, 0.42, 0.32, 0.24, 0.18, 0.13, 0.09, 0.06];
      for (let i = 0; i < trail.length; i++) {
        trail[i].x += (prevX - trail[i].x) * lerps[i];
        trail[i].y += (prevY - trail[i].y) * lerps[i];
        const el = trailRefs.current[i];
        if (el) {
          el.style.transform = `translate(${trail[i].x}px, ${trail[i].y}px) translate(-50%, -50%)`;
        }
        prevX = trail[i].x;
        prevY = trail[i].y;
      }
      // Head follows mouse at high lerp (almost instant)
      if (headRef.current) {
        headRef.current.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("mouseup", onUp);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      {/* Trail dots · render before head so head sits on top */}
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          ref={(el) => {
            trailRefs.current[i] = el;
          }}
          className="cursor-trail-dot"
          style={
            {
              "--idx": i,
              opacity: 0.7 - i * 0.08,
              transform: "translate(-9999px, -9999px)",
            } as React.CSSProperties
          }
          aria-hidden
        />
      ))}

      {/* Main head · obsidian sphere mini */}
      <div
        ref={headRef}
        className="cursor-orb-head"
        style={{ transform: "translate(-9999px, -9999px)" }}
        aria-hidden
      />

      {/* Label below cursor on hover */}
      <div
        ref={labelRef}
        className="cursor-orb-label"
        style={{ transform: "translate(-9999px, -9999px)" }}
        aria-hidden
      />

      {/* Click ripple · expands and fades */}
      <div
        ref={ringRef}
        className="cursor-orb-ring"
        style={{
          transform: "translate(-9999px, -9999px) scale(1)",
          opacity: 0,
        }}
        aria-hidden
      />

      <style jsx>{`
        :global(.cursor-trail-dot) {
          position: fixed;
          top: 0;
          left: 0;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: radial-gradient(
            circle at 35% 30%,
            rgba(0, 240, 255, 0.6),
            rgba(0, 240, 255, 0.2) 60%,
            transparent 80%
          );
          pointer-events: none;
          z-index: 99996;
          mix-blend-mode: screen;
          opacity: 0;
          transition: opacity 0.4s ease;
          will-change: transform;
        }
        :global(.cursor-trail-dot.is-active) {
          opacity: var(--start-opacity, 0.5);
        }
        :global(.cursor-orb-head) {
          position: fixed;
          top: 0;
          left: 0;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: radial-gradient(
              circle at 30% 25%,
              rgba(245, 240, 229, 0.4),
              rgba(0, 240, 255, 0.85) 35%,
              rgba(8, 8, 12, 1) 80%
            ),
            radial-gradient(
              circle at 75% 80%,
              rgba(255, 46, 196, 0.6),
              transparent 50%
            );
          box-shadow:
            0 0 12px rgba(0, 240, 255, 0.6),
            0 0 24px rgba(0, 240, 255, 0.25),
            inset 0 0 4px rgba(0, 240, 255, 0.4);
          pointer-events: none;
          z-index: 99999;
          opacity: 0;
          transition:
            width 0.42s cubic-bezier(0.16, 1, 0.3, 1),
            height 0.42s cubic-bezier(0.16, 1, 0.3, 1),
            opacity 0.3s ease,
            box-shadow 0.4s ease;
          will-change: transform;
        }
        :global(.cursor-orb-head.is-active) {
          opacity: 1;
        }
        :global(.cursor-orb-head.is-hover) {
          width: 70px;
          height: 70px;
          background: radial-gradient(
              circle at 30% 25%,
              rgba(245, 240, 229, 0.55),
              rgba(0, 240, 255, 0.65) 30%,
              rgba(8, 8, 12, 0.85) 75%
            ),
            radial-gradient(
              circle at 75% 80%,
              rgba(255, 46, 196, 0.7),
              transparent 55%
            );
          box-shadow:
            0 0 32px rgba(0, 240, 255, 0.7),
            0 0 64px rgba(0, 240, 255, 0.35),
            0 0 96px rgba(255, 46, 196, 0.2),
            inset 0 0 14px rgba(0, 240, 255, 0.5);
          backdrop-filter: invert(0.1);
        }
        :global(.cursor-orb-head.is-pressed) {
          transform-origin: center;
          width: 10px !important;
          height: 10px !important;
        }
        :global(.cursor-orb-label) {
          position: fixed;
          top: 0;
          left: 0;
          font-family: var(--font-mono);
          font-size: 0.55rem;
          letter-spacing: 0.24em;
          text-transform: uppercase;
          color: rgba(245, 240, 229, 0.95);
          font-weight: 500;
          pointer-events: none;
          z-index: 99999;
          opacity: 0;
          transition: opacity 0.3s ease;
          text-shadow: 0 0 8px rgba(0, 240, 255, 0.3);
          will-change: transform;
        }
        :global(.cursor-orb-label.is-on) {
          opacity: 1;
        }
        :global(.cursor-orb-ring) {
          position: fixed;
          top: 0;
          left: 0;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          border: 1.5px solid rgba(0, 240, 255, 0.7);
          pointer-events: none;
          z-index: 99998;
          will-change: transform, opacity;
          transition:
            transform 0.7s cubic-bezier(0.16, 1, 0.3, 1),
            opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @media (hover: none) {
          :global(.cursor-orb-head),
          :global(.cursor-trail-dot),
          :global(.cursor-orb-label),
          :global(.cursor-orb-ring) {
            display: none;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          :global(.cursor-trail-dot) {
            display: none;
          }
        }
      `}</style>
    </>
  );
}
