"use client";

import { useEffect, useState } from "react";
import { useMode } from "@/components/modes/ModeProvider";

type ExperienceMode = "voz" | "mirada" | "tacto";

interface Props {
  onSelect: (mode: ExperienceMode) => void;
  onClose: () => void;
}

/**
 * Experience Tutorial · fullscreen · 3 selectable cards · vertical mobile-first.
 *
 * Brand language matches the Víctor·IA system (obsidian / cyan / magenta) +
 * structural details inspired by premium calibration UIs:
 *   - Corner brackets on each card (technical signature)
 *   - Italic numbered badge top-right (01 / 02 / 03)
 *   - Title with mixed roman + italic accent in cyan
 *   - Hairline cyan dividers
 *   - Footer microcopy with em-dash separator (— text. word.)
 *
 * Mobile vertical: cards stack 1-column, full width
 * Desktop ≥md: cards arrange 3-column grid
 *
 * Animation:
 *   - Backdrop fade-in 700ms
 *   - Stagger reveal 90ms per element (header → cards → footer)
 *   - Corner brackets fade in slightly delayed for "diagram drawn" effect
 *   - SVG icons animate continuously (waveform, eye scan, ripple)
 *
 * Persistence: selected mode → localStorage["experience-mode"]
 */
export default function ExperienceTutorial({ onSelect, onClose }: Props) {
  const [mounted, setMounted] = useState(false);
  const [closing, setClosing] = useState(false);
  const { setMode, setCalibrated } = useMode();

  useEffect(() => {
    const t = window.setTimeout(() => setMounted(true), 50);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = prev;
    };
  }, []);

  const visible = mounted && !closing;

  const handleSelect = (mode: ExperienceMode) => {
    // Update global ModeContext · GazeOrchestrator/VoiceOrchestrator (future)
    // observe this and trigger their calibration flows automatically.
    setMode(mode);
    // Force calibration flow for voz/mirada · tacto skips calibration.
    if (mode !== "tacto") setCalibrated(false);
    setClosing(true);
    window.setTimeout(() => onSelect(mode), 480);
  };

  const handleClose = () => {
    setClosing(true);
    window.setTimeout(() => onClose(), 480);
  };

  const stagger = (i: number): React.CSSProperties => ({
    transitionDelay: visible ? `${i * 90}ms` : "0ms",
  });

  return (
    <div
      className="fixed inset-0 z-[900] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-title"
    >
      {/* Backdrop · pure obsidian */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: "#000",
          opacity: visible ? 1 : 0,
          transition: "opacity 700ms cubic-bezier(0.16, 1, 0.3, 1)",
        }}
        aria-hidden
      />

      {/* Cyan radial ambient · breathing depth */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 50% 30%, rgba(0,240,255,0.08) 0%, transparent 60%)",
          opacity: visible ? 1 : 0,
          transition: "opacity 900ms ease",
        }}
        aria-hidden
      />

      {/* Hairlines · brand signature */}
      <div
        aria-hidden
        className="fixed top-0 left-0 right-0 pointer-events-none"
        style={{
          height: "1px",
          background:
            "linear-gradient(90deg, transparent 0%, rgba(0,240,255,0.55) 50%, transparent 100%)",
          opacity: visible ? 1 : 0,
          transition: "opacity 800ms ease",
        }}
      />
      <div
        aria-hidden
        className="fixed bottom-0 left-0 right-0 pointer-events-none"
        style={{
          height: "1px",
          background:
            "linear-gradient(90deg, transparent 0%, rgba(255,46,196,0.45) 50%, transparent 100%)",
          opacity: visible ? 1 : 0,
          transition: "opacity 800ms ease",
        }}
      />

      {/* Close button · top-right */}
      <button
        type="button"
        onClick={handleClose}
        className="fixed z-10 flex items-center justify-center rounded-full transition-all duration-300 hover:scale-110 active:scale-95 group"
        style={{
          top: "calc(env(safe-area-inset-top, 0px) + 1.25rem)",
          right: "calc(env(safe-area-inset-right, 0px) + 1.25rem)",
          width: "clamp(44px, 4vw, 48px)",
          height: "clamp(44px, 4vw, 48px)",
          background: "rgba(8, 8, 12, 0.6)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          border: "0.5px solid rgba(0, 240, 255, 0.28)",
          boxShadow:
            "inset 0 1px 0 rgba(255,255,255,0.06), 0 4px 16px rgba(0,0,0,0.5), 0 0 24px rgba(0,240,255,0.12)",
          opacity: visible ? 1 : 0,
          transition: "opacity 500ms ease, transform 300ms ease",
        }}
        aria-label="Cerrar"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-bone-dim group-hover:text-cyan transition-colors"
          style={{ width: "42%", height: "42%" }}
          aria-hidden
        >
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>

      {/* CONTENT · fits viewport without scroll on mobile · uses dvh for accurate mobile height */}
      <div
        className="relative w-full flex flex-col items-center"
        style={{
          minHeight: "100dvh",
          height: "100dvh",
          paddingTop: "calc(env(safe-area-inset-top, 0px) + clamp(3.5rem, 7vh, 5.5rem))",
          paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + clamp(1.2rem, 3vh, 2rem))",
          paddingLeft: "clamp(1rem, 4vw, 3rem)",
          paddingRight: "clamp(1rem, 4vw, 3rem)",
        }}
      >
        {/* HEADER · centered, compact for mobile */}
        <div className="w-full flex flex-col items-center text-center gap-2 lg:gap-4">
          {/* Kicker · brand signature with cyan separator dots */}
          <div
            className="flex items-center gap-3"
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? "translateY(0)" : "translateY(8px)",
              transition: "opacity 500ms ease, transform 500ms ease",
              ...stagger(1),
            }}
          >
            <span
              className="w-1 h-1 rounded-full bg-cyan"
              aria-hidden
              style={{ boxShadow: "0 0 8px rgba(0,240,255,0.7)" }}
            />
            <p
              className="font-mono uppercase tabular-nums text-cyan font-medium"
              style={{
                fontSize: "clamp(0.6rem, 1.05vw, 0.65rem)",
                letterSpacing: "0.38em",
              }}
            >
              Antes de empezar · 03 modos · elige uno
            </p>
            <span
              className="w-1 h-1 rounded-full bg-cyan"
              aria-hidden
              style={{ boxShadow: "0 0 8px rgba(0,240,255,0.7)" }}
            />
          </div>

          {/* Title · mixed roman + italic cyan accent (like the reference "tu mirada" trick) */}
          <h2
            id="tutorial-title"
            className="font-serif font-normal"
            style={{
              fontSize: "clamp(26px, 6.4vw, 56px)",
              lineHeight: "1.02",
              letterSpacing: "-0.025em",
              maxWidth: "18ch",
              color: "#F5F0E5",
              fontVariationSettings: '"opsz" 144, "SOFT" 0',
              textShadow:
                "0 1px 0 rgba(0,0,0,0.5), 0 0 28px rgba(0,240,255,0.12)",
              opacity: visible ? 1 : 0,
              transform: visible ? "translateY(0)" : "translateY(12px)",
              transition:
                "opacity 600ms ease, transform 700ms cubic-bezier(0.16,1,0.3,1)",
              ...stagger(2),
            }}
          >
            Diseña{" "}
            <em
              className="italic"
              style={{
                color: "#00F0FF",
                textShadow: "0 0 28px rgba(0,240,255,0.4)",
              }}
            >
              tu experiencia
            </em>
            .
          </h2>

          {/* Subtitle · directo · lista las 3 acciones */}
          <p
            className="font-sans font-light text-bone-dim mx-auto"
            style={{
              fontSize: "clamp(13px, 1.6vw, 16px)",
              lineHeight: "1.55",
              letterSpacing: "-0.005em",
              maxWidth: "440px",
              opacity: visible ? 1 : 0,
              transform: visible ? "translateY(0)" : "translateY(8px)",
              transition: "opacity 600ms ease, transform 700ms ease",
              ...stagger(3),
            }}
          >
            Habla, mira o toca. Tú decides cómo navegas.
          </p>

          {/* Hairline divider · separates header from cards */}
          <div
            aria-hidden
            className="mt-4 lg:mt-6"
            style={{
              width: "min(120px, 25vw)",
              height: "1px",
              background:
                "linear-gradient(90deg, transparent 0%, rgba(0,240,255,0.6) 50%, transparent 100%)",
              opacity: visible ? 1 : 0,
              transition: "opacity 700ms ease",
              ...stagger(3),
            }}
          />
        </div>

        {/* CARDS · horizontal layout on mobile · 3-col vertical grid on desktop */}
        <div
          className="w-full max-w-[1200px] mx-auto flex-1 flex items-center"
          style={{
            marginTop: "clamp(1.2rem, 3.5vh, 3rem)",
            marginBottom: "clamp(1rem, 3vh, 2rem)",
          }}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 md:gap-5 lg:gap-6 w-full">
            <OptionCard
              num="01"
              mode="voz"
              label="Voz."
              description="Tu voz controla todo · lenguaje natural"
              onSelect={handleSelect}
              stagger={stagger(4)}
              visible={visible}
              icon={<VoiceIcon />}
            />
            <OptionCard
              num="02"
              mode="mirada"
              label="Mirada."
              description="Tu rostro guía la pantalla · biométrico"
              onSelect={handleSelect}
              stagger={stagger(5)}
              visible={visible}
              icon={<EyeIcon />}
            />
            <OptionCard
              num="03"
              mode="tacto"
              label="Tacto."
              description="Como siempre · dedo o mouse"
              onSelect={handleSelect}
              stagger={stagger(6)}
              visible={visible}
              icon={<TouchIcon />}
            />
          </div>
        </div>

        {/* Footer microcopy · em-dash + soft instruction · matches reference style */}
        <div
          className="flex items-center gap-3 max-w-[480px]"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(8px)",
            transition: "opacity 600ms ease, transform 700ms ease",
            ...stagger(7),
          }}
        >
          <span
            aria-hidden
            style={{
              width: "20px",
              height: "1px",
              background: "rgba(0,240,255,0.45)",
              flexShrink: 0,
            }}
          />
          <p
            className="font-mono uppercase tabular-nums text-bone-dim/60 font-medium text-center"
            style={{
              fontSize: "clamp(0.5rem, 1vw, 0.55rem)",
              letterSpacing: "0.32em",
              lineHeight: "1.65",
            }}
          >
            Puedes cambiar el modo en cualquier momento.{" "}
            <button
              type="button"
              onClick={handleClose}
              className="font-serif italic text-cyan hover:text-bone active:opacity-70 transition-colors duration-300 normal-case inline-flex items-center justify-center"
              style={{
                fontSize: "clamp(0.82rem, 1.4vw, 0.9rem)",
                letterSpacing: "0",
                textTransform: "none",
                marginLeft: "0.4rem",
                minHeight: "44px",
                minWidth: "44px",
              }}
            >
              Salir.
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

