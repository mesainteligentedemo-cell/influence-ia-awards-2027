"use client";

import { useEffect, useState } from "react";

export type FeedbackKind = "next" | "prev" | "left" | "right" | "click";

const LABELS: Record<FeedbackKind, string> = {
  next: "↓ SIGUIENTE",
  prev: "↑ ANTERIOR",
  left: "← ENFOQUE",
  right: "→ ENFOQUE",
  click: "👍 CLICK",
};

interface Props {
  kind: FeedbackKind;
}

/**
 * GestureFeedback · brief overlay flash when a gesture is detected.
 * Shows for ~700ms then auto-fades. Position depends on kind:
 *   - next: bottom edge cyan flash
 *   - prev: top edge cyan flash
 *   - left/right: left/right edge cyan flash
 *   - click: full-screen brief cyan ripple from center
 */
export default function GestureFeedback({ kind }: Props) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    setVisible(true);
    const t = window.setTimeout(() => setVisible(false), 600);
    return () => window.clearTimeout(t);
  }, [kind]);

  const positionStyle: React.CSSProperties = (() => {
    switch (kind) {
      case "next":
        return {
          bottom: "20vh",
          left: "50%",
          transform: "translateX(-50%)",
        };
      case "prev":
        return {
          top: "20vh",
          left: "50%",
          transform: "translateX(-50%)",
        };
      case "left":
        return {
          left: "8vw",
          top: "50%",
          transform: "translateY(-50%)",
        };
      case "right":
        return {
          right: "8vw",
          top: "50%",
          transform: "translateY(-50%)",
        };
      case "click":
        return {
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
        };
    }
  })();

  return (
    <div
      className="fixed z-[890] pointer-events-none flex items-center justify-center"
      style={{
        ...positionStyle,
        opacity: visible ? 1 : 0,
        transition: "opacity 480ms cubic-bezier(0.16,1,0.3,1)",
        padding: "0.9rem 1.4rem",
        borderRadius: "9999px",
        background: "rgba(8,8,12,0.7)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        border: "0.5px solid rgba(0,240,255,0.55)",
        boxShadow: "0 0 32px rgba(0,240,255,0.4)",
      }}
      aria-hidden
    >
      <span
        className="font-mono uppercase tabular-nums font-medium text-cyan"
        style={{
          fontSize: "0.7rem",
          letterSpacing: "0.32em",
          textShadow: "0 0 16px rgba(0,240,255,0.7)",
        }}
      >
        {LABELS[kind]}
      </span>
    </div>
  );
}
