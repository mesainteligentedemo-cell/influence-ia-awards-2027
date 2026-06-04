"use client";

import Link from "next/link";

const CDN = "https://d8j0ntlcm91z4.cloudfront.net/user_2xDKzgUHSbZ2WsUfnTEP222ovTJ";

const VERTICALS = [
  {
    href: "/arquitectura",
    num: "01",
    label: "Intelligence\nArchitecture",
    summary: "Sistemas antes que estructuras.",
    img: `${CDN}/hf_20260505_070945_541f61c7-e2ae-4e57-bc6c-6be164922e32_min.webp`,
    imgPos: "center center",
  },
  {
    href: "/cine",
    num: "02",
    label: "Cine &\nCommercials IA",
    summary: "Personajes que existen. Mundos que lo aparentan.",
    img: `${CDN}/hf_20260505_070559_4f6940f7-8f90-482e-be0e-f02cec3a222c_min.webp`,
    imgPos: "center 30%",
  },
  {
    href: "/ecosistema",
    num: "03",
    label: "Ecosistema\nVíctor",
    summary: "Capacitación que se mide. Analítica que se entiende.",
    img: `${CDN}/hf_20260505_070713_294bd184-03a1-4153-a88f-8f29e7ae1a01_min.webp`,
    imgPos: "center center",
  },
  {
    href: "/executive",
    num: "04",
    label: "Executive\nTech Setup",
    summary: "Para quien ya no tiene tiempo.",
    img: `${CDN}/hf_20260505_070602_5ed1f654-bce5-46a7-81d0-1f5242b43192_min.webp`,
    imgPos: "center top",
  },
  {
    href: "/ingenieria",
    num: "05",
    label: "Ingeniería &\nAutomation",
    summary: "Infraestructura para flujos de IA.",
    img: `${CDN}/hf_20260505_070708_28ba3fa9-b702-4f2d-9c92-11af31076487_min.webp`,
    imgPos: "center center",
  },
];

export default function VerticalsPreview() {
  return (
    <section
      id="verticales"
      className="relative w-full bg-void"
      style={{
        paddingTop: "clamp(5rem, 12vh, 9rem)",
        paddingBottom: "clamp(5rem, 12vh, 9rem)",
        paddingLeft: "clamp(1.2rem, 5vw, 5rem)",
        paddingRight: "clamp(1.2rem, 5vw, 5rem)",
      }}
    >
      <div className="max-w-[1440px] mx-auto flex flex-col gap-10 lg:gap-14">
        {/* Header */}
        <header className="flex flex-col gap-4">
          <p
            className="font-mono uppercase text-white/30"
            style={{ fontSize: "0.6rem", letterSpacing: "0.42em" }}
          >
            Cinco disciplinas · un studio
          </p>
          <h2
            className="font-serif italic text-white"
            style={{
              fontSize: "clamp(36px, 5.5vw, 72px)",
              lineHeight: 0.95,
              letterSpacing: "-0.03em",
              fontVariationSettings: '"opsz" 96, "SOFT" 0',
              maxWidth: "18ch",
            }}
          >
            Un studio.{" "}
            <em style={{ color: "rgba(255,255,255,0.45)" }}>
              Cinco maneras
            </em>{" "}
            de construir.
          </h2>
          {/* Hairline */}
          <div
            aria-hidden
            style={{
              width: "clamp(48px, 8vw, 80px)",
              height: "1px",
              background: "rgba(255,255,255,0.25)",
              marginTop: "0.5rem",
            }}
          />
        </header>

        {/* Grid */}
        <div
          className="grid gap-[1px]"
          style={{
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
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
  img: string;
  imgPos: string;
}

function VerticalTile({ href, num, label, summary, img, imgPos }: TileProps) {
  return (
    <Link
      href={href}
      className="group relative flex flex-col justify-end overflow-hidden"
      style={{
        minHeight: "clamp(320px, 42vh, 520px)",
        borderRadius: 0,
        outline: "1px solid rgba(255,255,255,0.06)",
      }}
      data-cursor-text={label.replace("\n", " ")}
    >
      {/* Full-bleed image */}
      <div
        aria-hidden
        className="absolute inset-0 transition-transform duration-[1000ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
        style={{
          backgroundImage: `url(${img})`,
          backgroundSize: "cover",
          backgroundPosition: imgPos,
          filter: "grayscale(1) contrast(1.05)",
        }}
      />

      {/* Gradient overlay — bottom up */}
      <div
        aria-hidden
        className="absolute inset-0 transition-opacity duration-700 group-hover:opacity-90"
        style={{
          background:
            "linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.55) 50%, rgba(0,0,0,0.1) 100%)",
        }}
      />

      {/* 1px white border on hover */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.4)" }}
      />

      {/* Content */}
      <div
        className="relative flex flex-col gap-3"
        style={{ padding: "clamp(1.4rem, 2.5vw, 2rem)" }}
      >
        <span
          className="font-mono text-white/35 tabular-nums"
          style={{ fontSize: "0.62rem", letterSpacing: "0.25em" }}
        >
          {num}
        </span>
        <h3
          className="font-serif italic text-white font-normal"
          style={{
            fontSize: "clamp(20px, 2.2vw, 28px)",
            lineHeight: 1.05,
            letterSpacing: "-0.025em",
            fontVariationSettings: '"opsz" 72, "SOFT" 0',
            whiteSpace: "pre-line",
          }}
        >
          {label}
        </h3>
        <p
          className="font-mono text-white/45 uppercase"
          style={{
            fontSize: "0.6rem",
            letterSpacing: "0.2em",
            lineHeight: 1.6,
          }}
        >
          {summary}
        </p>
        {/* Arrow */}
        <span
          className="flex items-center gap-2 font-mono uppercase text-white/50 group-hover:text-white transition-colors duration-500 mt-1"
          style={{ fontSize: "0.58rem", letterSpacing: "0.3em" }}
        >
          Entrar
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-transform duration-500 group-hover:translate-x-1.5"
            style={{ width: "9px", height: "9px" }}
            aria-hidden
          >
            <path d="M5 12h14M13 5l7 7-7 7" />
          </svg>
        </span>
      </div>
    </Link>
  );
}