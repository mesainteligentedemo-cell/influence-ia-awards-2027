"use client";

import { useEffect, useState } from "react";

/**
 * Scroll cue · subtle animated arrow + "DESLIZA" microcopy.
 *
 * Behavior:
 *   - Appears on page entry (post-loader)
 *   - Pulses (parpadeo) infinitely · opacity 0.25 → 1 with 1.8s loop
 *   - Subtle vertical bob (translateY 0 → 3px) creates "downward energy"
 *   - Staggered phase across word + chevron rows so the wave travels downward
 *   - Hides when scroll passes 40px · re-appears when user scrolls back to top
 *   - Ignores prefers-reduced-motion · still shows the cue, just without animation
 *
 * Position: fixed bottom-center, above the safe-area-inset · pointer-events-none
 *
 * Brand: cyan glow with subtle text-shadow · matches the rest of the system.
 */
export default function ScrollCue() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const SHOW_AT = 24; // px · re-appear when within this distance of the top
    const HIDE_AT = 60; // px · hysteresis prevents flicker at the threshold
    const onScroll = () => {
      const y = window.scrollY;
      if (y > HIDE_AT) setHidden(true);
      else if (y < SHOW_AT) setHidden(false);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className="fixed left-1/2 z-[35] pointer-events-none flex flex-col items-center gap-2"
      style={{
        bottom: "calc(env(safe-area-inset-bottom, 0px) + clamp(2rem, 6vh, 4rem))",
        transform: "translateX(-50%)",
        opacity: hidden ? 0 : 1,
        transition: "opacity 500ms cubic-bezier(0.16,1,0.3,1)",
      }}
      aria-hidden
    >
      {/* "DESLIZA" microcopy · mono caps tracked-out · pulses */}
      <span
        className="font-mono uppercase font-medium text-cyan tabular-nums"
        style={{
          fontSize: "clamp(0.45rem, 0.95vw, 0.55rem)",
          letterSpacing: "0.44em",
          paddingLeft: "0.44em", // optical compensation for the trailing tracking
          textShadow: "0 0 12px rgba(0,240,255,0.4)",
          animation: "scroll-cue-blink 1.8s ease-in-out infinite",
        }}
      >
        Desliza
      </span>

      {/* Double-chevron · staggered animation creates a downward wave */}
      <svg
        viewBox="0 0 24 32"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-cyan"
        style={{
          width: "clamp(16px, 1.8vw, 20px)",
          height: "clamp(22px, 2.4vw, 28px)",
          filter: "drop-shadow(0 0 6px rgba(0,240,255,0.5))",
        }}
        aria-hidden
      >
        <path
          d="M5 6l7 7 7-7"
          style={{
            animation: "scroll-cue-blink 1.8s ease-in-out infinite 0.18s",
          }}
        />
        <path
          d="M5 18l7 7 7-7"
          opacity="0.55"
          style={{
            animation: "scroll-cue-blink 1.8s ease-in-out infinite 0.36s",
          }}
        />
      </svg>

      <style jsx>{`
        @keyframes scroll-cue-blink {
          0%,
          100% {
            opacity: 0.25;
            transform: translateY(0);
          }
          50% {
            opacity: 1;
            transform: translateY(3px);
          }
        }
      `}</style>
    </div>
  );
}
