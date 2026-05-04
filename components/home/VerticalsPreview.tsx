"use client";

import Link from "next/link";

/**
 * VerticalsPreview · 5-tile preview module rendered AT THE END of the home
 * scroll. Lives BELOW the medusa scroll experience (after SUMÉRGETE / tutorial).
 * Each tile is the gateway to a vertical's micro-site with its own UX.
 *
 * Brand-coded:
 *   - Corner brackets on each tile (technical signature)
 *   - Numbered badge italic Fraunces cyan
 *   - Hover: cyan halo + lift -4px + accent line under label slides
 *   - Mobile: vertical 1-col stack · Desktop: 5-col responsive (auto-fit)
 *
 * Note: this component sits inside the existing 350vh hero section as an
 * additional anchor below the medusa scroll runway. It does NOT compete with
 * the cinematic experience · it appears AFTER the user has chosen a mode in
 * the tutorial (or skipped it).
 */
const VERTICALS = [
  {
    href: "/arquitectura",
    num: "01",
    label: "Intelligence Architecture",
    summary: "Sistemas antes que estructuras.",
  },
  {
    href: "/cine",
    num: "02",
    label: "Cine & Commercials IA",
    summary: "Personajes que existen. Mundos que lo aparentan.",
  },
  {
    href: "/ecosistema",
    num: "03",
    label: "Ecosistema Víctor",
    summary: "Capacitación que se mide. Analítica que se entiende.",
  },
  {
    href: "/executive",
    num: "04",
    label: "Executive Tech Setup",
    summary: "Para quien ya no tiene tiempo.",
  },
  {
    href: "/ingenieria",
    num: "05",
    label: "Ingeniería & Automation",
    summary: "Infraestructura para flujos de IA.",
  },
];

export default function VerticalsPreview() {
  return (
    <section
      id="verticales"
      className="relative w-full"
      style={{
        paddingTop: "clamp(4rem, 12vh, 8rem)",
        paddingBottom: "clamp(4rem, 12vh, 8rem)",
        paddingLeft: "clamp(1.2rem, 5vw, 4rem)",
        paddingRight: "clamp(1.2rem, 5vw, 4rem)",
      }}
    >
      <div className="max-w-[1400px] mx-auto flex flex-col gap-8 lg:gap-12">
        {/* Header */}
        <header className="text-center flex flex-col items-center gap-3">
          <div className="flex items-center gap-3">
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
              05 verticales · elige por dónde
            </p>
            <span
              className="w-1 h-1 rounded-full bg-cyan"
              aria-hidden
              style={{ boxShadow: "0 0 8px rgba(0,240,255,0.7)" }}
            />
          </div>
          <h2
            className="font-serif font-normal"
            style={{
              fontSize: "clamp(32px, 6.8vw, 60px)",
              lineHeight: "1.02",
              letterSpacing: "-0.025em",
              color: "#E8F2F0",
              maxWidth: "20ch",
              textShadow:
                "0 1px 0 rgba(0,0,0,0.5), 0 0 36px rgba(0,240,255,0.12)",
            }}
          >
            Un studio.{" "}
            <em
              className="italic"
              style={{
                color: "#00F0FF",
                textShadow: "0 0 28px rgba(0,240,255,0.4)",
              }}
            >
              Cinco maneras
            </em>{" "}
            de construir.
          </h2>
          <div
            aria-hidden
            className="mt-2"
            style={{
              width: "min(120px, 25vw)",
              height: "1px",
              background:
                "linear-gradient(90deg, transparent 0%, rgba(0,240,255,0.6) 50%, transparent 100%)",
            }}
          />
        </header>

        {/* Tile grid · 1-col mobile · auto-fit desktop · stretches up to 5 col */}
        <div
          className="grid gap-3 md:gap-5"
          style={{
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          }}
        >
          {VERTICALS.map((v) => (
            <VerticalTile key={v.href} {...v} />
          ))}
        </div>
      </div>
    </section>
  );
}

interface TileProps {
  href: string;
  num: string;
  label: string;
  summary: string;
}

