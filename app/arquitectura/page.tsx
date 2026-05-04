"use client";

import Nav from "@/components/shared/Nav";
import BriefForm from "@/components/shared/BriefForm";
import Footer from "@/components/Footer";

/**
 * /arquitectura · Intelligence Architecture
 *
 * UX personality: BLUEPRINT TECHNICAL · trazos vectoriales · precise
 * Scroll pattern: vertical scroll with technical drawings revealing
 * Brand-coded with cyan blueprint lines and corner-bracket technical cards
 *
 * Module sequence:
 *   1. Hero plano-stripe reveal
 *   2. Manifesto: "Sistemas antes que estructuras."
 *   3. Process · 5 numbered steps with corner brackets
 *   4. Casos · ref0-grounded projects (placeholder until ref0 supplied)
 *   5. Brief intake form (n8n → HubSpot pipeline "arquitectura")
 *   6. Footer
 */
export default function ArquitecturaPage() {
  return (
    <>
      <Nav />
      <main className="relative bg-void min-h-screen">
        {/* HERO · blueprint stripe reveal */}
        <section
          data-mirada-module
          data-mirada-title="Hero"
          className="relative w-full"
          style={{
            minHeight: "100svh",
            paddingTop: "calc(env(safe-area-inset-top, 0px) + 8rem)",
            paddingBottom: "4rem",
            paddingLeft: "clamp(1.5rem, 5vw, 5rem)",
            paddingRight: "clamp(1.5rem, 5vw, 5rem)",
          }}
        >
          {/* Blueprint grid background · subtle technical lines */}
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage:
                "linear-gradient(rgba(0,240,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,240,255,0.04) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
              maskImage:
                "radial-gradient(ellipse at center, black 30%, transparent 70%)",
              WebkitMaskImage:
                "radial-gradient(ellipse at center, black 30%, transparent 70%)",
            }}
          />
          {/* Hairline cyan top · brand */}
          <div
            aria-hidden
            className="absolute top-0 inset-x-0 pointer-events-none"
            style={{
              height: "1px",
              background:
                "linear-gradient(90deg, transparent, rgba(0,240,255,0.55) 50%, transparent)",
            }}
          />

          <div className="relative max-w-[1200px] mx-auto flex flex-col gap-6 lg:gap-8">
            <p
              className="font-mono uppercase text-cyan font-medium tabular-nums"
              style={{
                fontSize: "clamp(0.5rem, 1.05vw, 0.58rem)",
                letterSpacing: "0.42em",
              }}
            >
              · 01 · Intelligence Architecture
            </p>
            <h1
              className="font-serif font-normal"
              style={{
                fontSize: "clamp(40px, 9vw, 96px)",
                lineHeight: "0.98",
                letterSpacing: "-0.03em",
                color: "#E8F2F0",
                maxWidth: "16ch",
                textShadow:
                  "0 1px 0 rgba(0,0,0,0.5), 0 0 36px rgba(0,240,255,0.12)",
              }}
            >
              Sistemas{" "}
              <em
                className="italic"
                style={{
                  color: "#00F0FF",
                  textShadow: "0 0 28px rgba(0,240,255,0.4)",
                }}
              >
                antes
              </em>{" "}
              que estructuras.
            </h1>
            <p
              className="font-sans font-light text-bone-dim max-w-[52ch]"
              style={{ fontSize: "clamp(15px, 1.7vw, 18px)", lineHeight: "1.6" }}
            >
              Diseñamos la arquitectura digital que tu organización va a habitar.
              Plano por plano. Sin inventos. Sin atajos.
            </p>
          </div>
        </section>

        {/* PROCESS · 5 steps with corner brackets */}
        <section
          data-mirada-module
          data-mirada-title="Proceso · 05 fases"
          className="relative w-full"
          style={{
            paddingTop: "clamp(4rem, 10vh, 8rem)",
            paddingBottom: "clamp(4rem, 10vh, 8rem)",
            paddingLeft: "clamp(1.5rem, 5vw, 5rem)",
            paddingRight: "clamp(1.5rem, 5vw, 5rem)",
          }}
        >
          <div className="max-w-[1200px] mx-auto flex flex-col gap-10">
            <header className="flex flex-col gap-3">
              <p
                className="font-mono uppercase text-cyan font-medium tabular-nums"
                style={{ fontSize: "0.55rem", letterSpacing: "0.42em" }}
              >
                · Proceso · 05 fases
              </p>
              <h2
                className="font-serif italic font-normal"
                style={{
                  fontSize: "clamp(28px, 5vw, 48px)",
                  lineHeight: "1.05",
                  letterSpacing: "-0.025em",
                  color: "#E8F2F0",
                }}
              >
                Cada plano se traza dos veces.
              </h2>
            </header>

            <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
              {[
                ["01", "Audit", "Levantamos lo que ya existe. Sin asumir."],
                ["02", "Plano", "Trazamos la arquitectura objetivo · ref0."],
                ["03", "Build", "Construimos por capas · sin saltar pasos."],
                ["04", "Stress", "Probamos al límite antes de declarar listo."],
                ["05", "Handoff", "Te entregamos la documentación completa."],
              ].map(([num, title, body]) => (
                <li
                  key={num}
                  className="relative rounded-2xl"
                  style={{
                    padding: "1.6rem 1.4rem",
                    minHeight: "180px",
                    background:
                      "linear-gradient(180deg, rgba(22,22,30,0.78), rgba(8,8,12,0.94))",
                    border: "0.5px solid rgba(0,240,255,0.18)",
                    boxShadow:
                      "inset 0 1px 0 rgba(255,255,255,0.04), 0 12px 36px rgba(0,0,0,0.5)",
                  }}
                >
                  <CornerBrackets />
                  <p
                    className="font-serif italic text-cyan font-normal mb-3"
                    style={{
                      fontSize: "1rem",
                      letterSpacing: "-0.02em",
                      textShadow: "0 0 12px rgba(0,240,255,0.5)",
                    }}
                  >
                    {num}
                  </p>
                  <h3
                    className="font-serif italic font-normal text-bone mb-2"
                    style={{ fontSize: "1.4rem", letterSpacing: "-0.02em" }}
                  >
                    {title}
                  </h3>
                  <p
                    className="font-mono uppercase text-bone-dim/80 font-medium"
                    style={{
                      fontSize: "0.5rem",
                      letterSpacing: "0.28em",
                      lineHeight: "1.65",
                    }}
                  >
                    {body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* CASOS placeholder · awaits ref0 file delivery */}
        <section
          data-mirada-module
          data-mirada-title="Casos · ref0"
          className="relative w-full"
          style={{
            paddingTop: "clamp(3rem, 8vh, 6rem)",
            paddingBottom: "clamp(3rem, 8vh, 6rem)",
            paddingLeft: "clamp(1.5rem, 5vw, 5rem)",
            paddingRight: "clamp(1.5rem, 5vw, 5rem)",
          }}
        >
          <div className="max-w-[1200px] mx-auto text-center">
            <p
              className="font-mono uppercase text-cyan/60 font-medium tabular-nums"
              style={{
                fontSize: "0.5rem",
                letterSpacing: "0.42em",
                marginBottom: "1.4rem",
              }}
            >
              · Casos · ref0 pendiente ·
            </p>
            <p
              className="font-sans font-light text-bone-dim/70 italic max-w-[52ch] mx-auto"
              style={{ fontSize: "clamp(13px, 1.4vw, 15px)", lineHeight: "1.55" }}
            >
              Los casos se montan a partir del plano ref0 original. Drop el
              archivo en{" "}
              <code className="text-cyan/70">/public/ref0/</code> y se renderiza
              aquí · sin inventar muebles, plantas ni estructuras.
            </p>
          </div>
        </section>

        {/* BRIEF FORM · n8n → HubSpot "arquitectura" */}
        <section
          data-mirada-module
          data-mirada-title="Brief · iniciar"
          className="relative w-full"
          style={{
            paddingTop: "clamp(4rem, 10vh, 8rem)",
            paddingBottom: "clamp(4rem, 10vh, 8rem)",
            paddingLeft: "clamp(1.5rem, 5vw, 5rem)",
            paddingRight: "clamp(1.5rem, 5vw, 5rem)",
          }}
        >
          <BriefForm
            vertical="arquitectura"
            title="Empieza el plano."
            description="Dinos qué sistema quieres habitar y trazamos la primera versión."
            extraFields={[
              {
                key: "alcance",
                label: "Alcance estimado",
                placeholder: "ej. arquitectura completa · auditoría · plano específico",
              },
              {
                key: "vertical_origen",
                label: "Vertical / industria",
                placeholder: "ej. fintech · luxury real estate · healthcare",
              },
            ]}
          />
        </section>

        <Footer />
      </main>
    </>
  );
}

function CornerBrackets() {
  const arm = "10px";
  const stroke = "1px";
  const color = "rgba(0,240,255,0.55)";
  const inset = "8px";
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
        }}
      />
    </>
  );
}
