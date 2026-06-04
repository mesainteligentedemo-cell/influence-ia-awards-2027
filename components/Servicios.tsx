"use client";

import { useEffect, useRef } from "react";

interface ServicioCardProps {
  num: string;
  name: string;
  desc: string;
  size?: "sm" | "lg" | "xl";
  featured?: boolean;
  demoLabel: string;
}

function ServicioCard({ num, name, desc, size = "sm", featured, demoLabel }: ServicioCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const tx = useRef(0);
  const ty = useRef(0);
  const cx = useRef(0);
  const cy = useRef(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(hover: hover)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      tx.current = (py - 0.5) * -8;
      ty.current = (px - 0.5) * 8;
      el.style.setProperty("--card-mx", `${px * 100}%`);
      el.style.setProperty("--card-my", `${py * 100}%`);
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(() => {
          rafRef.current = null;
          cx.current += (tx.current - cx.current) * 0.18;
          cy.current += (ty.current - cy.current) * 0.18;
          el.style.transform = `perspective(1000px) rotateX(${cx.current}deg) rotateY(${cy.current}deg)`;
        });
      }
    };

    const onLeave = () => {
      tx.current = 0;
      ty.current = 0;
      cx.current = 0;
      cy.current = 0;
      el.style.transform = "";
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const sizeClass =
    size === "xl"
      ? "col-span-2 lg:col-span-2 lg:row-span-2"
      : size === "lg"
        ? "col-span-2 lg:col-span-2"
        : "";

  return (
    <article
      ref={ref}
      className={`srv-card group relative p-5 lg:p-6 rounded-xl bg-gradient-to-b from-[rgba(20,20,28,.65)] to-[rgba(8,8,12,.85)] backdrop-blur-md border border-line transition-[border-color,box-shadow] duration-500 overflow-hidden flex flex-col gap-4 min-h-[160px] will-change-transform hover:border-cyan/40 hover:shadow-[0_20px_60px_rgba(0,240,255,.06)] ${sizeClass}`}
      data-cursor-text="Detail"
      data-featured={featured ? "true" : undefined}
      style={{ transformStyle: "preserve-3d" }}
    >
      {/* Glow follows mouse */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle 250px at var(--card-mx,50%) var(--card-my,50%), color-mix(in srgb, var(--color-cyan) 18%, transparent) 0%, transparent 70%)",
        }}
      />

      {/* Featured beam border */}
      {featured && (
        <div
          aria-hidden
          className="absolute inset-[-1px] rounded-xl pointer-events-none opacity-60"
          style={{
            background:
              "conic-gradient(from var(--beam-angle, 0deg), transparent 0deg, var(--color-cyan) 60deg, var(--color-magenta) 120deg, transparent 180deg)",
            WebkitMask:
              "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
            mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            maskComposite: "exclude",
            padding: "1px",
            animation: "beam-rotate 6s linear infinite",
          }}
        />
      )}

      <div className="relative z-10 flex flex-col gap-2">
        <span className="font-mono text-[0.55rem] tracking-[0.3em] uppercase text-cyan font-medium">
          {num}
        </span>
        <h3
          className={`font-serif italic font-normal leading-[1.05] text-bone tracking-[-0.015em] ${size === "xl" ? "text-[clamp(26px,3.4vw,44px)]" : "text-[clamp(20px,2.6vw,32px)]"}`}
        >
          {name}
        </h3>
      </div>

      <p className="relative z-10 font-sans text-sm leading-[1.45] text-bone-dim max-w-[32ch]">
        {desc}
      </p>

      <div className="relative z-10 mt-auto flex items-center gap-2 font-mono text-[0.55rem] tracking-[0.22em] uppercase text-dim">
        <span>{demoLabel}</span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-3.5 h-3.5 transition-transform duration-500 group-hover:translate-x-1 group-hover:text-cyan"
          aria-hidden
        >
          <path d="M5 12h14M13 5l7 7-7 7" />
        </svg>
      </div>
    </article>
  );
}

export default function Servicios() {
  return (
    <section
      id="servicios"
      className="relative px-[clamp(1.2rem,5vw,3rem)] pt-24 pb-16 max-w-[1600px] mx-auto flex flex-col gap-8"
      data-section="02"
    >
      {/* Section header · mobile + desktop */}
      <div className="flex flex-col gap-3 lg:gap-4 max-w-[1100px]">
        <p className="font-mono text-[0.55rem] lg:text-[0.62rem] tracking-[0.32em] lg:tracking-[0.34em] uppercase text-bone-dim font-medium">
          02 / Capacidades · <span className="text-cyan">08 demos diferentes</span>
        </p>
        <h2
          className="font-serif italic font-normal text-[clamp(40px,9vw,96px)] leading-[0.95] tracking-[-0.03em] text-bone"
          style={{ fontVariationSettings: '"opsz" 144, "SOFT" 0' }}
        >
          Cada card responde <em className="text-cyan italic">distinto</em>.
        </h2>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 lg:gap-4 auto-rows-[minmax(160px,auto)]">
        <ServicioCard
          num="/01"
          name="AI Agents que cierran ventas mientras duermes."
          desc="Agentes conversacionales con memoria persistente. Califican leads, agendan calls, integran HubSpot/Salesforce."
          size="xl"
          featured
          demoLabel="3D tilt + border-beam"
        />
        <ServicioCard
          num="/02"
          name="Automation"
          desc="Workflows backend custom, integraciones API, sincronización de tools."
          demoLabel="glow-follow"
        />
        <ServicioCard
          num="/03"
          name="Immersive Web"
          desc="WebGL, R3F, scroll-driven canvas, sound design integrado."
          demoLabel="3D tilt"
        />
        <ServicioCard
          num="/04"
          name="AI Video · Higgsfield, Seedance, custom shaders."
          desc="Videos cinematográficos generados con IA + post-procesamiento profesional."
          size="lg"
          featured
          demoLabel="border-beam featured"
        />
        <ServicioCard
          num="/05"
          name="Custom Software"
          desc="Apps, dashboards, internal tools."
          demoLabel="3D tilt"
        />
        <ServicioCard
          num="/06"
          name="CRM Systems"
          desc="HubSpot, Salesforce, Notion implementados full-stack."
          demoLabel="glow-follow"
        />
        <ServicioCard
          num="/07"
          name="3D · Renders"
          desc="Visualización de producto, motion graphics, R3F interactivos."
          demoLabel="3D tilt"
        />
        <ServicioCard
          num="/08"
          name="Brand Training"
          desc="Víctor-IA · capacitación corporativa hands-on en IA."
          demoLabel="glow-follow"
        />
      </div>
    </section>
  );
}
