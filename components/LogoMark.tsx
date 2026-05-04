"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";

interface LogoMarkProps {
  size?: number;
  className?: string;
  pulse?: boolean;
  /** Static (no animation) for use in OG image / favicons */
  staticMode?: boolean;
}

/**
 * LogoMark · Víctor-IA obsidian sphere icon
 * Vector SVG · scales perfectly · uses brand tokens
 *
 * Composition:
 *   - Outer ring: thin cyan stroke (the "atmosphere")
 *   - Sphere body: radial gradient void → near-black with subtle iridescence
 *   - Top-left highlight: soft white blur (the spec light)
 *   - Magenta accent: subtle bottom-right glow
 *
 * Animation (when not staticMode):
 *   - Subtle scale pulse on the rim (signal "alive")
 *   - On hover (parent .group): rim brightens + scale 1.05
 */
export default function LogoMark({
  size = 28,
  className,
  pulse = true,
  staticMode = false,
}: LogoMarkProps) {
  // Unique gradient IDs per instance to avoid conflicts when multiple logos
  // are on the page (e.g., nav + loader + footer simultaneously).
  // Use React's useId for SSR-safe stable IDs (no hydration mismatch).
  const reactId = useId();
  const uid = `logo-${reactId.replace(/:/g, "")}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(
        "shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
        !staticMode && "group-hover:scale-110",
        className,
      )}
      aria-label="Víctor·IA logo"
      role="img"
    >
      <defs>
        {/* Sphere body · obsidian gradient */}
        <radialGradient id={`${uid}-core`} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#1A1B22" />
          <stop offset="40%" stopColor="#08080C" />
          <stop offset="100%" stopColor="#000000" />
        </radialGradient>

        {/* Cyan iridescent rim */}
        <radialGradient id={`${uid}-rim`} cx="50%" cy="50%" r="50%">
          <stop offset="78%" stopColor="rgba(0, 240, 255, 0)" />
          <stop offset="92%" stopColor="rgba(0, 240, 255, 0.75)" />
          <stop offset="98%" stopColor="rgba(0, 240, 255, 0.95)" />
          <stop offset="100%" stopColor="rgba(0, 240, 255, 0.4)" />
        </radialGradient>

        {/* Magenta accent · bottom-right edge */}
        <radialGradient id={`${uid}-accent`} cx="72%" cy="68%" r="35%">
          <stop offset="0%" stopColor="rgba(255, 46, 196, 0.55)" />
          <stop offset="100%" stopColor="rgba(255, 46, 196, 0)" />
        </radialGradient>

        {/* Top-left specular highlight */}
        <radialGradient id={`${uid}-highlight`} cx="32%" cy="28%" r="20%">
          <stop offset="0%" stopColor="rgba(245, 240, 229, 0.32)" />
          <stop offset="100%" stopColor="rgba(245, 240, 229, 0)" />
        </radialGradient>

        {/* Outer atmosphere ring · soft glow halo */}
        <radialGradient id={`${uid}-halo`} cx="50%" cy="50%" r="50%">
          <stop offset="65%" stopColor="rgba(0, 240, 255, 0)" />
          <stop offset="95%" stopColor="rgba(0, 240, 255, 0.18)" />
          <stop offset="100%" stopColor="rgba(0, 240, 255, 0)" />
        </radialGradient>
      </defs>

      {/* Outer halo (the atmosphere) */}
      <circle cx="32" cy="32" r="31" fill={`url(#${uid}-halo)`} />

      {/* Sphere body */}
      <circle cx="32" cy="32" r="26" fill={`url(#${uid}-core)`} />

      {/* Magenta bottom-right glow (under rim) */}
      <circle cx="32" cy="32" r="26" fill={`url(#${uid}-accent)`} />

      {/* Cyan rim */}
      <circle cx="32" cy="32" r="26" fill={`url(#${uid}-rim)`} />

      {/* Top-left specular */}
      <circle cx="32" cy="32" r="26" fill={`url(#${uid}-highlight)`} />

      {/* Subtle equator micro-line for depth (very faint) */}
      <ellipse
        cx="32"
        cy="32"
        rx="26"
        ry="6"
        fill="none"
        stroke="rgba(0, 240, 255, 0.08)"
        strokeWidth="0.5"
        transform="rotate(-12 32 32)"
      />

      {/* Pulse ring · only when pulse=true */}
      {pulse && !staticMode && (
        <circle
          cx="32"
          cy="32"
          r="27"
          fill="none"
          stroke="rgba(0, 240, 255, 0.4)"
          strokeWidth="0.6"
          style={{
            transformOrigin: "center",
            animation: "logo-pulse 3.2s cubic-bezier(0.65, 0, 0.35, 1) infinite",
          }}
        />
      )}
    </svg>
  );
}
