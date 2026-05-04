"use client";

import Nav from "@/components/shared/Nav";
import BriefForm from "@/components/shared/BriefForm";
import Footer from "@/components/Footer";

/**
 * /executive · Executive Tech Setup · Concierge C-Level
 *
 * UX personality: VOID ULTRA-RESTRAINT · single column editorial · scarcity-coded
 * Scroll pattern: slow vertical scroll · most type-driven of all 5 verticales
 * Brand-coded with the calmest possible chrome · the luxury page IS the silence.
 *
 * Module sequence:
 *   1. Hero · void · single-line "Para quien ya no tiene tiempo."
 *   2. Invitation · single italic paragraph · max-w 50ch
 *   3. Servicios concierge · 4 lines (no cards · text-only restraint)
 *   4. Process · 3 stages numbered
 *   5. Application form (gated · scarcity copy)
 *   6. Footer (slimmer)
 */
export default function ExecutivePage() {
  return (
    <>
      <Nav />
      <main className="relative bg-void min-h-screen">
        {/* HERO · pure void · single line */}
        <section
          data-mirada-module
          data-mirada-title="Hero · void"
          className="relative w-full flex items-center justify-center"
          style={{
            minHeight: "100svh",
            paddingTop: "calc(env(safe-area-inset-top, 0px) + 4rem)",
            paddingLeft: "clamp(1.5rem, 6vw, 6rem)",
            paddingRight: "clamp(1.5rem, 6vw, 6rem)",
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
          {/* Subtle radial cyan ambient · barely there */}
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(0,240,255,0.05) 0%, transparent 55%)",
            }}
          />
          <div className="relative max-w-[1100px] mx-auto text-center flex flex-col gap-6 lg:gap-8 items-center">
            <p
              className="font-mono uppercase text-cyan font-medium tabular-nums"
              style={{
                fontSize: "clamp(0.5rem, 1.05vw, 0.58rem)",
                letterSpacing: "0.42em",
              }}
            >
              · 04 · Executive Tech Setup
            </p>
            <h1
              className="font-serif italic font-normal"
              style={{
                fontSize: "clamp(40px, 9.5vw, 112px)",
                lineHeight: "0.95",
                letterSpacing: "-0.035em",
                color: "#E8F2F0",
                maxWidth: "16ch",
                textShadow:
                  "0 1px 0 rgba(0,0,0,0.6), 0 0 48px rgba(0,240,255,0.12)",
              }}
            >
              Para quien ya{" "}
              <em className="not-italic" style={{ color: "#80E0E0" }}>
                no
              </em>{" "}
              tiene tiempo.
            </h1>
            <div
              aria-hidden
              style={{
                width: "min(100px, 20vw)",
                height: "1px",
                background:
                  "linear-gradient(90deg, transparent, rgba(0,240,255,0.6) 50%, transparent)",
              }}
            />
            <p
              className="font-sans font-light text-bone-dim italic max-w-[50ch] mx-auto"
              style={{
                fontSize: "clamp(15px, 1.7vw, 18px)",
                lineHeight: "1.6",
              }}
            >
              Configuración personalizada de flujos de IA para directores y CEOs.
              Acceso por aplicación. Onboarding privado. Discreción total.
            </p>
          </div>
        </section>

        {/* SERVICIOS CONCIERGE · text-only restraint · 4 lines */}
        <section
          data-mirada-module
          data-mirada-title="Concierge · 04 capacidades"
          className="relative w-full"
          style={{
            paddingTop: "clamp(4rem, 10vh, 8rem)",
            paddingBottom: "clamp(4rem, 10vh, 8rem)",
            paddingLeft: "clamp(1.5rem, 6vw, 6rem)",
            paddingRight: "clamp(1.5rem, 6vw, 6rem)",
          }}
        >
          <div className="max-w-[760px] mx-auto flex flex-col gap-10">
            <header className="text-center flex flex-col gap-3 items-center">
              <p
                className="font-mono uppercase text-cyan font-medium tabular-nums"
                style={{ fontSize: "0.55rem", letterSpacing: "0.42em" }}
              >
                · Concierge · 04 capacidades
              </p>
              <h2
                className="font-serif italic font-normal text-bone"
                style={{
                  fontSize: "clamp(26px, 4.6vw, 42px)",
                  lineHeight: "1.05",
                  letterSpacing: "-0.025em",
                }}
              >
                Lo que se diseña en privado.
              </h2>
            </header>
            <ul className="flex flex-col">
              {[
                ["Workflow personalization", "Cada flujo de IA · cada agente · cada automatización · diseñado para cómo TÚ trabajas."],
                ["Private LLM", "Modelos privados con tu data · sin que nada salga del dispositivo o del perímetro de tu empresa."],
                ["Executive briefings", "Sesiones 1:1 · cada 2 semanas · audit del estado del setup + nuevas capacidades."],
                ["Private rituals", "Setups de hardware · ergonomía · audio · ambiente · todo calibrado a tu rutina."],
              ].map(([t, b], i) => (
                <li
                  key={t}
                  className="flex items-start gap-5 py-7"
                  style={{
                    borderTop:
                      i === 0
                        ? "1px solid rgba(0,240,255,0.18)"
                        : "1px solid rgba(232,242,240,0.08)",
                    borderBottom:
                      i === 3 ? "1px solid rgba(0,240,255,0.18)" : "none",
                  }}
                >
                  <span
                    className="font-serif italic text-cyan font-normal shrink-0"
                    style={{
                      fontSize: "1rem",
                      letterSpacing: "-0.02em",
                      paddingTop: "0.3rem",
                      textShadow: "0 0 12px rgba(0,240,255,0.5)",
                    }}
                  >
                    0{i + 1}
                  </span>
                  <div className="flex flex-col gap-2">
                    <h3
                      className="font-serif italic font-normal text-bone"
                      style={{
                        fontSize: "clamp(22px, 3.2vw, 30px)",
                        letterSpacing: "-0.025em",
                        lineHeight: "1.05",
                      }}
                    >
                      {t}
                    </h3>
                    <p
                      className="font-sans font-light text-bone-dim"
                      style={{
                        fontSize: "clamp(14px, 1.5vw, 16px)",
                        lineHeight: "1.55",
                      }}
                    >
                      {b}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* APPLICATION GATED · scarcity-coded copy */}
        <section
          data-mirada-module
          data-mirada-title="Aplicación · gated"
          className="relative w-full"
          style={{
            paddingTop: "clamp(4rem, 10vh, 8rem)",
            paddingBottom: "clamp(4rem, 10vh, 8rem)",
            paddingLeft: "clamp(1.5rem, 6vw, 6rem)",
            paddingRight: "clamp(1.5rem, 6vw, 6rem)",
          }}
        >
          <div className="max-w-[760px] mx-auto flex flex-col gap-8">
            <header className="text-center flex flex-col gap-3 items-center">
              <p
                className="font-mono uppercase text-cyan font-medium tabular-nums"
                style={{ fontSize: "0.55rem", letterSpacing: "0.42em" }}
              >
                · Acceso · por aplicación
              </p>
              <h2
                className="font-serif italic font-normal text-bone"
                style={{
                  fontSize: "clamp(26px, 4.6vw, 42px)",
                  lineHeight: "1.05",
                  letterSpacing: "-0.025em",
                }}
              >
                Aplica para entrar.
              </h2>
              <p
                className="font-sans font-light text-bone-dim/85 italic max-w-[50ch] mx-auto"
                style={{
                  fontSize: "clamp(13px, 1.4vw, 15px)",
                  lineHeight: "1.55",
                  marginTop: "0.5rem",
                }}
              >
                Trabajamos con un máximo de 12 ejecutivos por trimestre.
                Respuesta en 48 horas si calzas con el cohort.
              </p>
            </header>
            <BriefForm
              vertical="executive"
              title=""
              description=""
              extraFields={[
                { key: "rol", label: "Rol", placeholder: "ej. CEO · COO · Director" },
                { key: "industria", label: "Industria", placeholder: "ej. fintech · luxury · healthcare" },
                { key: "stack_actual", label: "Stack actual", placeholder: "ej. Notion · ChatGPT Plus · Apple ecosystem" },
              ]}
            />
          </div>
        </section>

        <Footer />
      </main>
    </>
  );
}
