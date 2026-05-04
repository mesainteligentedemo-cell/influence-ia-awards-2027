"use client";

import { useEffect, useState } from "react";

/**
 * Initial loader · slick minimalista futurista.
 *
 * No status text. No big slot-machine digits. Just:
 *   - The medusa frame 1 sphere as background (invisible transition)
 *   - A hairline progress line edge-to-edge near the bottom that fills 0 → 100%
 *     · cyan→magenta gradient · cyan glow that intensifies with progress
 *   - Tiny tabular percentage centered above the line
 *   - That's it. Apple-vault levels of restraint.
 *
 * Exit: chrome fades, sphere stays · invisible transition into the experience.
 */
export default function Loader({ onDone }: { onDone?: () => void }) {
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let mounted = true;
    let frame: number;
    const start = performance.now();
    const duration = 2600;

    const tick = (now: number) => {
      if (!mounted) return;
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 4);
      setPct(Math.round(eased * 100));

      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          if (!mounted) return;
          setDone(true);
          setTimeout(() => onDone?.(), 950);
        }, 200);
      }
    };

    frame = requestAnimationFrame(tick);

    return () => {
      mounted = false;
      cancelAnimationFrame(frame);
    };
  }, [onDone]);

  return (
    <div
      className="fixed inset-0 z-[1000] overflow-hidden"
      style={{
        background: "#000",
        opacity: done ? 0 : 1,
        transition: "opacity 950ms cubic-bezier(0.16,1,0.3,1)",
        pointerEvents: done ? "none" : "auto",
      }}
      aria-hidden={done}
      role="status"
      aria-label={`Cargando ${pct} por ciento`}
    >
      {/* THE SPHERE · same image as medusa video frame 1 → invisible transition */}
      <img
        src="/frames-vertical/frame-0001.webp"
        alt=""
        aria-hidden
        className="absolute inset-0 w-full h-full"
        style={{
          objectFit: "cover",
          objectPosition: "center",
        }}
      />

      {/* Hairline cyan top edge · brand signature */}
      <div
        aria-hidden
        className="absolute top-0 inset-x-0 pointer-events-none"
        style={{
          height: "1px",
          background:
            "linear-gradient(90deg, transparent 0%, rgba(0,240,255,0.55) 50%, transparent 100%)",
          opacity: done ? 0 : 1,
          transition: "opacity 800ms ease-out",
        }}
      />

      {/* Tiny percentage · tabular mono · above the progress line · single numeric anchor */}
      <div
        className="absolute font-mono tabular-nums text-bone font-light"
        style={{
          left: "50%",
          bottom: "calc(env(safe-area-inset-bottom, 0px) + 4.5vh)",
          transform: "translateX(-50%)",
          fontSize: "clamp(0.65rem, 1.3vw, 0.78rem)",
          letterSpacing: "0.32em",
          opacity: done ? 0 : 1,
          transition: "opacity 600ms ease-out",
          textShadow: "0 0 16px rgba(0,240,255,0.3)",
        }}
      >
        {String(pct).padStart(3, "0")}
      </div>

      {/* PROGRESS LINE · hairline edge-to-edge · cyan→magenta gradient · the only animation */}
      <div
        aria-hidden
        className="absolute pointer-events-none"
        style={{
          left: "0",
          right: "0",
          bottom: "calc(env(safe-area-inset-bottom, 0px) + 2vh)",
          height: "1px",
          background: "rgba(245,240,229,0.06)",
          opacity: done ? 0 : 1,
          transition: "opacity 700ms ease-out",
        }}
      >
        {/* The fill · cyan→magenta · grows from left to right with eased progress */}
        <div
          className="h-full"
          style={{
            width: `${pct}%`,
            background:
              "linear-gradient(90deg, rgba(0,240,255,0.95) 0%, rgba(0,240,255,1) 60%, rgba(255,46,196,0.9) 100%)",
            boxShadow: `0 0 ${4 + pct * 0.16}px rgba(0,240,255,${0.4 + pct * 0.004})`,
            transition: "width 200ms linear, box-shadow 400ms ease-out",
          }}
        />
        {/* Leading-edge dot · pulses · "head of the comet" · marks the active position */}
        <span
          aria-hidden
          className="absolute"
          style={{
            left: `calc(${pct}% - 3px)`,
            top: "-2.5px",
            width: "6px",
            height: "6px",
            borderRadius: "50%",
            background: "rgba(0,240,255,1)",
            boxShadow:
              "0 0 8px rgba(0,240,255,0.95), 0 0 24px rgba(0,240,255,0.5)",
            opacity: pct < 100 ? 1 : 0,
            transition: "left 200ms linear, opacity 400ms ease-out",
          }}
        />
      </div>
    </div>
  );
}