function VerticalTile({ href, num, label, summary }: TileProps) {
  return (
    <Link
      href={href}
      className="group relative flex flex-col justify-between rounded-2xl overflow-visible transition-all duration-500 hover:-translate-y-1 active:scale-[0.98]"
      style={{
        padding: "clamp(1.6rem, 3vw, 2.2rem) clamp(1.2rem, 2.4vw, 1.8rem)",
        minHeight: "clamp(220px, 28vh, 280px)",
        background:
          "linear-gradient(180deg, rgba(22,22,30,0.78) 0%, rgba(8,8,12,0.94) 100%)",
        border: "0.5px solid rgba(0,240,255,0.18)",
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,0.04), 0 12px 36px rgba(0,0,0,0.5), 0 0 28px rgba(0,240,255,0.08)",
        backdropFilter: "blur(14px) saturate(1.15)",
        WebkitBackdropFilter: "blur(14px) saturate(1.15)",
      }}
      data-cursor-text={label}
    >
      {/* Corner brackets · technical signature */}
      <CornerBrackets />

      {/* Hover halo */}
      <span
        aria-hidden
        className="absolute inset-0 pointer-events-none rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          boxShadow:
            "inset 0 0 0 1px rgba(0,240,255,0.5), 0 24px 72px rgba(0,240,255,0.2)",
        }}
      />

      {/* Top: numbered badge */}
      <span
        className="font-serif italic text-cyan font-normal pointer-events-none"
        style={{
          fontSize: "clamp(0.95rem, 1.7vw, 1.15rem)",
          lineHeight: "1",
          letterSpacing: "-0.02em",
          textShadow: "0 0 12px rgba(0,240,255,0.5)",
        }}
        aria-hidden
      >
        {num}
      </span>

      {/* Middle: label + summary */}
      <div className="flex flex-col gap-2 mt-auto">
        <h3
          className="relative font-serif italic font-normal text-bone group-hover:text-cyan transition-colors duration-500"
          style={{
            fontSize: "clamp(20px, 2.8vw, 26px)",
            lineHeight: "1.05",
            letterSpacing: "-0.025em",
            fontVariationSettings: '"opsz" 96, "SOFT" 0',
          }}
        >
          {label}
        </h3>
        <p
          className="relative font-mono uppercase text-bone-dim/85 font-medium"
          style={{
            fontSize: "clamp(0.5rem, 0.95vw, 0.55rem)",
            letterSpacing: "0.28em",
            lineHeight: "1.65",
          }}
        >
          {summary}
        </p>

        {/* Arrow · slides on hover */}
        <span
          className="relative inline-flex items-center gap-2 mt-3 font-mono uppercase tabular-nums font-medium text-cyan/80 group-hover:text-cyan transition-colors"
          style={{
            fontSize: "0.5rem",
            letterSpacing: "0.36em",
          }}
        >
          Entrar
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-transform duration-500 group-hover:translate-x-1"
            style={{ width: "10px", height: "10px" }}
            aria-hidden
          >
            <path d="M5 12h14M13 5l7 7-7 7" />
          </svg>
        </span>
      </div>
    </Link>
  );
}

function CornerBrackets() {
  const arm = "12px";
  const stroke = "1px";
  const color = "rgba(0,240,255,0.6)";
  const inset = "10px";
  const filter = "drop-shadow(0 0 4px rgba(0,240,255,0.4))";
  return (
    <>
      <span
        aria-hidden
        className="absolute pointer-events-none"
        style={{
          top: inset,
          left: inset,
          width: arm,
          height: arm,
          borderTop: `${stroke} solid ${color}`,
          borderLeft: `${stroke} solid ${color}`,
          filter,
        }}
      />
      <span
        aria-hidden
        className="absolute pointer-events-none"
        style={{
          top: inset,
          right: inset,
          width: arm,
          height: arm,
          borderTop: `${stroke} solid ${color}`,
          borderRight: `${stroke} solid ${color}`,
          filter,
        }}
      />
      <span
        aria-hidden
        className="absolute pointer-events-none"
        style={{
          bottom: inset,
          left: inset,
          width: arm,
          height: arm,
          borderBottom: `${stroke} solid ${color}`,
          borderLeft: `${stroke} solid ${color}`,
          filter,
        }}
      />
      <span
        aria-hidden
        className="absolute pointer-events-none"
        style={{
          bottom: inset,
          right: inset,
          width: arm,
          height: arm,
          borderBottom: `${stroke} solid ${color}`,
          borderRight: `${stroke} solid ${color}`,
          filter,
        }}
      />
    </>
  );
}
