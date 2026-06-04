"use client";

import { useEffect, useRef, useState } from "react";
import type * as Tone from "tone";
import ExperienceTutorial from "./ExperienceTutorial";

/**
 * Hero CTA · luxury kinetic typography (no pill button) + tutorial wiring.
 *
 * Design:
 *   - Pure text · "Comenzar experiencia" in Fraunces italic gigante with cyan
 *     shimmer sweep through the letters
 *   - Elegant thin arrow that floats subtly on infinite cycle
 *   - Underline shimmer that sweeps cyan continuously
 *   - On click: text scales 0.97 + cyan glow expansion + futuristic swoosh sound
 *     (Tone.js noise filter sweep + sine pitch sweep) + Android vibration +
 *     tutorial overlay opens 250ms after click registers
 *   - Scroll-driven reveal: invisible until 70% scroll, fades in 70-95%, solid 95-100%
 */
export default function HeroMobileMarquees() {
  const [progress, setProgress] = useState(0);
  // `clicked` triggers the click feedback animation (text glow + scale). Auto-clears after 700ms.
  const [clicked, setClicked] = useState(false);
  // Tutorial overlay state · opens when user clicks the CTA · closes when they pick a mode or skip
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);

  // Futuristic swoosh click · 2-layer sound design (noise sweep + sine pitch sweep)
  const clickNoiseRef = useRef<Tone.NoiseSynth | null>(null);
  const clickFilterRef = useRef<Tone.Filter | null>(null);
  const clickToneRef = useRef<Tone.Synth | null>(null);
  const clickReverbRef = useRef<Tone.Reverb | null>(null);

  const handleClick = async () => {
    // Vibration (Android only · iOS Safari blocks at OS level)
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate([60, 40, 60, 40, 280]);
      } catch {
        /* ignore */
      }
    }

    // Futuristic swoosh
    try {
      const Tone = await import("tone");
      await Tone.start();

      if (!clickReverbRef.current) {
        clickReverbRef.current = new Tone.Reverb({
          decay: 1.2,
          wet: 0.28,
          preDelay: 0.01,
        }).toDestination();
      }

      if (!clickFilterRef.current) {
        clickFilterRef.current = new Tone.Filter({
          frequency: 280,
          type: "bandpass",
          Q: 2.4,
          rolloff: -24,
        });
        clickFilterRef.current.connect(clickReverbRef.current);
      }

      if (!clickNoiseRef.current) {
        clickNoiseRef.current = new Tone.NoiseSynth({
          noise: { type: "pink" },
          envelope: {
            attack: 0.008,
            decay: 0.22,
            sustain: 0,
            release: 0.14,
          },
          volume: -14,
        });
        clickNoiseRef.current.connect(clickFilterRef.current);
      }

      if (!clickToneRef.current) {
        clickToneRef.current = new Tone.Synth({
          oscillator: { type: "sine" },
          envelope: {
            attack: 0.005,
            decay: 0.18,
            sustain: 0,
            release: 0.3,
          },
          volume: -22,
        });
        clickToneRef.current.connect(clickReverbRef.current);
      }

      const now = Tone.now();
      clickFilterRef.current.frequency.cancelScheduledValues(now);
      clickFilterRef.current.frequency.setValueAtTime(280, now);
      clickFilterRef.current.frequency.linearRampToValueAtTime(3600, now + 0.22);
      clickNoiseRef.current.triggerAttackRelease("8n", now, 0.7);

      clickToneRef.current.frequency.cancelScheduledValues(now);
      clickToneRef.current.frequency.setValueAtTime(523, now);
      clickToneRef.current.frequency.linearRampToValueAtTime(880, now + 0.2);
      clickToneRef.current.triggerAttackRelease("C5", "8n", now + 0.005, 0.5);
    } catch {
      /* gesture still triggers visual + vibration */
    }

    // Visual feedback
    setClicked(true);
    window.setTimeout(() => setClicked(false), 700);

    // Open the fullscreen tutorial fast · feels immediate after click
    window.setTimeout(() => setTutorialOpen(true), 100);
  };

  // Scroll-driven CTA reveal
  useEffect(() => {
    if (typeof window === "undefined") return;
    let raf = false;
    function tick() {
      raf = false;
      const sy = window.scrollY;
      const vh = window.innerHeight;
      const heroEl = document.querySelector("#hero") as HTMLElement | null;
      const heroH = heroEl?.offsetHeight ?? vh * 3.5;
      const runway = Math.max(1, heroH - vh);
      const p = Math.max(0, Math.min(1.05, sy / runway));
      setProgress(p);
    }
    function onScroll() {
      if (!raf) {
        raf = true;
        requestAnimationFrame(tick);
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    tick();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  let opacity: number;
  if (progress < 0.7) opacity = 0;
  else if (progress < 0.95) opacity = (progress - 0.7) / 0.25;
  else opacity = 1;

  const translateY = (1 - opacity) * 18;

  return (
    <>
    <div
      data-mobile-marquees
      className="fixed inset-x-0 z-[40] flex justify-center pointer-events-none"
      style={{
        bottom: "calc(env(safe-area-inset-bottom, 0px) + 12vh)",
        opacity,
        transform: `translateY(${translateY}px)`,
        willChange: "opacity, transform",
        transition: "transform 0.5s cubic-bezier(0.16,1,0.3,1)",
      }}
      aria-hidden={opacity < 0.3}
    >
      <button
        type="button"
        ref={btnRef}
        onClick={handleClick}
        className="pointer-events-auto group relative inline-flex items-center bg-transparent border-0 cursor-pointer"
        style={{
          gap: "clamp(0.85rem, 1.8vw, 1.2rem)",
          // Generous padding for touch target without visual chrome
          padding: "clamp(0.75rem, 1.2vw, 0.8rem) clamp(0.6rem, 1.6vw, 1rem)",
          transform: clicked ? "scale(0.97)" : "scale(1)",
          transition: "transform 280ms cubic-bezier(0.16,1,0.3,1)",
        }}
        data-cursor-text="Sumérgete"
        aria-label="Sumérgete · entrar a la experiencia"
      >
        {/* Click flash · cyan glow expansion around the text on click */}
        <span
          aria-hidden
          className="absolute pointer-events-none rounded-full"
          style={{
            inset: "-12% -8%",
            background:
              "radial-gradient(ellipse at center, rgba(0,240,255,0.45) 0%, rgba(0,240,255,0.18) 40%, transparent 75%)",
            opacity: clicked ? 1 : 0,
            transform: clicked ? "scale(1.15)" : "scale(0.85)",
            transition: clicked
              ? "opacity 100ms ease-out, transform 600ms cubic-bezier(0.16,1,0.3,1)"
              : "opacity 500ms ease-out, transform 0ms",
            mixBlendMode: "screen",
          }}
        />

        {/* THE TEXT · per-letter dance · UPPERCASE Geist Mono · spectacular kinetic typography
             Each letter waves up + scales + color-pulses cyan with staggered delay → traveling wave */}
        <span
          className="relative whitespace-nowrap font-mono uppercase font-semibold inline-flex"
          style={{
            fontSize: "clamp(22px, 5vw, 38px)",
            letterSpacing: "0.32em",
            lineHeight: "1",
          }}
        >
          {Array.from("SUMÉRGETE").map((char, i) => (
            <span
              key={i}
              className="cta-letter"
              style={{
                display: "inline-block",
                animationDelay: `${i * 80}ms`,
              }}
            >
              {char}
            </span>
          ))}
        </span>

        {/* Arrow · thin elegant 1.4 stroke · floats subtly + slides on hover */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="relative text-bone group-hover:text-cyan transition-colors duration-500"
          style={{
            width: "clamp(20px, 3.4vw, 28px)",
            height: "clamp(20px, 3.4vw, 28px)",
            animation: "cta-arrow-float 3.4s ease-in-out infinite",
            filter: "drop-shadow(0 0 8px rgba(0,240,255,0.3))",
          }}
          aria-hidden
        >
          <path d="M5 12h14M13 5l7 7-7 7" />
        </svg>

        {/* Underline · thin 0.5px hairline with cyan shimmer sweep · subtle but signals click */}
        <span
          aria-hidden
          className="absolute pointer-events-none"
          style={{
            bottom: "0.2em",
            left: "clamp(0.7rem, 1.6vw, 1rem)",
            right: "clamp(0.7rem, 1.6vw, 1rem)",
            height: "0.5px",
            background:
              "linear-gradient(90deg, transparent 0%, rgba(245,240,229,0.25) 30%, rgba(0,240,255,0.85) 50%, rgba(245,240,229,0.25) 70%, transparent 100%)",
            backgroundSize: "220% 100%",
            backgroundPosition: "150% 0",
            animation: "cta-text-shimmer 4.2s ease-in-out infinite",
            opacity: 0.7,
          }}
        />
      </button>

      <style jsx global>{`
        /* Per-letter wave + glow + color dance · the spectacular CTA */
        .cta-letter {
          color: #f5f0e5;
          text-shadow: 0 0 14px rgba(0, 240, 255, 0.35);
          animation: cta-letter-dance 2.6s cubic-bezier(0.45, 0, 0.55, 1) infinite;
          will-change: transform, color, text-shadow;
        }
        @keyframes cta-letter-dance {
          0%,
          100% {
            transform: translateY(0) scale(1);
            color: #f5f0e5;
            text-shadow: 0 0 12px rgba(0, 240, 255, 0.35);
          }
          50% {
            transform: translateY(-6px) scale(1.08);
            color: #00f0ff;
            text-shadow:
              0 0 22px rgba(0, 240, 255, 0.95),
              0 0 48px rgba(0, 240, 255, 0.4),
              0 0 80px rgba(255, 46, 196, 0.25);
          }
        }
        @keyframes cta-text-shimmer {
          0% {
            background-position: 150% 0;
          }
          100% {
            background-position: -50% 0;
          }
        }
        @keyframes cta-arrow-float {
          0%,
          100% {
            transform: translateX(0);
          }
          50% {
            transform: translateX(4px);
          }
        }
      `}</style>

    </div>

    {/* Experience tutorial · OUTSIDE the data-mobile-marquees wrapper because the
         wrapper's `transform` creates a new containing block that would constrain
         the tutorial's `position: fixed` to the wrapper's small bounds. As a
         sibling, the tutorial's fixed positioning is relative to the viewport. */}
    {tutorialOpen && (
      <ExperienceTutorial
        onSelect={() => setTutorialOpen(false)}
        onClose={() => setTutorialOpen(false)}
      />
    )}
    </>
  );
}