interface OptionCardProps {
  num: string;
  mode: ExperienceMode;
  label: string;
  description: string;
  icon: React.ReactNode;
  onSelect: (mode: ExperienceMode) => void;
  stagger: React.CSSProperties;
  visible: boolean;
}

function OptionCard({
  num,
  mode,
  label,
  description,
  icon,
  onSelect,
  stagger,
  visible,
}: OptionCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(mode)}
      className="group relative flex flex-row md:flex-col items-center md:justify-center gap-4 md:gap-4 lg:gap-5 rounded-2xl overflow-visible transition-all duration-500 hover:-translate-y-1 active:scale-[0.98] text-left md:text-center"
      style={{
        // Mobile: horizontal layout, compact height · Desktop: vertical, taller
        padding: "clamp(1rem, 3vw, 1.6rem) clamp(1rem, 3vw, 1.4rem)",
        minHeight: "clamp(96px, 13vh, 320px)",
        background:
          "linear-gradient(180deg, rgba(22,22,30,0.78) 0%, rgba(8,8,12,0.94) 100%)",
        border: "0.5px solid rgba(0,240,255,0.18)",
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,0.04), 0 12px 36px rgba(0,0,0,0.5), 0 0 28px rgba(0,240,255,0.08)",
        backdropFilter: "blur(8px) saturate(1.1)",
        WebkitBackdropFilter: "blur(8px) saturate(1.1)",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(20px)",
        transition:
          "opacity 600ms ease, transform 700ms cubic-bezier(0.16,1,0.3,1), border-color 400ms ease, box-shadow 400ms ease",
        ...stagger,
      }}
      data-cursor-text={label.replace(".", "")}
    >
      {/* Corner brackets · 4 L-shapes at the corners */}
      <CornerBrackets />

      {/* Numbered badge · top-right · italic Fraunces cyan */}
      <span
        className="absolute font-serif italic text-cyan font-normal pointer-events-none"
        style={{
          top: "clamp(0.55rem, 1.4vw, 1.2rem)",
          right: "clamp(0.7rem, 1.8vw, 1.5rem)",
          fontSize: "clamp(0.78rem, 1.5vw, 1.1rem)",
          lineHeight: "1",
          letterSpacing: "-0.02em",
          textShadow: "0 0 12px rgba(0,240,255,0.5)",
        }}
        aria-hidden
      >
        {num}
      </span>

      {/* Hover halo · cyan glow intensifies on interaction */}
      <span
        aria-hidden
        className="absolute inset-0 pointer-events-none rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          boxShadow:
            "inset 0 0 0 1px rgba(0,240,255,0.5), 0 24px 72px rgba(0,240,255,0.2), 0 0 48px rgba(0,240,255,0.15)",
        }}
      />

      {/* SVG ICON · sized for horizontal mobile + vertical desktop */}
      <div
        className="relative flex items-center justify-center text-cyan transition-transform duration-500 group-hover:scale-[1.08] shrink-0"
        style={{
          width: "clamp(56px, 11vw, 110px)",
          height: "clamp(56px, 11vw, 110px)",
          filter: "drop-shadow(0 0 20px rgba(0,240,255,0.3))",
        }}
      >
        {icon}
      </div>

      {/* Text wrapper · row on mobile, col on desktop */}
      <div className="relative flex flex-col items-start md:items-center gap-1 md:gap-2.5 min-w-0">
        {/* Label · serif italic */}
        <h3
          className="font-serif italic font-normal text-bone"
          style={{
            fontSize: "clamp(20px, 4.4vw, 36px)",
            lineHeight: "1",
            letterSpacing: "-0.025em",
            fontVariationSettings: '"opsz" 96, "SOFT" 0',
          }}
        >
          {label}
        </h3>

        {/* Description · mono small caps · explica funcionalidad */}
        <p
          className="font-mono uppercase text-bone-dim/85 font-medium"
          style={{
            fontSize: "clamp(0.62rem, 1vw, 0.7rem)",
            letterSpacing: "0.22em",
            lineHeight: "1.55",
          }}
        >
          {description}
        </p>
      </div>
    </button>
  );
}

