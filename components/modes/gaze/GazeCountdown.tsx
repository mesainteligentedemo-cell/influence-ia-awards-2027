"use client";

import { useEffect, useState } from "react";

interface Props {
  onDone: () => void;
}

/**
 * GazeCountdown · cinematic 3·2·1 antes de la calibración.
 *
 * Beats:
 *   t=0     → "PREPÁRATE" subtitle in + tracking-out
 *   t=900   → big numeral "3" zooms in, scales back, fades
 *   t=1900  → "2"
 *   t=2900  → "1"
 *   t=3700  → onDone()
 *
 * Each numeral uses Fraunces italic at extreme display optical size with
 * cyan glow + radial vignette. The vignette breathes (subtle scale) so the
 * void feels alive while waiting.
 */
export default function GazeCountdown({ onDone }: Props) {
  const [step, setStep] = useState<"prep" | "3" | "2" | "1" | "out">("prep");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t0 = window.setTimeout(() => setMounted(true), 30);
    const t1 = window.setTimeout(() => setStep("3"), 900);
    const t2 = window.setTimeout(() => setStep("2"), 1900);
    const t3 = window.setTimeout(() => setStep("1"), 2900);
    const t4 = window.setTimeout(() => setStep("out"), 3700);
    const t5 = window.setTimeout(() => onDone(), 4100);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(t0);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(t5);
      document.body.style.overflow = prevOverflow;
    };
  }, [onDone]);

  const visible = mounted && step !== "out";
  const numeral = step === "prep" || step === "out" ? null : step;

  return (
    <div
      className="fixed inset-0 z-[940] flex items-center justify-center"
      role="status"
      aria-live="polite"
    >
      {/* Backdrop · pure void */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background: "#000",
          opacity: visible ? 1 : 0,
          transition: "opacity 600ms cubic-bezier(0.16,1,0.3,1)",
        }}
      />
      {/* Cyan ambient · breathes */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(0,240,255,0.16) 0%, rgba(0,240,255,0.05) 30%, transparent 60%)",
          opacity: visible ? 1 : 0,
          transition: "opacity 800ms ease",
          animation: "countdown-breathe 2.4s ease-in-out infinite",
        }}
      />

      {/* Hairlines */}
      <div
        aria-hidden
        className="absolute top-0 inset-x-0"
        style={{
          height: "1px",
          background:
            "linear-gradient(90deg, transparent, rgba(0,240,255,0.55) 50%, transparent)",
          opacity: visible ? 1 : 0,
          transition: "opacity 700ms ease",
        }}
      />
      <div
        aria-hidden
        className="absolute bottom-0 inset-x-0"
        style={{
          height: "1px",
          background:
            "linear-gradient(90deg, transparent, rgba(0,240,255,0.55) 50%, transparent)",
          opacity: visible ? 1 : 0,
          transition: "opacity 700ms ease",
        }}
      />

      <div className="relative flex flex-col items-center justify-center gap-6 lg:gap-8 px-[clamp(1.2rem,4vw,3rem)]">
        {/* PREPÁRATE kicker */}
        <p
          className="font-mono uppercase text-cyan font-medium tabular-nums"
          style={{
            fontSize: "clamp(0.5rem, 1.05vw, 0.6rem)",
            letterSpacing: "0.5em",
            paddingLeft: "0.5em",
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(8px)",
            transition:
              "opacity 600ms cubic-bezier(0.16,1,0.3,1), transform 600ms cubic-bezier(0.16,1,0.3,1)",
            textShadow: "0 0 12px rgba(0,240,255,0.55)",
          }}
        >
          Prepárate
        </p>

        {/* Big numeral · key changes per step so React re-mounts and the entrance animation fires fresh */}
        <div
          className="relative flex items-center justify-center"
          style={{
            width: "clamp(180px, 36vw, 360px)",
            height: "clamp(180px, 36vw, 360px)",
          }}
        >
          {/* Concentric rings · countdown pulse */}
          <span
            aria-hidden
            className="absolute inset-0 rounded-full"
            style={{
              border: "1px solid rgba(0,240,255,0.18)",
              opacity: numeral ? 1 : 0,
              transition: "opacity 500ms ease",
              animation: numeral
                ? "countdown-ring 1s cubic-bezier(0.16,1,0.3,1) infinite"
                : "none",
            }}
          />
          <span
            aria-hidden
            className="absolute rounded-full"
            style={{
              inset: "12%",
              border: "0.5px solid rgba(0,240,255,0.32)",
              opacity: numeral ? 1 : 0,
              transition: "opacity 500ms ease",
              animation: numeral
                ? "countdown-ring 1s cubic-bezier(0.16,1,0.3,1) 0.15s infinite"
                : "none",
            }}
          />

          {numeral && (
            <span
              key={numeral}
              className="relative font-serif italic font-normal"
              style={{
                fontSize: "clamp(140px, 28vw, 280px)",
                lineHeight: "1",
                letterSpacing: "-0.04em",
                color: "#E8F2F0",
                textShadow:
                  "0 1px 0 rgba(0,0,0,0.6), 0 0 60px rgba(0,240,255,0.55), 0 0 120px rgba(0,240,255,0.25)",
                animation:
                  "countdown-numeral 1s cubic-bezier(0.16,1,0.3,1) forwards",
                fontVariationSettings: '"opsz" 144, "SOFT" 0',
              }}
            >
              {numeral}
            </span>
          )}
        </div>

        {/* Caption · "comienza en…" */}
        <p
          className="font-sans font-light italic text-bone-dim/85"
          style={{
            fontSize: "clamp(13px, 1.5vw, 16px)",
            letterSpacing: "0.02em",
            opacity: visible ? 0.85 : 0,
            transition: "opacity 700ms ease 200ms",
          }}
        >
          La experiencia inicia en breve.
        </p>
      </div>

      <style jsx>{`
        @keyframes countdown-breathe {
          0%,
          100% {
            transform: scale(1);
            opacity: 0.9;
          }
          50% {
            transform: scale(1.08);
            opacity: 1;
          }
        }
        @keyframes countdown-numeral {
          0% {
            opacity: 0;
            transform: scale(1.6);
            filter: blur(8px);
          }
          25% {
            opacity: 1;
            transform: scale(1);
            filter: blur(0);
          }
          80% {
            opacity: 1;
            transform: scale(1);
            filter: blur(0);
          }
          100% {
            opacity: 0;
            transform: scale(0.85);
            filter: blur(4px);
          }
        }
        @keyframes countdown-ring {
          0% {
            transform: scale(1);
            opacity: 0.6;
          }
          80%,
          100% {
            transform: scale(1.18);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
