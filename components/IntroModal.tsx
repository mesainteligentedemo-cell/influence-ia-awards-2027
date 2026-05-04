"use client";

import { useEffect, useState } from "react";
import * as Tone from "tone";

/**
 * Pre-experience modal · sets the immersive frame before music + scroll begin.
 *
 * Copy uses NLP principles for short luxury comms:
 *   - Active imperative ("Conecta") · presupposes engagement
 *   - Sensory contrast ("escuchas" vs "sientes") · kinesthetic > auditory
 *   - Implied benefit without overpromising
 *   - 12 words total in the body · Apple/Bang & Olufsen length
 *
 * Animation:
 *   - Backdrop fade-in (600ms) · modal scale 0.96 → 1 + fade-in (500ms cubic-bezier)
 *   - Stagger reveal: kicker · title · body · CTA at 80ms intervals
 *   - Headphones icon with pulsing cyan ring
 *
 * The "Continuar" click bubbles to window · BackgroundAmbient listener catches it
 * → Tone.start() runs in same gesture frame → music begins at the exact moment
 * the modal fades out. Visual + audio sync.
 *
 * Body scroll locked while modal is open · backdrop blocks all pointer events.
 */
export default function IntroModal({ onContinue }: { onContinue: () => void }) {
  const [mounted, setMounted] = useState(false);
  const [closing, setClosing] = useState(false);

  // Mount entrance animation · trigger after first paint so transition runs
  useEffect(() => {
    const t = window.setTimeout(() => setMounted(true), 50);
    // Body scroll lock while modal is open
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const handleContinue = async () => {
    // CRITICAL: resume the AudioContext within this synchronous user-gesture frame.
    // Browsers (especially iOS Safari) will only allow audio output when the context
    // resumes during a user gesture handler. We do this BEFORE any await/timeout so
    // the call sits inside the click event's microtask queue.
    try {
      await Tone.start();
    } catch {
      /* if it fails, BackgroundAmbient retries internally on next gesture */
    }

    setClosing(true);

    // Let the exit animation play, then notify parent · BackgroundAmbient flips
    // its `enabled` prop to true and starts the oscillators (context already running).
    window.setTimeout(() => {
      onContinue();
    }, 480);
  };

  // Stagger delays for content reveal (ms after mount)
  const stagger = (i: number) => ({
    transitionDelay: mounted && !closing ? `${i * 80}ms` : "0ms",
  });

  const visible = mounted && !closing;

  return (
    <div
      className="fixed inset-0 z-[900] flex items-center justify-center px-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="intro-title"
    >
      {/* Backdrop · obsidian void with blur */}
      <div
        className="absolute inset-0"
        style={{
          background: "rgba(0, 0, 0, 0.92)",
          backdropFilter: "blur(20px) saturate(1.1)",
          WebkitBackdropFilter: "blur(20px) saturate(1.1)",
          opacity: visible ? 1 : 0,
          transition: "opacity 600ms cubic-bezier(0.16, 1, 0.3, 1)",
        }}
        aria-hidden
      />

      {/* Subtle cyan ambient behind modal */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 42%, rgba(0,240,255,0.08) 0%, transparent 55%)",
          opacity: visible ? 1 : 0,
          transition: "opacity 800ms ease",
        }}
        aria-hidden
      />

      {/* Modal card · obsidian glass with cyan rim */}
      <div
        className="relative w-full max-w-[440px] rounded-[20px] text-center overflow-hidden"
        style={{
          padding: "clamp(2rem, 5vw, 3rem) clamp(1.6rem, 4vw, 2.8rem)",
          background:
            "linear-gradient(180deg, rgba(22,22,30,0.92) 0%, rgba(8,8,12,0.96) 100%)",
          border: "0.5px solid rgba(0,240,255,0.22)",
          boxShadow:
            "0 24px 80px rgba(0,0,0,0.75), 0 0 60px rgba(0,240,255,0.15), inset 0 1px 0 rgba(255,255,255,0.06), inset 0 -1px 0 rgba(0,0,0,0.4)",
          backdropFilter: "blur(20px) saturate(1.2)",
          WebkitBackdropFilter: "blur(20px) saturate(1.2)",
          opacity: visible ? 1 : 0,
          transform: visible
            ? "scale(1) translateY(0)"
            : "scale(0.96) translateY(8px)",
          transition:
            "opacity 500ms cubic-bezier(0.16,1,0.3,1), transform 600ms cubic-bezier(0.16,1,0.3,1)",
        }}
      >
        {/* Hairline cyan glow at top edge · technical detail */}
        <div
          aria-hidden
          className="absolute top-0 left-0 right-0 pointer-events-none"
          style={{
            height: "1px",
            background:
              "linear-gradient(90deg, transparent 0%, rgba(0,240,255,0.6) 50%, transparent 100%)",
          }}
        />

        {/* Headphones icon with pulsing cyan ring */}
        <div
          className="relative inline-flex items-center justify-center mb-7"
          style={{
            width: "clamp(54px, 12vw, 68px)",
            height: "clamp(54px, 12vw, 68px)",
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(12px)",
            transition:
              "opacity 600ms ease, transform 600ms cubic-bezier(0.16,1,0.3,1)",
            ...stagger(0),
          }}
        >
          {/* Pulsing rings · 2 staggered for depth */}
          <span
            aria-hidden
            className="absolute inset-[-10px] rounded-full"
            style={{
              border: "1px solid rgba(0,240,255,0.4)",
              animation: visible ? "intro-ring 2.6s ease-in-out infinite" : "none",
            }}
          />
          <span
            aria-hidden
            className="absolute inset-[-4px] rounded-full"
            style={{
              border: "0.5px solid rgba(0,240,255,0.25)",
              animation: visible
                ? "intro-ring 2.6s ease-in-out infinite 0.6s"
                : "none",
            }}
          />

          {/* Headphones SVG · cyan stroke, fine line */}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.3}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="relative text-cyan"
            style={{ width: "62%", height: "62%" }}
            aria-hidden
          >
            <path d="M3 14v-2a9 9 0 0 1 18 0v2" />
            <path d="M21 14v3a2 2 0 0 1-2 2h-1v-7h1a2 2 0 0 1 2 2z" />
            <path d="M3 14v3a2 2 0 0 0 2 2h1v-7H5a2 2 0 0 0-2 2z" />
          </svg>
        </div>

        {/* Kicker · mono small caps cyan · sets a calm, anticipatory tone */}
        <p
          className="font-mono uppercase tabular-nums text-cyan font-medium"
          style={{
            fontSize: "clamp(0.52rem, 1.1vw, 0.6rem)",
            letterSpacing: "0.42em",
            marginBottom: "0.85rem",
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(8px)",
            transition: "opacity 500ms ease, transform 500ms ease",
            ...stagger(1),
          }}
        >
          Antes de empezar
        </p>

        {/* Title · trust through craft · "we cared, including for the sound" */}
        <h2
          id="intro-title"
          className="font-serif italic font-normal mb-5"
          style={{
            fontSize: "clamp(28px, 6.8vw, 42px)",
            lineHeight: "1.02",
            letterSpacing: "-0.025em",
            background: "linear-gradient(180deg, #F5F0E5 0%, #C5BFB1 100%)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            WebkitTextFillColor: "transparent",
            color: "transparent",
            fontVariationSettings: '"opsz" 144, "SOFT" 0',
            textShadow:
              "0 1px 0 rgba(0,0,0,0.5), 0 0 24px rgba(0,240,255,0.1)",
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(10px)",
            transition: "opacity 600ms ease, transform 700ms cubic-bezier(0.16,1,0.3,1)",
            ...stagger(2),
          }}
        >
          Cuidamos cada detalle.
        </h2>

        {/* Body · trust signal + invitation · short, warm, no upsell */}
        <p
          className="font-sans font-light text-bone-dim mx-auto"
          style={{
            fontSize: "clamp(13px, 1.5vw, 15px)",
            lineHeight: "1.55",
            letterSpacing: "-0.005em",
            maxWidth: "320px",
            marginBottom: "2rem",
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(8px)",
            transition: "opacity 600ms ease, transform 700ms cubic-bezier(0.16,1,0.3,1)",
            ...stagger(3),
          }}
        >
          También el sonido. Ponte tus{" "}
          <span className="text-bone">audífonos</span> y la experiencia se{" "}
          <span className="text-cyan">abre completa</span>.
        </p>

        {/* Continue CTA · same metallic-bevel language as the hero CTA */}
        <button
          type="button"
          onClick={handleContinue}
          className="relative inline-flex items-center group rounded-full font-mono uppercase font-medium text-black overflow-hidden transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.04] active:scale-[0.97]"
          style={{
            fontSize: "clamp(0.58rem, 1.2vw, 0.68rem)",
            letterSpacing: "0.38em",
            gap: "clamp(0.7rem, 1.6vw, 0.95rem)",
            padding: "clamp(0.85rem, 1.6vw, 1.05rem) clamp(1.8rem, 3.6vw, 2.4rem)",
            background:
              "linear-gradient(180deg, #FBF8F0 0%, #F5F0E5 50%, #E8E0CD 100%)",
            boxShadow: [
              "inset 0 1px 0 rgba(255,255,255,0.7)",
              "inset 0 -1px 0 rgba(0,0,0,0.15)",
              "0 0 0 0.5px rgba(0,240,255,0.32)",
              "0 1px 2px rgba(0,0,0,0.4)",
              "0 8px 24px rgba(0,0,0,0.35)",
              "0 22px 60px rgba(0,240,255,0.28)",
            ].join(", "),
            opacity: visible ? 1 : 0,
            transform: visible
              ? "translateY(0) translateZ(0)"
              : "translateY(10px) translateZ(0)",
            transition:
              "opacity 600ms ease, transform 700ms cubic-bezier(0.16,1,0.3,1)",
            ...stagger(4),
          }}
          aria-label="Continuar a la experiencia"
        >
          {/* Shimmer sweep · subtle metallic flash */}
          <span
            aria-hidden
            className="absolute inset-0 pointer-events-none rounded-full overflow-hidden"
          >
            <span
              className="absolute inset-y-0 -left-full w-full"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(0,240,255,0.5) 50%, transparent 100%)",
                animation: "btn-shine 3.6s ease-in-out infinite",
              }}
            />
          </span>

          <span
            className="relative whitespace-nowrap"
            style={{ paddingLeft: "0.38em" }}
          >
            Continuar
          </span>

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="relative transition-transform duration-500 group-hover:translate-x-1"
            style={{
              width: "clamp(12px, 1.2vw, 15px)",
              height: "clamp(12px, 1.2vw, 15px)",
            }}
            aria-hidden
          >
            <path d="M5 12h14M13 5l7 7-7 7" />
          </svg>
        </button>

        {/* Hairline cyan glow at bottom edge */}
        <div
          aria-hidden
          className="absolute bottom-0 left-0 right-0 pointer-events-none"
          style={{
            height: "1px",
            background:
              "linear-gradient(90deg, transparent 0%, rgba(255,46,196,0.4) 50%, transparent 100%)",
          }}
        />
      </div>

      <style jsx global>{`
        @keyframes intro-ring {
          0%,
          100% {
            opacity: 0;
            transform: scale(1);
          }
          50% {
            opacity: 0.7;
            transform: scale(1.18);
          }
        }
      `}</style>
    </div>
  );
}