/**
 * 4 corner brackets · technical "diagram" signature on each card.
 * L-shaped marks at each corner · cyan with subtle glow.
 * Slightly outside the card border for "tactical" feel like the reference.
 */
function CornerBrackets() {
  const armLength = "14px";
  const stroke = "1px";
  const color = "rgba(0,240,255,0.65)";
  const inset = "10px";

  return (
    <>
      {/* TOP-LEFT */}
      <span
        aria-hidden
        className="absolute pointer-events-none"
        style={{
          top: inset,
          left: inset,
          width: armLength,
          height: armLength,
          borderTop: `${stroke} solid ${color}`,
          borderLeft: `${stroke} solid ${color}`,
          filter: "drop-shadow(0 0 4px rgba(0,240,255,0.4))",
        }}
      />
      {/* TOP-RIGHT */}
      <span
        aria-hidden
        className="absolute pointer-events-none"
        style={{
          top: inset,
          right: inset,
          width: armLength,
          height: armLength,
          borderTop: `${stroke} solid ${color}`,
          borderRight: `${stroke} solid ${color}`,
          filter: "drop-shadow(0 0 4px rgba(0,240,255,0.4))",
        }}
      />
      {/* BOTTOM-LEFT */}
      <span
        aria-hidden
        className="absolute pointer-events-none"
        style={{
          bottom: inset,
          left: inset,
          width: armLength,
          height: armLength,
          borderBottom: `${stroke} solid ${color}`,
          borderLeft: `${stroke} solid ${color}`,
          filter: "drop-shadow(0 0 4px rgba(0,240,255,0.4))",
        }}
      />
      {/* BOTTOM-RIGHT */}
      <span
        aria-hidden
        className="absolute pointer-events-none"
        style={{
          bottom: inset,
          right: inset,
          width: armLength,
          height: armLength,
          borderBottom: `${stroke} solid ${color}`,
          borderRight: `${stroke} solid ${color}`,
          filter: "drop-shadow(0 0 4px rgba(0,240,255,0.4))",
        }}
      />
    </>
  );
}

