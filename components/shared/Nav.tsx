"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Floating Nav · top-right pill with brand mark + 5 verticales dropdown.
 * Hidden on home (`/`) where the cinematic medusa runs full-bleed · shown on
 * every internal route. Persists across route changes via PageTransition.
 *
 * Brand-coded:
 *   - Glass-morphism dark surface · cyan hairline rim · backdrop-blur
 *   - Brand mark (sphere) on the left · routes back to `/`
 *   - Dropdown opens on click/focus · 5 routes + contacto
 *   - Active route gets cyan accent + filled dot
 *   - Mobile: full-width sheet from top with same content
 */
const ROUTES = [
  { href: "/arquitectura", label: "Intelligence Architecture", num: "01" },
  { href: "/cine", label: "Cine & Commercials IA", num: "02" },
  { href: "/ecosistema", label: "Ecosistema Víctor", num: "03" },
  { href: "/executive", label: "Executive Tech Setup", num: "04" },
  { href: "/ingenieria", label: "Ingeniería & Automation", num: "05" },
  { href: "/contacto", label: "Contacto", num: "—" },
];

export default function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isHome = pathname === "/";

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest("[data-nav-root]")) setOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [open]);

  if (isHome) return null; // Home runs immersive · no nav chrome

  return (
    <nav
      data-nav-root
      className="fixed z-[80] top-[calc(env(safe-area-inset-top,0px)+1rem)] right-[calc(env(safe-area-inset-right,0px)+1rem)] flex items-center gap-2"
    >
      {/* Brand mark · routes back to home */}
      <Link
        href="/"
        className="group relative flex items-center justify-center rounded-full transition-all duration-300 hover:scale-105 active:scale-95"
        style={{
          width: "44px",
          height: "44px",
          background: "rgba(8,8,12,0.6)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          border: "0.5px solid rgba(0,240,255,0.28)",
          boxShadow:
            "inset 0 1px 0 rgba(255,255,255,0.06), 0 4px 16px rgba(0,0,0,0.5), 0 0 24px rgba(0,240,255,0.12)",
        }}
        aria-label="Volver al inicio"
      >
        {/* Mini brand sphere */}
        <span
          aria-hidden
          className="block rounded-full"
          style={{
            width: "16px",
            height: "16px",
            background:
              "radial-gradient(circle at 35% 30%, rgba(0,240,255,0.85) 0%, rgba(0,32,48,1) 60%, #000 100%)",
            boxShadow: "0 0 8px rgba(0,240,255,0.5)",
          }}
        />
      </Link>

      {/* Routes dropdown trigger */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="group relative flex items-center gap-2 rounded-full transition-all duration-300 hover:scale-[1.02] active:scale-[0.97]"
        style={{
          padding: "0.85rem 1.1rem",
          minHeight: "44px",
          background: "rgba(8,8,12,0.6)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          border: "0.5px solid rgba(0,240,255,0.28)",
          boxShadow:
            "inset 0 1px 0 rgba(255,255,255,0.06), 0 4px 16px rgba(0,0,0,0.5), 0 0 24px rgba(0,240,255,0.12)",
        }}
        aria-expanded={open}
        aria-label="Menú de navegación"
      >
        <span
          className="font-mono uppercase tabular-nums text-cyan font-medium"
          style={{
            fontSize: "0.55rem",
            letterSpacing: "0.36em",
          }}
        >
          Menú
        </span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-bone-dim transition-transform duration-300"
          style={{
            width: "11px",
            height: "11px",
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
          }}
          aria-hidden
        >
          <path d="M7 13l5 5 5-5" />
        </svg>
      </button>

      {/* Dropdown panel */}
      <div
        className="absolute right-0 overflow-hidden rounded-2xl pointer-events-none"
        style={{
          top: "calc(100% + 0.6rem)",
          width: "min(86vw, 360px)",
          background:
            "linear-gradient(180deg, rgba(22,22,30,0.92) 0%, rgba(8,8,12,0.96) 100%)",
          border: "0.5px solid rgba(0,240,255,0.22)",
          boxShadow:
            "inset 0 1px 0 rgba(255,255,255,0.04), 0 24px 80px rgba(0,0,0,0.7), 0 0 60px rgba(0,240,255,0.12)",
          backdropFilter: "blur(20px) saturate(1.1)",
          WebkitBackdropFilter: "blur(20px) saturate(1.1)",
          opacity: open ? 1 : 0,
          transform: open ? "translateY(0) scale(1)" : "translateY(-8px) scale(0.97)",
          transition:
            "opacity 350ms cubic-bezier(0.16,1,0.3,1), transform 400ms cubic-bezier(0.16,1,0.3,1)",
          pointerEvents: open ? "auto" : "none",
        }}
        role="menu"
      >
        {/* Hairline cyan top edge */}
        <div
          aria-hidden
          className="absolute top-0 inset-x-0 pointer-events-none"
          style={{
            height: "1px",
            background:
              "linear-gradient(90deg, transparent, rgba(0,240,255,0.6) 50%, transparent)",
          }}
        />
        <ul className="py-2">
          {ROUTES.map((r) => {
            const active = pathname === r.href;
            return (
              <li key={r.href}>
                <Link
                  href={r.href}
                  onClick={() => setOpen(false)}
                  className="group flex items-center gap-3 px-5 py-3.5 min-h-[44px] transition-colors duration-300"
                  style={{
                    color: active ? "#00F0FF" : "#E8F2F0",
                  }}
                  role="menuitem"
                >
                  <span
                    className="font-mono uppercase tabular-nums font-medium opacity-60"
                    style={{
                      fontSize: "0.5rem",
                      letterSpacing: "0.32em",
                      width: "1.5rem",
                    }}
                  >
                    {r.num}
                  </span>
                  <span
                    className="font-serif italic font-normal flex-1"
                    style={{
                      fontSize: "1rem",
                      letterSpacing: "-0.015em",
                      lineHeight: "1.2",
                    }}
                  >
                    {r.label}
                  </span>
                  {active && (
                    <span
                      aria-hidden
                      className="rounded-full bg-cyan"
                      style={{
                        width: "5px",
                        height: "5px",
                        boxShadow: "0 0 8px rgba(0,240,255,0.7)",
                      }}
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
