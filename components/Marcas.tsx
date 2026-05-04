"use client";

import { useEffect, useRef } from "react";

interface MarcaCardProps {
  tag: string;
  name: React.ReactNode;
  status: string;
  href?: string;
  coming?: boolean;
}

function MarcaCard({ tag, name, status, href, coming }: MarcaCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(hover: hover)").matches) return;

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * 100;
      const py = ((e.clientY - rect.top) / rect.height) * 100;
      el.style.setProperty("--card-mx", `${px}%`);
      el.style.setProperty("--card-my", `${py}%`);
    };
    el.addEventListener("mousemove", onMove);
    return () => el.removeEventListener("mousemove", onMove);
  }, []);

  const accent = coming ? "magenta" : "cyan";

  const inner = (
    <div
      ref={ref}
      className={`relative p-8 lg:p-10 rounded-2xl bg-gradient-to-b from-[rgba(20,20,28,.6)] to-[rgba(8,8,12,.9)] backdrop-blur-md border border-line transition-all duration-500 overflow-hidden min-h-[280px] flex flex-col justify-between gap-5 hover:-translate-y-1 ${coming ? "hover:border-magenta/40" : "hover:border-cyan/40"}`}
      data-cursor-text={coming ? "Soon" : "Visit"}
    >
      {/* Spotlight reveal */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-0 hover:opacity-100 group-hover:opacity-100 transition-opacity duration-400 pointer-events-none"
        style={{
          background: `radial-gradient(circle 220px at var(--card-mx,50%) var(--card-my,50%), color-mix(in srgb, var(--color-${accent}) 22%, transparent) 0%, transparent 60%)`,
        }}
      />

      <div className="relative z-10">
        <span className="font-mono text-[0.55rem] tracking-[0.32em] uppercase text-bone-dim font-medium">
          {tag}
        </span>
        <h3 className="mt-4 font-serif italic font-normal text-[clamp(32px,5vw,64px)] leading-[1] text-bone tracking-[-0.02em]">
          {name}
        </h3>
      </div>

      <div
        className={`relative z-10 flex items-center gap-2 font-mono text-[0.6rem] tracking-[0.26em] uppercase font-medium ${coming ? "text-magenta" : "text-cyan"}`}
      >
        <span
          className={`w-1.5 h-1.5 rounded-full ${coming ? "bg-magenta" : "bg-cyan"}`}
          style={{
            animation: "pulse-soft 2.6s ease-in-out infinite",
            boxShadow: `0 0 6px var(--color-${accent}-soft)`,
          }}
        />
        <span>{status}</span>
      </div>
    </div>
  );

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="group block">
        {inner}
      </a>
    );
  }
  return <div className="group">{inner}</div>;
}

export default function Marcas() {
  return (
    <section
      id="marcas"
      className="relative px-[clamp(1.2rem,5vw,3rem)] pt-24 pb-16 max-w-[1600px] mx-auto flex flex-col gap-8"
      data-section="03"
    >
      {/* Section header · mobile + desktop */}
      <div className="flex flex-col gap-3 lg:gap-4 max-w-[1100px]">
        <p className="font-mono text-[0.55rem] lg:text-[0.62rem] tracking-[0.32em] lg:tracking-[0.34em] uppercase text-bone-dim font-medium">
          03 / Portfolio · <span className="text-cyan">02 marcas</span>
        </p>
        <h2
          className="font-serif italic font-normal text-[clamp(40px,9vw,96px)] leading-[0.95] tracking-[-0.03em] text-bone"
          style={{ fontVariationSettings: '"opsz" 144, "SOFT" 0' }}
        >
          Pasa el cursor para <em className="text-cyan italic">revelar</em>.
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6 max-w-[1200px]">
        <MarcaCard
          tag="Brand training · Live"
          name="Influence IA"
          status="victor-ia.com.mx →"
          href="https://victor-ia.com.mx"
        />
        <MarcaCard
          tag="Digital architecture · Q3 2026"
          name={
            <>
              Intelligence
              <br />
              Architecture
            </>
          }
          status="Coming Q3 2026"
          coming
        />
      </div>
    </section>
  );
}