/* ─── SVG ICONS · large, brand-consistent, animated ─────────────────────── */

function VoiceIcon() {
  return (
    <svg
      viewBox="-30 -30 60 60"
      className="w-full h-full"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      aria-hidden
    >
      <style>{`
        @keyframes voice-bar-1 { 0%, 100% { transform: scaleY(0.3); } 50% { transform: scaleY(0.7); } }
        @keyframes voice-bar-2 { 0%, 100% { transform: scaleY(0.5); } 50% { transform: scaleY(1.3); } }
        @keyframes voice-bar-3 { 0%, 100% { transform: scaleY(0.7); } 50% { transform: scaleY(1.7); } }
        @keyframes voice-bar-4 { 0%, 100% { transform: scaleY(0.5); } 50% { transform: scaleY(1.3); } }
        @keyframes voice-bar-5 { 0%, 100% { transform: scaleY(0.3); } 50% { transform: scaleY(0.7); } }
      `}</style>
      <line x1="-18" y1="-12" x2="-18" y2="12" style={{ animation: "voice-bar-1 1.2s ease-in-out infinite", transformOrigin: "center", transformBox: "fill-box" }} />
      <line x1="-9" y1="-12" x2="-9" y2="12" style={{ animation: "voice-bar-2 1.2s ease-in-out infinite 0.08s", transformOrigin: "center", transformBox: "fill-box" }} />
      <line x1="0" y1="-12" x2="0" y2="12" style={{ animation: "voice-bar-3 1.2s ease-in-out infinite 0.16s", transformOrigin: "center", transformBox: "fill-box" }} />
      <line x1="9" y1="-12" x2="9" y2="12" style={{ animation: "voice-bar-4 1.2s ease-in-out infinite 0.24s", transformOrigin: "center", transformBox: "fill-box" }} />
      <line x1="18" y1="-12" x2="18" y2="12" style={{ animation: "voice-bar-5 1.2s ease-in-out infinite 0.32s", transformOrigin: "center", transformBox: "fill-box" }} />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg
      viewBox="-30 -30 60 60"
      className="w-full h-full"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden
    >
      <path d="M -22 0 Q 0 -16, 22 0 Q 0 16, -22 0 Z" />
      <circle cx="0" cy="0" r="9" />
      <circle
        cx="0"
        cy="0"
        r="4"
        fill="currentColor"
        style={{
          animation: "eye-scan 4s ease-in-out infinite",
          transformBox: "fill-box",
          transformOrigin: "center",
        }}
      />
      <style>{`
        @keyframes eye-scan {
          0%, 100% { transform: translateX(-5px); }
          25% { transform: translateX(0); }
          50% { transform: translateX(5px); }
          75% { transform: translateX(0); }
        }
      `}</style>
    </svg>
  );
}

function TouchIcon() {
  return (
    <svg
      viewBox="-30 -30 60 60"
      className="w-full h-full"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden
    >
      <circle cx="0" cy="0" r="5" fill="currentColor" />
      <circle
        cx="0"
        cy="0"
        r="11"
        style={{
          animation: "touch-ripple 1.8s ease-out infinite",
          transformBox: "fill-box",
          transformOrigin: "center",
        }}
      />
      <circle
        cx="0"
        cy="0"
        r="11"
        style={{
          animation: "touch-ripple 1.8s ease-out infinite 0.6s",
          transformBox: "fill-box",
          transformOrigin: "center",
        }}
      />
      <style>{`
        @keyframes touch-ripple {
          0% { opacity: 0.85; transform: scale(0.4); }
          100% { opacity: 0; transform: scale(2.2); }
        }
      `}</style>
    </svg>
  );
}
