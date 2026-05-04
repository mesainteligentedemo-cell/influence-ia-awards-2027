"use client";

import { useEffect, useState } from "react";

interface Props {
  onContinue: () => void;
  onClose: () => void;
}

/**
 * GazeTutorial · 4-gesture animated demo · shown ONCE before calibration.
 *
 * Each card loops a continuous SVG animation showing the gesture:
 *   01 · BAJA Y REGRESA   → next module
 *   02 · SUBE Y REGRESA   → previous module
 *   03 · MIRA A UN LADO   → cycle CTA
 *   04 · PULGAR ARRIBA    → activate CTA
 *
 * Brand-coded with the same obsidian glass + cyan hairlines as ExperienceTutorial.
 */
export default function GazeTutorial({ onContinue, onClose }: Props) {
  const [mounted, setMounted] = useState(false);
  const [closing, setClosing] = useState(false);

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

  const handleContinue = () => {
    setClosing(true);
    window.setTimeout(() => onContinue(), 480);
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
      className="fixed inset-0 z-[920] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gaze-tutorial-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: "#000",
          opacity: visible ? 1 : 0,
          transition: "opacity 700ms cubic-bezier(0.16,1,0.3,1)",
        }}
        aria-hidden
      />
      {/* Cyan ambient */}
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
      {/* Hairlines */}
      <div
        aria-hidden
        className="fixed top-0 inset-x-0 pointer-events-none"
        style={{
          height: "1px",
          background:
            "linear-gradient(90deg, transparent, rgba(0,240,255,0.55) 50%, transparent)",
          opacity: visible ? 1 : 0,
          transition: "opacity 800ms ease",
        }}
      />
      <div
        aria-hidden
        className="fixed bottom-0 inset-x-0 pointer-events-none"
        style={{
          height: "1px",
          background:
            "linear-gradient(90deg, transparent, rgba(255,46,196,0.45) 50%, transparent)",
          opacity: visible ? 1 : 0,
          transition: "opacity 800ms ease",
        }}
      />

      {/* Close button */}
      <button
        type="button"
        onClick={handleClose}
        className="fixed z-10 flex items-center justify-center rounded-full transition-all duration-300 hover:scale-110 active:scale-95 group"
        style={{
          top: "calc(env(safe-area-inset-top, 0px) + 1.25rem)",
          right: "calc(env(safe-area-inset-right, 0px) + 1.25rem)",
          width: "44px",
          height: "44px",
          background: "rgba(8, 8, 12, 0.6)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          border: "0.5px solid rgba(0, 240, 255, 0.28)",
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

      <div
        className="relative w-full min-h-screen flex flex-col items-center"
        style={{
          paddingTop: "calc(env(safe-area-inset-top, 0px) + clamp(4rem, 8vh, 6rem))",
          paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + clamp(2rem, 5vh, 4rem))",
          paddingLeft: "clamp(1.2rem, 4vw, 3rem)",
          paddingRight: "clamp(1.2rem, 4vw, 3rem)",
        }}
      >
        {/* Header */}
        <div className="w-full flex flex-col items-center text-center gap-3 lg:gap-4 mb-8">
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
                fontSize: "clamp(0.5rem, 1.05vw, 0.58rem)",
                letterSpacing: "0.42em",
              }}
            >
              Mirada · 04 gestos · sin manos en pantalla
            </p>
            <span
              className="w-1 h-1 rounded-full bg-cyan"
              aria-hidden
              style={{ boxShadow: "0 0 8px rgba(0,240,255,0.7)" }}
            />
          </div>
          <h2
            id="gaze-tutorial-title"
            className="font-serif font-normal"
            style={{
              fontSize: "clamp(28px, 6.5vw, 56px)",
              lineHeight: "1.02",
              letterSpacing: "-0.025em",
              color: "#E8F2F0",
              maxWidth: "20ch",
              textShadow:
                "0 1px 0 rgba(0,0,0,0.5), 0 0 36px rgba(0,240,255,0.14)",
              opacity: visible ? 1 : 0,
              transform: visible ? "translateY(0)" : "translateY(12px)",
              transition: "opacity 600ms ease, transform 700ms cubic-bezier(0.16,1,0.3,1)",
              ...stagger(2),
            }}
          >
            Cuatro{" "}
            <em
              className="italic"
              style={{
                color: "#00F0FF",
                textShadow: "0 0 28px rgba(0,240,255,0.4)",
              }}
            >
              movimientos
            </em>
            .
          </h2>
        </div>

        {/* 4 cards · 2-col mobile · 4-col desktop */}
        <div className="w-full max-w-[1300px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-5 flex-1">
          <GestureCard
            num="01"
            label="Mueve la cabeza"
            action="Hacia abajo · siguiente módulo"
            stagger={stagger(3)}
            visible={visible}
            icon={<DownFlickIcon />}
          />
          <GestureCard
            num="02"
            label="Mueve la cabeza"
            action="Hacia arriba · módulo anterior"
            stagger={stagger(4)}
            visible={visible}
            icon={<UpFlickIcon />}
          />
          <GestureCard
            num="03"
            label="Mira a un lado"
            action="Cambia entre botones"
            stagger={stagger(5)}
            visible={visible}
            icon={<YawIcon />}
          />
          <GestureCard
            num="04"
            label="Pulgar arriba"
            action="Activa el botón"
            stagger={stagger(6)}
            visible={visible}
            icon={<ThumbsUpIcon />}
          />
        </div>

        {/* Continue button */}
        <button
          type="button"
          onClick={handleContinue}
          className="mt-8 group relative inline-flex items-center bg-transparent border-0 cursor-pointer"
          style={{
            gap: "1rem",
            padding: "0.9rem 1.4rem",
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(12px)",
            transition:
              "opacity 600ms ease, transform 700ms cubic-bezier(0.16,1,0.3,1)",
            ...stagger(7),
          }}
        >
          <span
            className="relative whitespace-nowrap font-mono uppercase font-semibold inline-flex"
            style={{
              fontSize: "clamp(14px, 2vw, 18px)",
              letterSpacing: "0.32em",
              color: "#E8F2F0",
              textShadow: "0 0 16px rgba(0,240,255,0.4)",
            }}
          >
            ENTRAR
          </span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-cyan transition-transform duration-500 group-hover:translate-x-1"
            style={{
              width: "20px",
              height: "20px",
              filter: "drop-shadow(0 0 8px rgba(0,240,255,0.4))",
            }}
            aria-hidden
          >
            <path d="M5 12h14M13 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}

