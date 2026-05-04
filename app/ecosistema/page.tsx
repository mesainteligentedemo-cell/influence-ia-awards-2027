"use client";

import Nav from "@/components/shared/Nav";
import BriefForm from "@/components/shared/BriefForm";
import Footer from "@/components/Footer";

/**
 * /ecosistema · Ecosistema Víctor · Capacitación & Analítica
 *
 * UX personality: DATA DASHBOARD · glass cards · charts · live feel
 * Scroll pattern: vertical stack · tabbed dashboard preview · weekly report mock
 *
 * Module sequence:
 *   1. Hero · data-overlay sphere
 *   2. Manifesto: "Capacitación que se mide. Analítica que se entiende."
 *   3. Modulos de capacitación · 3 cards
 *   4. Weekly reports demo · interactive mockup
 *   5. Employee tracking dashboard preview · stat tiles
 *   6. Login CTA · gated
 *   7. Brief form · n8n → HubSpot pipeline "ecosistema"
 *   8. Footer
 */
export default function EcosistemaPage() {
  return (
    <>
      <Nav />
      <main className="relative bg-void min-h-screen">
        {/* HERO · data-overlay sphere */}
        <section
          data-mirada-module
          data-mirada-title="Hero · data-overlay"
          className="relative w-full overflow-hidden"
          style={{
            minHeight: "100svh",
            paddingTop: "calc(env(safe-area-inset-top, 0px) + 5rem)",
          }}
        >
          {/* Brand sphere as visual anchor with HUD overlay */}
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: "url(/frames-vertical/frame-0001.webp)",
              backgroundSize: "cover",
              backgroundPosition: "center",
              filter: "brightness(0.5) saturate(1.2)",
            }}
          />
          {/* HUD grid overlay */}
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage:
                "linear-gradient(rgba(0,240,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,240,255,0.05) 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />

          {/* Hairlines */}
          <div
            aria-hidden
            className="absolute top-0 inset-x-0"
            style={{
              height: "1px",
              background:
                "linear-gradient(90deg, transparent, rgba(0,240,255,0.55) 50%, transparent)",
            }}
          />

          <div className="relative h-full min-h-[100svh] flex flex-col items-center justify-center text-center gap-5 px-[clamp(1.5rem,5vw,5rem)]">
            <p
              className="font-mono uppercase text-cyan font-medium tabular-nums"
              style={{
                fontSize: "clamp(0.5rem, 1.05vw, 0.58rem)",
                letterSpacing: "0.42em",
              }}
            >
              · 03 · Ecosistema Víctor
            </p>
            <h1
              className="font-serif font-normal"
              style={{
                fontSize: "clamp(34px, 7vw, 72px)",
                lineHeight: "1.02",
                letterSpacing: "-0.028em",
                color: "#E8F2F0",
                maxWidth: "20ch",
                textShadow:
                  "0 1px 0 rgba(0,0,0,0.5), 0 0 36px rgba(0,240,255,0.15)",
              }}
            >
              Capacitación que se{" "}
              <em
                className="italic"
                style={{
                  color: "#00F0FF",
                  textShadow: "0 0 28px rgba(0,240,255,0.4)",
                }}
              >
                mide
              </em>
              .
              <br />
              Analítica que se{" "}
              <em
                className="italic"
                style={{
                  color: "#00F0FF",
                  textShadow: "0 0 28px rgba(0,240,255,0.4)",
                }}
              >
                entiende
              </em>
              .
            </h1>
            <p
              className="font-sans font-light text-bone-dim max-w-[52ch]"
              style={{ fontSize: "clamp(15px, 1.7vw, 18px)", lineHeight: "1.6" }}
            >
              Reportes semanales, seguimiento de empleados, y dashboards live.
              El stack interno que gestiona el aprendizaje de tu organización.
            </p>
          </div>
        </section>

        {/* MODULOS DE CAPACITACIÓN · 3 cards */}
        <section
          data-mirada-module
          data-mirada-title="Capacitación · 03 modos"
          className="relative w-full"
          style={{
            paddingTop: "clamp(4rem, 10vh, 8rem)",
            paddingBottom: "clamp(2rem, 6vh, 4rem)",
            paddingLeft: "clamp(1.5rem, 5vw, 5rem)",
            paddingRight: "clamp(1.5rem, 5vw, 5rem)",
          }}
        >
          <div className="max-w-[1300px] mx-auto flex flex-col gap-8">
            <header className="flex flex-col gap-3 items-center text-center">
              <p
                className="font-mono uppercase text-cyan font-medium tabular-nums"
                style={{ fontSize: "0.55rem", letterSpacing: "0.42em" }}
              >
                · Capacitación · 03 modos
              </p>
              <h2
                className="font-serif italic font-normal"
                style={{
                  fontSize: "clamp(28px, 5vw, 48px)",
                  lineHeight: "1.05",
                  color: "#E8F2F0",
                  letterSpacing: "-0.025em",
                }}
              >
                Tres formas de aprender.
              </h2>
            </header>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                ["Live", "Sesiones en vivo · cohort de 8-12 personas · feedback inmediato."],
                ["Async", "Módulos auto-paced · al ritmo de cada quien · con check-ins semanales."],
                ["Custom", "Programa hecho a la medida · auditando los workflows reales del equipo."],
              ].map(([t, b]) => (
                <article
                  key={t}
                  className="relative rounded-2xl"
                  style={{
                    padding: "2rem 1.6rem",
                    minHeight: "200px",
                    background:
                      "linear-gradient(180deg, rgba(22,22,30,0.78), rgba(8,8,12,0.94))",
                    border: "0.5px solid rgba(0,240,255,0.18)",
                    boxShadow:
                      "inset 0 1px 0 rgba(255,255,255,0.04), 0 12px 36px rgba(0,0,0,0.5), 0 0 24px rgba(0,240,255,0.06)",
                  }}
                >
                  <h3
                    className="font-serif italic font-normal text-bone mb-3"
                    style={{ fontSize: "1.6rem", letterSpacing: "-0.02em" }}
                  >
                    {t}
                  </h3>
                  <p
                    className="font-mono uppercase text-bone-dim/80 font-medium"
                    style={{
                      fontSize: "0.5rem",
                      letterSpacing: "0.28em",
                      lineHeight: "1.65",
                    }}
                  >
                    {b}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* DASHBOARD STAT TILES · live-feel placeholder */}
        <section
          data-mirada-module
          data-mirada-title="Dashboard · live"
          className="relative w-full"
          style={{
            paddingTop: "clamp(2rem, 6vh, 4rem)",
            paddingBottom: "clamp(4rem, 10vh, 8rem)",
            paddingLeft: "clamp(1.5rem, 5vw, 5rem)",
            paddingRight: "clamp(1.5rem, 5vw, 5rem)",
          }}
        >
          <div className="max-w-[1300px] mx-auto flex flex-col gap-6">
            <header className="flex flex-col gap-2">
              <p
                className="font-mono uppercase text-cyan/60 font-medium tabular-nums"
                style={{
                  fontSize: "0.5rem",
                  letterSpacing: "0.42em",
                }}
              >
                · Dashboard preview · datos demo
              </p>
              <h3
                className="font-serif italic font-normal text-bone"
                style={{ fontSize: "clamp(22px, 3.4vw, 32px)", letterSpacing: "-0.02em" }}
              >
                Lo que ves cuando entras.
              </h3>
            </header>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                ["Empleados activos", "248", "+12 vs sem ant"],
                ["Módulos completados", "1,420", "+184"],
                ["Engagement promedio", "87%", "+4 pts"],
                ["NPS interno", "+62", "estable"],
              ].map(([label, value, delta]) => (
                <div
                  key={label}
                  className="rounded-2xl"
                  style={{
                    padding: "1.4rem 1.2rem",
                    background:
                      "linear-gradient(180deg, rgba(16,48,64,0.4), rgba(8,8,12,0.85))",
                    border: "0.5px solid rgba(0,240,255,0.22)",
                    boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
                  }}
                >
                  <p
                    className="font-mono uppercase text-bone-dim/80 font-medium tabular-nums mb-2"
                    style={{ fontSize: "0.45rem", letterSpacing: "0.32em" }}
                  >
                    {label}
                  </p>
                  <p
                    className="font-mono tabular-nums text-cyan font-bold"
                    style={{
                      fontSize: "clamp(1.6rem, 3.4vw, 2.4rem)",
                      letterSpacing: "-0.02em",
                      textShadow: "0 0 20px rgba(0,240,255,0.4)",
                    }}
                  >
                    {value}
                  </p>
                  <p
                    className="font-mono uppercase text-bone-dim/60 tabular-nums mt-1"
                    style={{ fontSize: "0.42rem", letterSpacing: "0.28em" }}
                  >
                    {delta}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* BRIEF FORM */}
        <section
          data-mirada-module
          data-mirada-title="Brief · ecosistema"
          className="relative w-full"
          style={{
            paddingTop: "clamp(4rem, 10vh, 8rem)",
            paddingBottom: "clamp(4rem, 10vh, 8rem)",
            paddingLeft: "clamp(1.5rem, 5vw, 5rem)",
            paddingRight: "clamp(1.5rem, 5vw, 5rem)",
          }}
        >
          <BriefForm
            vertical="ecosistema"
            title="Conecta tu equipo."
            description="Dinos cuántos son y qué quieren aprender."
            extraFields={[
              { key: "tamano_equipo", label: "Tamaño del equipo", placeholder: "ej. 25 · 100 · 500+" },
              { key: "objetivo", label: "Objetivo de capacitación", placeholder: "ej. IA básica · prompt engineering · automation" },
            ]}
          />
        </section>

        <Footer />
      </main>
    </>
  );
}
