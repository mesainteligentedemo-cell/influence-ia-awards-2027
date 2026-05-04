"use client";

import Link from "next/link";

/**
 * Custom 404 · brand-coded · single statement
 */
export default function NotFound() {
  return (
    <main
      className="fixed inset-0 z-[1000] bg-void flex flex-col items-center justify-center text-center"
      style={{
        paddingLeft: "clamp(1.5rem, 5vw, 5rem)",
        paddingRight: "clamp(1.5rem, 5vw, 5rem)",
      }}
    >
      <div
        aria-hidden
        className="absolute top-0 inset-x-0"
        style={{
          height: "1px",
          background:
            "linear-gradient(90deg, transparent, rgba(0,240,255,0.55) 50%, transparent)",
        }}
      />
      <div
        aria-hidden
        className="absolute bottom-0 inset-x-0"
        style={{
          height: "1px",
          background:
            "linear-gradient(90deg, transparent, rgba(255,46,196,0.45) 50%, transparent)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(0,240,255,0.06) 0%, transparent 55%)",
        }}
      />
      <p
        className="relative font-mono uppercase text-cyan font-medium tabular-nums mb-6"
        style={{
          fontSize: "0.55rem",
          letterSpacing: "0.42em",
        }}
      >
        · 404 · void detectado ·
      </p>
      <h1
        className="relative font-serif italic font-normal mb-4"
        style={{
          fontSize: "clamp(48px, 12vw, 144px)",
          lineHeight: "0.95",
          letterSpacing: "-0.035em",
          color: "#E8F2F0",
          textShadow:
            "0 1px 0 rgba(0,0,0,0.6), 0 0 48px rgba(0,240,255,0.18)",
        }}
      >
        Aquí no hay nada.
      </h1>
      <p
        className="relative font-sans font-light text-bone-dim italic max-w-[42ch] mx-auto mb-10"
        style={{ fontSize: "clamp(14px, 1.5vw, 16px)", lineHeight: "1.55" }}
      >
        La ruta que buscas no existe · o ya no.
      </p>
      <Link
        href="/"
        className="relative inline-flex items-center gap-3 font-mono uppercase font-semibold text-bone hover:text-cyan transition-colors duration-300"
        style={{
          fontSize: "clamp(14px, 1.8vw, 17px)",
          letterSpacing: "0.32em",
          textShadow: "0 0 16px rgba(0,240,255,0.4)",
        }}
      >
        VOLVER AL INICIO
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            width: "16px",
            height: "16px",
            filter: "drop-shadow(0 0 8px rgba(0,240,255,0.4))",
          }}
          aria-hidden
        >
          <path d="M5 12h14M13 5l7 7-7 7" />
        </svg>
      </Link>
    </main>
  );
}