interface CardProps {
  num: string;
  label: string;
  action: string;
  icon: React.ReactNode;
  stagger: React.CSSProperties;
  visible: boolean;
}

function GestureCard({ num, label, action, icon, stagger, visible }: CardProps) {
  return (
    <article
      className="relative flex flex-col items-center justify-between rounded-2xl overflow-visible"
      style={{
        padding: "clamp(1.6rem, 3vw, 2rem) clamp(1.2rem, 2.4vw, 1.6rem)",
        minHeight: "clamp(220px, 30vh, 280px)",
        background:
          "linear-gradient(180deg, rgba(22,22,30,0.78) 0%, rgba(8,8,12,0.94) 100%)",
        border: "0.5px solid rgba(0,240,255,0.22)",
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,0.04), 0 16px 48px rgba(0,0,0,0.5), 0 0 32px rgba(0,240,255,0.08)",
        backdropFilter: "blur(14px) saturate(1.15)",
        WebkitBackdropFilter: "blur(14px) saturate(1.15)",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(20px)",
        transition:
          "opacity 600ms ease, transform 700ms cubic-bezier(0.16,1,0.3,1)",
        ...stagger,
      }}
    >
      <CornerBrackets />
      <span
        className="absolute font-serif italic text-cyan font-normal pointer-events-none"
        style={{
          top: "clamp(0.7rem, 1.6vw, 1rem)",
          right: "clamp(0.9rem, 2vw, 1.3rem)",
          fontSize: "clamp(0.85rem, 1.6vw, 1.05rem)",
          lineHeight: "1",
          letterSpacing: "-0.02em",
          textShadow: "0 0 12px rgba(0,240,255,0.5)",
        }}
        aria-hidden
      >
        {num}
      </span>

      <div
        className="relative flex items-center justify-center mt-3"
        style={{
          width: "clamp(96px, 13vw, 124px)",
          height: "clamp(96px, 13vw, 124px)",
          perspective: "320px",
          transformStyle: "preserve-3d",
          filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.6)) drop-shadow(0 0 22px rgba(0,240,255,0.32))",
        }}
      >
        {icon}
      </div>

      <div className="relative flex flex-col items-center gap-2 mt-4 text-center">
        <h3
          className="font-serif italic font-normal text-bone"
          style={{
            fontSize: "clamp(20px, 3vw, 26px)",
            lineHeight: "1",
            letterSpacing: "-0.025em",
          }}
        >
          {label}
        </h3>
        <p
          className="font-mono uppercase text-bone-dim/85 font-medium"
          style={{
            fontSize: "clamp(0.5rem, 0.95vw, 0.55rem)",
            letterSpacing: "0.28em",
            lineHeight: "1.65",
          }}
        >
          {action}
        </p>
      </div>
    </article>
  );
}

