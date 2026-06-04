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

        {/* CASOS · 03 proyectos */}
        <section
          data-mirada-module
          data-mirada-title="Casos · 03 proyectos"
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
                · Casos · 03 proyectos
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
                Sistemas que ya habitan.
              </h2>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              {[
                {
                  num: "01",
                  cliente: "Torre corporativa · CDMX",
                  titulo: "Acceso inteligente 42 pisos",
                  desc: "Arquitectura de sistemas de control de acceso con reconocimiento facial, sensores IoT y gestión de flujos en tiempo real para 3,200 ocupantes.",
                  tags: ["IoT", "Biometría", "n8n", "Supabase"],
                  img: "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=640&q=80&fit=crop",
                  imgPos: "center",
                },
                {
                  num: "02",
                  cliente: "Planta industrial · Monterrey",
                  titulo: "Gemelo digital 40,000 m²",
                  desc: "Digital twin de infraestructura para monitoreo predictivo de maquinaria, alertas tempranas y planificación de mantenimiento con ML en edge.",
                  tags: ["Digital Twin", "ML Edge", "SCADA", "Cloudflare"],
                  img: "https://images.unsplash.com/photo-1565008576549-57569a49371d?w=640&q=80&fit=crop",
                  imgPos: "center 40%",
                },
                {
                  num: "03",
                  cliente: "Desarrollo residencial · Querétaro",
                  titulo: "Gestión predictiva de propiedad",
                  desc: "Sistema de automatización de mantenimiento basado en sensores ambientales, historial de incidencias y modelos de predicción de fallas estructurales.",
                  tags: ["Automatización", "Sensores", "Dashboard BI"],
                  img: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=640&q=80&fit=crop",
                  imgPos: "center 30%",
                },
              ].map((c) => (
                <article
                  key={c.num}
                  className="group relative overflow-hidden rounded-2xl flex flex-col"
                  style={{
                    background: "linear-gradient(180deg, rgba(22,22,30,0.78), rgba(8,8,12,0.94))",
                    border: "0.5px solid rgba(0,240,255,0.18)",
                    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04), 0 12px 36px rgba(0,0,0,0.5)",
                  }}
                >
                  {/* Image */}
                  <div
                    className="relative overflow-hidden"
                    style={{ aspectRatio: "16/9" }}
                  >
                    <div
                      aria-hidden
                      className="absolute inset-0 transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
                      style={{
                        backgroundImage: `url(${c.img})`,
                        backgroundSize: "cover",
                        backgroundPosition: c.imgPos,
                        filter: "grayscale(1) contrast(1.05)",
                      }}
                    />
                    <div
                      aria-hidden
                      className="absolute inset-0"
                      style={{ background: "linear-gradient(to bottom, transparent 50%, rgba(8,8,12,0.85) 100%)" }}
                    />
                    <span
                      className="absolute top-3 left-3 font-serif italic text-cyan"
                      style={{ fontSize: "1rem", letterSpacing: "-0.02em", textShadow: "0 0 12px rgba(0,240,255,0.5)" }}
                    >
                      {c.num}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="flex flex-col gap-3 p-5 flex-1">
                    <p
                      className="font-mono uppercase text-bone-dim/60"
                      style={{ fontSize: "0.48rem", letterSpacing: "0.32em" }}
                    >
                      {c.cliente}
                    </p>
                    <h3
                      className="font-serif italic font-normal text-bone"
                      style={{ fontSize: "clamp(18px, 2vw, 22px)", letterSpacing: "-0.02em", lineHeight: "1.05" }}
                    >
                      {c.titulo}
                    </h3>
                    <p
                      className="font-sans font-light text-bone-dim/80"
                      style={{ fontSize: "clamp(12px, 1.1vw, 13px)", lineHeight: "1.6", fontWeight: 350 }}
                    >
                      {c.desc}
                    </p>
                    <ul className="flex flex-wrap gap-1.5 mt-auto">
                      {c.tags.map((t) => (
                        <li
                          key={t}
                          className="font-mono uppercase"
                          style={{
                            fontSize: "0.44rem",
                            letterSpacing: "0.28em",
                            padding: "0.2rem 0.55rem",
                            border: "0.5px solid rgba(0,240,255,0.28)",
                            color: "rgba(0,240,255,0.65)",
                          }}
                        >
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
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
