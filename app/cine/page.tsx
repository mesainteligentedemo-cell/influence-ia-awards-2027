"use client";

import Nav from "@/components/shared/Nav";
import BriefForm from "@/components/shared/BriefForm";
import Footer from "@/components/Footer";

/**
 * /cine · Cine & Commercials IA
 *
 * UX personality: REEL EDITORIAL · poster grid · frame-thumbnail dominant
 * Scroll pattern: vertical with magnetic grid hover · autoplay-on-hover videos (placeholder)
 *
 * Module sequence:
 *   1. Hero reel (autoplay 6s loop · SFX only)
 *   2. Manifesto: "Personajes que existen. Mundos que lo aparentan."
 *   3. Capabilities · 4 cards
 *   4. Reel grid · 12 placeholder pieces (magnetic hover)
 *   5. Tech stack · transparent
 *   6. Brief form · n8n → HubSpot pipeline "cine"
 *   7. Footer
 */
export default function CinePage() {
  return (
    <>
      <Nav />
      <main className="relative bg-void min-h-screen">
        {/* HERO · reel autoplay placeholder */}
        <section
          data-mirada-module
          data-mirada-title="Hero · reel"
          className="relative w-full overflow-hidden"
          style={{
            height: "100svh",
            paddingTop: "calc(env(safe-area-inset-top, 0px) + 5rem)",
          }}
        >
          {/* Video reel placeholder · use the medusa frame as visual until reels are uploaded */}
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: "url(/frames-vertical/frame-0180.webp)",
              backgroundSize: "cover",
              backgroundPosition: "center",
              filter: "brightness(0.85)",
            }}
          />
          {/* Vignette */}
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.7) 100%)",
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

          {/* Hero text · centered */}
          <div className="relative h-full flex flex-col items-center justify-center text-center gap-5 px-[clamp(1.5rem,5vw,5rem)]">
            <p
              className="font-mono uppercase text-cyan font-medium tabular-nums"
              style={{
                fontSize: "clamp(0.5rem, 1.05vw, 0.58rem)",
                letterSpacing: "0.42em",
              }}
            >
              · 02 · Cine & Commercials IA
            </p>
            <h1
              className="font-serif font-normal"
              style={{
                fontSize: "clamp(36px, 8vw, 88px)",
                lineHeight: "0.98",
                letterSpacing: "-0.03em",
                color: "#E8F2F0",
                maxWidth: "20ch",
                textShadow:
                  "0 1px 0 rgba(0,0,0,0.5), 0 0 36px rgba(0,240,255,0.15)",
              }}
            >
              Personajes que{" "}
              <em
                className="italic"
                style={{
                  color: "#00F0FF",
                  textShadow: "0 0 28px rgba(0,240,255,0.4)",
                }}
              >
                existen
              </em>
              .
              <br />
              Mundos que lo{" "}
              <em
                className="italic"
                style={{
                  color: "#FF2EC4",
                  textShadow: "0 0 28px rgba(255,46,196,0.3)",
                }}
              >
                aparentan
              </em>
              .
            </h1>
            <p
              className="font-sans font-light text-bone-dim max-w-[52ch]"
              style={{
                fontSize: "clamp(15px, 1.7vw, 18px)",
                lineHeight: "1.6",
              }}
            >
              Producción audiovisual cinematográfica con IA. Solo SFX. Sin
              música genérica. Sin voces de stock. Sin blur.
            </p>
          </div>
        </section>

        {/* CAPABILITIES · 4 cards */}
        <section
          data-mirada-module
          data-mirada-title="Capacidades"
          className="relative w-full"
          style={{
            paddingTop: "clamp(4rem, 10vh, 8rem)",
            paddingBottom: "clamp(4rem, 10vh, 8rem)",
            paddingLeft: "clamp(1.5rem, 5vw, 5rem)",
            paddingRight: "clamp(1.5rem, 5vw, 5rem)",
          }}
        >
          <div className="max-w-[1300px] mx-auto flex flex-col gap-10">
            <header className="flex flex-col gap-3 text-center items-center">
              <p
                className="font-mono uppercase text-cyan font-medium tabular-nums"
                style={{ fontSize: "0.55rem", letterSpacing: "0.42em" }}
              >
                · Capacidades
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
                El brazo creativo-visual.
              </h2>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-5">
              {[
                ["Personajes consistentes", "Identity preserved frame por frame, escena por escena."],
                ["Mundos hiperrealistas", "Locaciones que no existen · que parecen rodadas."],
                ["Grading cinemático", "Color y atmósfera que pasa por cine, no por feed."],
                ["Solo SFX", "Audio diseñado · cero música genérica · cero voces innecesarias."],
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
                      "inset 0 1px 0 rgba(255,255,255,0.04), 0 12px 36px rgba(0,0,0,0.5)",
                  }}
                >
                  <h3
                    className="font-serif italic font-normal text-bone mb-3"
                    style={{ fontSize: "1.4rem", letterSpacing: "-0.02em", lineHeight: "1.05" }}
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

        {/* REEL GRID · 12 placeholder slots · magnetic hover hint */}
        <section
          data-mirada-module
          data-mirada-title="Reel · 12 piezas"
          className="relative w-full"
          style={{
            paddingTop: "clamp(4rem, 10vh, 8rem)",
            paddingBottom: "clamp(4rem, 10vh, 8rem)",
            paddingLeft: "clamp(1rem, 3vw, 3rem)",
            paddingRight: "clamp(1rem, 3vw, 3rem)",
          }}
        >
          <div className="max-w-[1500px] mx-auto flex flex-col gap-8">
            <header className="text-center">
              <p
                className="font-mono uppercase text-cyan/60 font-medium tabular-nums"
                style={{
                  fontSize: "0.5rem",
                  letterSpacing: "0.42em",
                }}
              >
                · Reel · 12 piezas pendientes ·
              </p>
            </header>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-3">
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className="relative rounded-xl overflow-hidden group cursor-pointer"
                  style={{
                    aspectRatio: "16 / 9",
                    background:
                      "linear-gradient(135deg, rgba(0,32,48,0.85), rgba(8,8,12,0.95))",
                    border: "0.5px solid rgba(0,240,255,0.18)",
                  }}
                >
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span
                      className="font-mono uppercase text-cyan/40 tabular-nums"
                      style={{
                        fontSize: "0.5rem",
                        letterSpacing: "0.32em",
                      }}
                    >
                      {String(i + 1).padStart(2, "0")} · pendiente
                    </span>
                  </div>
                  <span
                    aria-hidden
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{
                      boxShadow:
                        "inset 0 0 0 1px rgba(0,240,255,0.5), 0 0 24px rgba(0,240,255,0.2)",
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* BRIEF FORM */}
        <section
          data-mirada-module
          data-mirada-title="Brief · cine"
          className="relative w-full"
          style={{
            paddingTop: "clamp(4rem, 10vh, 8rem)",
            paddingBottom: "clamp(4rem, 10vh, 8rem)",
            paddingLeft: "clamp(1.5rem, 5vw, 5rem)",
            paddingRight: "clamp(1.5rem, 5vw, 5rem)",
          }}
        >
          <BriefForm
            vertical="cine"
            title="Hagamos la pieza."
            description="Cuéntanos el universo · personajes · referencias visuales."
            extraFields={[
              { key: "duracion", label: "Duración estimada", placeholder: "ej. 30s · 60s · 3min" },
              { key: "referencias", label: "Referencias visuales", placeholder: "ej. Wes Anderson · Tarkovsky · Hipgnosis" },
            ]}
          />
        </section>

        <Footer />
      </main>
    </>
  );
}