function CornerBrackets() {
  const arm = "12px";
  const stroke = "1px";
  const color = "rgba(0,240,255,0.55)";
  const inset = "10px";
  return (
    <>
      {[
        ["top", "left", "Top", "Left"],
        ["top", "right", "Top", "Right"],
        ["bottom", "left", "Bottom", "Left"],
        ["bottom", "right", "Bottom", "Right"],
      ].map(([v, h, V, H]) => (
        <span
          key={`${v}${h}`}
          aria-hidden
          className="absolute pointer-events-none"
          style={{
            [v as string]: inset,
            [h as string]: inset,
            width: arm,
            height: arm,
            [`border${V}` as "borderTop"]: `${stroke} solid ${color}`,
            [`border${H}` as "borderLeft"]: `${stroke} solid ${color}`,
          }}
        />
      ))}
    </>
  );
}

/* ── Animated SVG icons · 3D frontal-face silhouettes + hand ───────────── */

/**
 * FrontalFace · viewing-camera silhouette with gradient-shaded skin to
 * suggest dimension. Composed of:
 *   - Skin layer    · radial gradient (cyan-pale highlight → cyan → deep teal)
 *   - Hair sweep    · deep teal arc on the crown
 *   - Eyebrows      · dark almond strokes
 *   - Eyes          · pale ellipses + iris circles (iris position is a prop)
 *   - Nose ridge    · highlight stroke on bridge + thin shadow on side
 *   - Mouth         · subtle cubic curve
 *   - Neck/torso    · darker base trapezoid
 *
 * The gradient IDs are namespaced (`gz-…`) to avoid collisions when multiple
 * faces render on the same page. Wrap the returned SVG in a parent that has
 * `perspective: 320px` to get true 3D rotation.
 */
