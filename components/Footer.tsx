"use client";

import { useEffect, useRef } from "react";
import LogoMark from "./LogoMark";

function FollowingEyes() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(hover: hover)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const onMove = (e: MouseEvent) => {
      el.querySelectorAll<HTMLElement>(".eye").forEach((eye) => {
        const r = eye.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const ang = Math.atan2(dy, dx);
        const dist = Math.min(4, Math.sqrt(dx * dx + dy * dy) / 60);
        eye.style.setProperty("--eye-x", `${Math.cos(ang) * dist}px`);
        eye.style.setProperty("--eye-y", `${Math.sin(ang) * dist}px`);
      });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <div
      ref={ref}
      className="absolute top-6 right-[clamp(1.2rem,5vw,3rem)] flex gap-1.5 pointer-events-none"
      aria-hidden
    >
      <span className="eye relative w-5 h-5 rounded-full bg-bone">
        <span
          className="absolute top-1/2 left-1/2 w-2 h-2 rounded-full bg-void"
          style={{
            transform:
              "translate(calc(-50% + var(--eye-x, 0px)), calc(-50% + var(--eye-y, 0px)))",
            transition: "transform .15s linear",
          }}
        />
      </span>
      <span className="eye relative w-5 h-5 rounded-full bg-bone">
        <span
          className="absolute top-1/2 left-1/2 w-2 h-2 rounded-full bg-void"
          style={{
            transform:
              "translate(calc(-50% + var(--eye-x, 0px)), calc(-50% + var(--eye-y, 0px)))",
            transition: "transform .15s linear",
          }}
        />
      </span>
    </div>
  );
}

export default function Footer() {
  return (
    <footer
      id="footer"
      className="relative px-[clamp(1.2rem,5vw,3rem)] pt-24 pb-12 max-w-[1600px] mx-auto border-t border-line flex flex-col gap-12"
    >
      <FollowingEyes />

      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="self-start cursor-none transition-transform duration-300 hover:scale-110 active:scale-110 active:opacity-70"
        data-cursor-text="Top"
        aria-label="Top"
      >
        {/* Sphere mark only · no wordmark giant text */}
        <LogoMark size={120} pulse={true} />
      </button>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-6">
        <div className="flex flex-col gap-2">
          <span className="font-mono text-[0.55rem] tracking-[0.32em] uppercase text-bone-dim">
            Studio
          </span>
          <span className="text-[0.9rem] text-bone leading-relaxed">
            Playa del Carmen
            <br />
            <span className="text-bone-dim/85">Quintana Roo · México</span>
          </span>
        </div>
        <div className="flex flex-col gap-2">
          <span className="font-mono text-[0.55rem] tracking-[0.32em] uppercase text-bone-dim">
            Clientes
          </span>
          <span className="text-[0.9rem] text-bone leading-relaxed">
            CDMX · MTY · GDL
            <br />
            <span className="text-bone-dim/85">Miami · Madrid · NYC</span>
          </span>
        </div>
        <div className="flex flex-col gap-2">
          <span className="font-mono text-[0.55rem] tracking-[0.32em] uppercase text-bone-dim">
            Verticales
          </span>
          <div className="flex flex-col gap-1 text-[0.9rem]">
            {[
              ["/arquitectura", "Architecture"],
              ["/cine", "Cine & Commercials"],
              ["/ecosistema", "Ecosistema"],
              ["/executive", "Executive"],
              ["/ingenieria", "Ingeniería"],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="text-bone-dim/70 hover:text-cyan transition-colors duration-300"
              >
                {label}
              </a>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <span className="font-mono text-[0.55rem] tracking-[0.32em] uppercase text-bone-dim">
            Contacto
          </span>
          <span className="text-[0.9rem] leading-relaxed">
            <a
              href="mailto:hello@victor-ia.com.mx"
              className="text-cyan hover:opacity-70 transition-opacity break-all"
            >
              hello@victor-ia.com.mx
            </a>
            <br />
            <a
              href="https://wa.me/5219842353159"
              target="_blank"
              rel="noopener noreferrer"
              className="text-bone-dim/85 hover:text-cyan transition-colors"
            >
              WhatsApp ↗
            </a>
          </span>
        </div>
      </div>

      <div className="flex flex-wrap justify-between items-center gap-4 pt-6 border-t border-line font-mono text-[0.55rem] tracking-[0.28em] uppercase text-dim">
        <span className="flex-1 min-w-0 text-bone-dim/70">
          Made with · Higgsfield Cinema 3.0 · WebGL · Web Audio · Tone.js · ElevenLabs · GSAP · Lenis
        </span>
        <span>© 2026 VÍCTOR-IA · v3 INTERACTIVE</span>
      </div>
    </footer>
  );
}
