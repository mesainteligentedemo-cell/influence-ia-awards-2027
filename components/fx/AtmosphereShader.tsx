"use client";

import { MeshGradient } from "@paper-design/shaders-react";

/**
 * Atmospheric WebGL shader background · paper.design/shaders
 * License: PolyForm Shield 1.0.0 (agency-OK for client work)
 *
 * MeshGradient with brand colors at low opacity creates ambient depth
 * behind the frame-scrub video without competing with it.
 */
export function AtmosphereShader() {
  return (
    <div
      className="fixed inset-0 z-[1] pointer-events-none mix-blend-screen"
      style={{ opacity: 0.18 }}
      aria-hidden
    >
      <MeshGradient
        colors={["#000000", "#00F0FF", "#FF2EC4", "#000000"]}
        speed={0.18}
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
}
