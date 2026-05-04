"use client";

import { type RefObject, useEffect, useRef } from "react";

interface Props {
  videoRef: RefObject<HTMLVideoElement | null>;
  moduleIndex: number;
  moduleCount: number;
  faceVisible: boolean;
  onClickMode: () => void;
}

/**
 * GazeHUD · top-left card · live cam preview + module counter + status.
 * Click → opens ExperienceTutorial again to switch modes.
 *
 * Camera frame mirrored from the hidden video element via canvas pipe.
 */
export default function GazeHUD({
  videoRef,
  moduleIndex,
  moduleCount,
  faceVisible,
  onClickMode,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Pipe video → mini canvas at ~10fps to keep CPU light
  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf: number;
    let lastDraw = 0;
    const draw = (t: number) => {
      if (t - lastDraw > 100 && video.readyState >= 2) {
        ctx.save();
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1); // mirror
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        ctx.restore();
        lastDraw = t;
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [videoRef]);

  return (
    <button
      type="button"
      onClick={onClickMode}
      className="fixed z-[800] flex items-center gap-3 rounded-2xl group transition-transform duration-300 hover:scale-[1.02] active:scale-[0.98]"
      style={{
        top: "calc(env(safe-area-inset-top, 0px) + 1rem)",
        left: "calc(env(safe-area-inset-left, 0px) + 1rem)",
        padding: "0.75rem 1rem",
        background: "rgba(8, 8, 12, 0.65)",
        backdropFilter: "blur(12px) saturate(1.1)",
        WebkitBackdropFilter: "blur(12px) saturate(1.1)",
        border: "0.5px solid rgba(0, 240, 255, 0.28)",
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,0.06), 0 4px 16px rgba(0,0,0,0.4), 0 0 24px rgba(0,240,255,0.12)",
      }}
      aria-label="Cambiar modo · MIRADA activo"
    >
      {/* Mini cam preview */}
      <canvas
        ref={canvasRef}
        width={56}
        height={56}
        className="rounded-lg"
        style={{
          border: "0.5px solid",
          borderColor: faceVisible
            ? "rgba(0,240,255,0.6)"
            : "rgba(255,46,196,0.4)",
          background: "rgba(0,0,0,0.8)",
          boxShadow: faceVisible
            ? "0 0 8px rgba(0,240,255,0.4)"
            : "0 0 6px rgba(255,46,196,0.3)",
          transition: "border-color 300ms ease, box-shadow 300ms ease",
        }}
      />
      <div className="flex flex-col gap-1.5 items-start">
        <span
          className="font-mono uppercase tabular-nums text-cyan font-medium whitespace-nowrap"
          style={{
            fontSize: "0.5rem",
            letterSpacing: "0.34em",
          }}
        >
          · MIRADA · {faceVisible ? "OK" : "no te veo"}
        </span>
        <span
          className="font-mono uppercase tabular-nums text-bone-dim/85 font-medium whitespace-nowrap"
          style={{
            fontSize: "0.46rem",
            letterSpacing: "0.32em",
          }}
        >
          módulo {String(moduleIndex + 1).padStart(2, "0")} / {String(moduleCount).padStart(2, "0")}
        </span>
        {/* Module dots */}
        <div className="flex gap-1 mt-0.5">
          {Array.from({ length: moduleCount }).map((_, i) => (
            <span
              key={i}
              aria-hidden
              style={{
                width: i === moduleIndex ? "10px" : "4px",
                height: "1.5px",
                borderRadius: "1px",
                background:
                  i === moduleIndex
                    ? "rgba(0,240,255,0.95)"
                    : i < moduleIndex
                      ? "rgba(0,240,255,0.45)"
                      : "rgba(245,240,229,0.18)",
                boxShadow:
                  i === moduleIndex ? "0 0 4px rgba(0,240,255,0.6)" : "none",
                transition: "all 300ms ease",
              }}
            />
          ))}
        </div>
      </div>
    </button>
  );
}