function FrontalFace({
  irisX = 0,
  className,
  inlineStyle,
  uid,
}: {
  irisX?: number;
  className?: string;
  inlineStyle?: React.CSSProperties;
  uid: string;
}) {
  return (
    <svg
      viewBox="-50 -56 100 112"
      className={className}
      style={inlineStyle}
      aria-hidden
    >
      <defs>
        {/* Skin · cinematic chiaroscuro · light from upper-left */}
        <radialGradient
          id={`${uid}-skin`}
          cx="32%"
          cy="22%"
          r="78%"
          fx="28%"
          fy="18%"
        >
          <stop offset="0%" stopColor="#A0F0F0" stopOpacity="0.95" />
          <stop offset="35%" stopColor="#00F0FF" stopOpacity="0.88" />
          <stop offset="75%" stopColor="#16607A" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#031820" stopOpacity="0.98" />
        </radialGradient>
        {/* Subtle rim light · catches the right edge */}
        <linearGradient
          id={`${uid}-rim`}
          x1="100%"
          y1="0%"
          x2="60%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#A0F0F0" stopOpacity="0.55" />
          <stop offset="50%" stopColor="#A0F0F0" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#A0F0F0" stopOpacity="0" />
        </linearGradient>
        {/* Hair / shadow zones */}
        <linearGradient
          id={`${uid}-hair`}
          x1="0%"
          y1="0%"
          x2="0%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#031820" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#0A2838" stopOpacity="0.6" />
        </linearGradient>
        {/* Neck/torso */}
        <linearGradient
          id={`${uid}-torso`}
          x1="0%"
          y1="0%"
          x2="0%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#0A2838" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      {/* Shoulders · trapezoid base anchors the head visually */}
      <path
        fill={`url(#${uid}-torso)`}
        d="M -40 56 L -24 36 L -14 28 L 14 28 L 24 36 L 40 56 Z"
      />

      {/* Neck */}
      <path
        fill={`url(#${uid}-torso)`}
        d="M -10 28 L -10 36 L 10 36 L 10 28 Z"
      />

      {/* Face skin · the heart of the silhouette */}
      <path
        fill={`url(#${uid}-skin)`}
        d="
          M -22 -10
          C -22 -32, -10 -42, 0 -42
          C 10 -42, 22 -32, 22 -10
          L 22 -2
          C 22 8, 18 16, 13 22
          L 6 28
          L 0 30
          L -6 28
          L -13 22
          C -18 16, -22 8, -22 -2
          Z
        "
      />

      {/* Right-side rim highlight · cinematic lift */}
      <path
        fill={`url(#${uid}-rim)`}
        d="
          M -22 -10
          C -22 -32, -10 -42, 0 -42
          C 10 -42, 22 -32, 22 -10
          L 22 -2
          C 22 8, 18 16, 13 22
          L 6 28
          L 0 30
          L -6 28
          L -13 22
          C -18 16, -22 8, -22 -2
          Z
        "
        opacity="0.55"
      />

      {/* Hair · sweep across the crown · deep teal */}
      <path
        fill={`url(#${uid}-hair)`}
        d="
          M -22 -16
          C -22 -36, -10 -42, 0 -42
          C 10 -42, 22 -36, 22 -16
          C 22 -22, 18 -28, 13 -30
          C 6 -32, -6 -32, -13 -30
          C -18 -28, -22 -22, -22 -16
          Z
        "
      />

      {/* Brow bone shadow · soft band */}
      <path
        d="M -16 -14 Q 0 -10 16 -14"
        stroke="#031820"
        strokeWidth="1"
        opacity="0.35"
        fill="none"
        strokeLinecap="round"
      />

      {/* Eyebrows · darker arcs */}
      <path
        fill="#031820"
        opacity="0.85"
        d="M -15 -16 Q -11 -19 -6 -16 Q -10 -17 -15 -16 Z"
      />
      <path
        fill="#031820"
        opacity="0.85"
        d="M 6 -16 Q 11 -19 15 -16 Q 10 -17 6 -16 Z"
      />

      {/* Eye whites · soft cyan-pale */}
      <ellipse cx="-9" cy="-10" rx="3.6" ry="2.2" fill="#E8F2F0" opacity="0.92" />
      <ellipse cx="9" cy="-10" rx="3.6" ry="2.2" fill="#E8F2F0" opacity="0.92" />

      {/* Iris · slides horizontally for yaw */}
      <g transform={`translate(${irisX}, 0)`}>
        <circle cx="-9" cy="-10" r="1.6" fill="#031820" />
        <circle cx="9" cy="-10" r="1.6" fill="#031820" />
        {/* Catchlight */}
        <circle cx="-8.4" cy="-10.6" r="0.5" fill="#E8F2F0" opacity="0.7" />
        <circle cx="9.6" cy="-10.6" r="0.5" fill="#E8F2F0" opacity="0.7" />
      </g>

      {/* Nose · highlight on bridge + soft shadow on right side */}
      <path
        d="M 0 -8 L -1 0 L -2 4 L 2 6 L -1 8"
        stroke="#031820"
        strokeWidth="0.7"
        opacity="0.55"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M -1 -6 L -1 4"
        stroke="#A0F0F0"
        strokeWidth="0.6"
        opacity="0.5"
        fill="none"
        strokeLinecap="round"
      />

      {/* Mouth · subtle parted curve */}
      <path
        d="M -5 16 Q 0 18.5 5 16"
        stroke="#031820"
        strokeWidth="1.1"
        opacity="0.7"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M -3 16.6 Q 0 17 3 16.6"
        stroke="#A0F0F0"
        strokeWidth="0.6"
        opacity="0.35"
        fill="none"
        strokeLinecap="round"
      />

      {/* Chin shadow · subtle cleft */}
      <path
        d="M -2 24 Q 0 26 2 24"
        stroke="#031820"
        strokeWidth="0.7"
        opacity="0.4"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * DownFlickIcon · frontal face silhouette nodding down then back up.
 * The 3D pitch is achieved with CSS rotateX on the SVG, with parent perspective
 * (set on GestureCard's icon container at 320px). Chevron pulse beneath
 * confirms direction.
 */
function DownFlickIcon() {
  return (
    <div className="relative w-full h-full">
      <FrontalFace
        uid="gz-down"
        className="w-full h-full down-pitch"
        inlineStyle={{
          transformOrigin: "50% 78%",
        }}
      />
      <span
        aria-hidden
        className="absolute inset-x-0 flex justify-center items-end pointer-events-none down-arc"
        style={{
          bottom: "-2%",
          height: "22%",
        }}
      >
        <svg viewBox="0 0 32 16" className="h-full w-auto">
          <path
            d="M 4 4 Q 16 14 28 4"
            stroke="#A0F0F0"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d="M 12 6 L 16 10 L 20 6"
            stroke="#A0F0F0"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.95"
          />
        </svg>
      </span>
      <style jsx>{`
        :global(.down-pitch) {
          animation: down-pitch 2.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        :global(.down-arc) {
          animation: down-arc 2.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        @keyframes down-pitch {
          0%, 22%, 100% { transform: rotateX(0deg); }
          50% { transform: rotateX(38deg); }
          70% { transform: rotateX(0deg); }
        }
        @keyframes down-arc {
          0%, 22%, 75%, 100% { opacity: 0; transform: translateY(2px); }
          50%, 60% { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

/**
 * UpFlickIcon · frontal face nodding up then back. Chevron arc above.
 */
function UpFlickIcon() {
  return (
    <div className="relative w-full h-full">
      <FrontalFace
        uid="gz-up"
        className="w-full h-full up-pitch"
        inlineStyle={{
          transformOrigin: "50% 78%",
        }}
      />
      <span
        aria-hidden
        className="absolute inset-x-0 flex justify-center items-start pointer-events-none up-arc"
        style={{
          top: "-2%",
          height: "22%",
        }}
      >
        <svg viewBox="0 0 32 16" className="h-full w-auto">
          <path
            d="M 4 12 Q 16 2 28 12"
            stroke="#A0F0F0"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d="M 12 10 L 16 6 L 20 10"
            stroke="#A0F0F0"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.95"
          />
        </svg>
      </span>
      <style jsx>{`
        :global(.up-pitch) {
          animation: up-pitch 2.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        :global(.up-arc) {
          animation: up-arc 2.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        @keyframes up-pitch {
          0%, 22%, 100% { transform: rotateX(0deg); }
          50% { transform: rotateX(-38deg); }
          70% { transform: rotateX(0deg); }
        }
        @keyframes up-arc {
          0%, 22%, 75%, 100% { opacity: 0; transform: translateY(-2px); }
          50%, 60% { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

/**
 * YawIcon · frontal face turning left/right with combined rotateY and iris
 * shift to compound the perceptual yaw. Side guide arrows fade in on each
 * direction. The iris uses the FrontalFace `irisX` prop so the eyes track
 * the head in lockstep.
 */
function YawIcon() {
  const [irisX, setIrisX] = useState(0);

  // Drive iris position with a JS clock so it stays in phase with the CSS yaw
  // animation (3.2s · 25% right · 50% center · 75% left).
  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      const t = ((now - start) % 3200) / 3200; // 0..1
      const angle = t * Math.PI * 2;
      const x = Math.sin(angle) * 2.4;
      setIrisX(x);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="relative w-full h-full">
      <FrontalFace
        uid="gz-yaw"
        irisX={irisX}
        className="w-full h-full yaw-rotate"
        inlineStyle={{
          transformOrigin: "50% 50%",
        }}
      />
      {/* Side guide arrows · fade in on the corresponding beat */}
      <span
        aria-hidden
        className="absolute pointer-events-none yaw-arrow-r"
        style={{
          right: "-2%",
          top: "44%",
          width: "18%",
          height: "12%",
        }}
      >
        <svg viewBox="0 0 24 12" className="w-full h-full">
          <path d="M 2 6 L 20 6" stroke="#A0F0F0" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <path d="M 14 2 L 20 6 L 14 10" stroke="#A0F0F0" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span
        aria-hidden
        className="absolute pointer-events-none yaw-arrow-l"
        style={{
          left: "-2%",
          top: "44%",
          width: "18%",
          height: "12%",
        }}
      >
        <svg viewBox="0 0 24 12" className="w-full h-full">
          <path d="M 4 6 L 22 6" stroke="#A0F0F0" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <path d="M 10 2 L 4 6 L 10 10" stroke="#A0F0F0" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <style jsx>{`
        :global(.yaw-rotate) {
          animation: yaw-rotate 3.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        :global(.yaw-arrow-r) {
          animation: yaw-arrow-r 3.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        :global(.yaw-arrow-l) {
          animation: yaw-arrow-l 3.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        @keyframes yaw-rotate {
          0%, 100% { transform: rotateY(0deg); }
          25% { transform: rotateY(28deg); }
          50% { transform: rotateY(0deg); }
          75% { transform: rotateY(-28deg); }
        }
        @keyframes yaw-arrow-r {
          0%, 12% { opacity: 0; transform: translateX(0); }
          22%, 32% { opacity: 0.85; transform: translateX(2px); }
          45%, 100% { opacity: 0; transform: translateX(0); }
        }
        @keyframes yaw-arrow-l {
          0%, 62% { opacity: 0; transform: translateX(0); }
          72%, 82% { opacity: 0.85; transform: translateX(-2px); }
          95%, 100% { opacity: 0; transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}

/**
 * ThumbsUpIcon · realistic hand silhouette with closed fist + extended thumb,
 * gradient-shaded for 3D depth. Subtle rise + glow halo + spark on the
 * "press" beat.
 *
 * Construction:
 *   - Wrist + palm-front shape (gradient skin)
 *   - Closed fingers with knuckle separations (darker creases)
 *   - Thumb shaft with two phalanx joints visible
 *   - Thumbnail (lighter ellipse)
 *   - Cuff/sleeve at wrist
 *   - Halo glow behind thumb tip
 *   - Press sparks above tip
 */
function ThumbsUpIcon() {
  return (
    <div className="relative w-full h-full">
      {/* Halo glow · sits behind everything */}
      <span
        aria-hidden
        className="absolute pointer-events-none tu-halo"
        style={{
          left: "44%",
          top: "8%",
          width: "30%",
          height: "30%",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(0,240,255,0.55) 0%, rgba(0,240,255,0.18) 45%, transparent 70%)",
          filter: "blur(2px)",
        }}
      />

      <svg
        viewBox="-50 -56 100 112"
        className="w-full h-full tu-hand"
        aria-hidden
        style={{
          transformOrigin: "50% 90%",
        }}
      >
        <defs>
          <radialGradient id="tu-skin" cx="32%" cy="22%" r="80%" fx="28%" fy="18%">
            <stop offset="0%" stopColor="#A0F0F0" stopOpacity="0.95" />
            <stop offset="35%" stopColor="#00F0FF" stopOpacity="0.88" />
            <stop offset="75%" stopColor="#16607A" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#031820" stopOpacity="0.98" />
          </radialGradient>
          <linearGradient id="tu-rim" x1="100%" y1="0%" x2="60%" y2="100%">
            <stop offset="0%" stopColor="#A0F0F0" stopOpacity="0.5" />
            <stop offset="60%" stopColor="#A0F0F0" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#A0F0F0" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="tu-cuff" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0A2838" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {/* Cuff / sleeve at the wrist */}
        <path
          fill="url(#tu-cuff)"
          d="M -22 30 L -22 50 L 22 50 L 22 30 Z"
        />
        <path
          d="M -22 30 L 22 30"
          stroke="#031820"
          strokeWidth="0.8"
          opacity="0.6"
        />

        {/* Hand main silhouette · fist + extended thumb */}
        <path
          fill="url(#tu-skin)"
          d="
            M -18 30
            L -18 6
            C -18 -2, -10 -8, -2 -8
            L 4 -8
            C 8 -8, 10 -10, 10 -14
            L 10 -32
            C 10 -40, 18 -42, 22 -38
            C 26 -34, 26 -28, 24 -22
            L 22 -8
            C 22 -2, 20 4, 16 6
            L 12 6
            C 18 8, 22 12, 22 18
            L 22 26
            C 22 28, 21 30, 18 30
            Z
          "
        />

        {/* Rim highlight · catches the right edge for 3D feel */}
        <path
          fill="url(#tu-rim)"
          d="
            M -18 30
            L -18 6
            C -18 -2, -10 -8, -2 -8
            L 4 -8
            C 8 -8, 10 -10, 10 -14
            L 10 -32
            C 10 -40, 18 -42, 22 -38
            C 26 -34, 26 -28, 24 -22
            L 22 -8
            C 22 -2, 20 4, 16 6
            L 12 6
            C 18 8, 22 12, 22 18
            L 22 26
            C 22 28, 21 30, 18 30
            Z
          "
          opacity="0.6"
        />

        {/* Thumb-knuckle ridge · thin inner shadow */}
        <path
          d="M 10 -14 Q 14 -14 16 -10"
          stroke="#031820"
          strokeWidth="1"
          fill="none"
          opacity="0.55"
          strokeLinecap="round"
        />
        {/* Thumb mid-joint · subtle crease */}
        <path
          d="M 14 -24 Q 18 -24 22 -22"
          stroke="#031820"
          strokeWidth="0.7"
          fill="none"
          opacity="0.45"
          strokeLinecap="round"
        />
        {/* Thumbnail · highlight ellipse on tip */}
        <ellipse
          cx="20"
          cy="-36"
          rx="3"
          ry="4"
          fill="#A0F0F0"
          opacity="0.55"
        />
        <ellipse
          cx="20"
          cy="-36"
          rx="3"
          ry="4"
          fill="none"
          stroke="#031820"
          strokeWidth="0.5"
          opacity="0.4"
        />

        {/* Knuckle creases · 4 fingers folded under palm */}
        <path
          d="M -2 -4 Q 2 -2 6 -4"
          stroke="#031820"
          strokeWidth="0.7"
          fill="none"
          opacity="0.55"
          strokeLinecap="round"
        />
        <path
          d="M -4 4 Q 4 6 12 4"
          stroke="#031820"
          strokeWidth="0.8"
          fill="none"
          opacity="0.5"
          strokeLinecap="round"
        />
        <path
          d="M -4 14 Q 6 16 16 14"
          stroke="#031820"
          strokeWidth="0.7"
          fill="none"
          opacity="0.4"
          strokeLinecap="round"
        />
        <path
          d="M -4 22 Q 6 24 14 22"
          stroke="#031820"
          strokeWidth="0.6"
          fill="none"
          opacity="0.32"
          strokeLinecap="round"
        />

        {/* Palm-back highlight · vertical band hinting at metacarpal ridge */}
        <path
          d="M -8 -2 L -10 28"
          stroke="#A0F0F0"
          strokeWidth="0.6"
          opacity="0.25"
          fill="none"
          strokeLinecap="round"
        />
      </svg>

      {/* Press sparks above the thumb tip */}
      <span
        aria-hidden
        className="absolute pointer-events-none tu-spark"
        style={{
          left: "55%",
          top: "0%",
          width: "18%",
          height: "16%",
        }}
      >
        <svg viewBox="0 0 24 24" className="w-full h-full">
          <path d="M 12 4 L 12 14" stroke="#A0F0F0" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.8" />
          <path d="M 4 10 L 8 12" stroke="#A0F0F0" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.7" />
          <path d="M 20 10 L 16 12" stroke="#A0F0F0" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.7" />
        </svg>
      </span>

      <style jsx>{`
        :global(.tu-hand) {
          animation: tu-rise 1.8s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        :global(.tu-halo) {
          animation: tu-halo 1.8s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        :global(.tu-spark) {
          animation: tu-spark 1.8s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        @keyframes tu-rise {
          0%, 100% { transform: translateY(2px) rotate(-2deg); }
          50% { transform: translateY(-3px) rotate(2deg); }
        }
        @keyframes tu-halo {
          0%, 100% { opacity: 0.35; transform: scale(0.92); }
          50% { opacity: 0.85; transform: scale(1.18); }
        }
        @keyframes tu-spark {
          0%, 30%, 100% { opacity: 0; transform: translateY(2px); }
          50%, 65% { opacity: 0.85; transform: translateY(-2px); }
        }
      `}</style>
    </div>
  );
}
