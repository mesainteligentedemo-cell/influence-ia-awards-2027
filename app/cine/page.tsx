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
          {/* Video reel · autoplay cinematic loop */}
          <video
            aria-hidden
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            style={{ filter: "brightness(0.75) saturate(0.85) contrast(1.08)" }}
          >
            <source src="/video/hero-final-victor-ia-1080p-h.mp4" type="video/mp4" media="(min-width: 768px)" />
            <source src="/video/hero-final-victor-ia-1080p-v.mp4" type="video/mp4" />
          </video>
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

        {/* REEL GRID · 8 proyectos */}
        <section
          data-mirada-module
          data-mirada-title="Reel · 08 proyectos"
          className="relative w-full"
          style={{
            paddingTop: "clamp(4rem, 10vh, 8rem)",
            paddingBottom: "clamp(4rem, 10vh, 8rem)",
            paddingLeft: "clamp(1rem, 3vw, 3rem)",
            paddingRight: "clamp(1rem, 3vw, 3rem)",
          }}
        >
          <div className="max-w-[1500px] mx-auto flex flex-col gap-8">
            <header className="px-[clamp(0.5rem,2vw,2rem)] flex flex-col gap-3">
              <p
                className="font-mono uppercase text-cyan font-medium tabular-nums"
                style={{ fontSize: "0.55rem", letterSpacing: "0.42em" }}
              >
                · Reel · 08 proyectos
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
                Lo que ya existe.
              </h2>
            </header>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-[1px]">
              {[
                {
                  num: "01",
                  titulo: "Futuro Digital",
                  cliente: "BBVA México · Spot 60s",
                  img: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=640&q=80&fit=crop",
                  imgPos: "center",
                },
                {
                  num: "02",
                  titulo: "Opening Ceremony",
                  cliente: "Festival de Cine GDL 2026",
                  img: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=640&q=80&fit=crop",
                  imgPos: "center 30%",
                },
                {
                  num: "03",
                  titulo: "Espejo",
                  cliente: "Cortometraje experimental · 4min",
                  img: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=640&q=80&fit=crop",
                  imgPos: "center",
                },
                {
                  num: "04",
                  titulo: "Horizonte",
                  cliente: "Grupo Modelo · Commercial",
                  img: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=640&q=80&fit=crop",
                  imgPos: "center 40%",
                },
                {
                  num: "05",
                  titulo: "Colectivo Norte",
                  cliente: "Documental · Serie 6 episodios",
                  img: "https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=640&q=80&fit=crop",
                  imgPos: "center",
                },
                {
                  num: "06",
                  titulo: "Gala Opening",
                  cliente: "Influence IA Awards 2026",
                  img: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=640&q=80&fit=crop",
                  imgPos: "center 20%",
                },
                {
                  num: "07",
                  titulo: "Tierra Viva",
                  cliente: "Tequila premium · Spot 30s",
                  img: "https://images.unsplash.com/photo-1569946959634-c4d7b7f2ffc8?w=640&q=80&fit=crop",
                  imgPos: "center",
                },
                {
                  num: "08",
                  titulo: "Arrecife",
                  cliente: "Film independiente · Trailer",
                  img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=640&q=80&fit=crop",
                  imgPos: "center 35%",
                },
              ].map((p) => (
                <div
                  key={p.num}
                  className="group relative overflow-hidden cursor-pointer"
                  style={{ aspectRatio: "16 / 9", outline: "1px solid rgba(255,255,255,0.05)" }}
                >
                  {/* Image */}
                  <div
                    aria-hidden
                    className="absolute inset-0 transition-transform duration-[1000ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
                    style={{
                      backgroundImage: `url(${p.img})`,
                      backgroundSize: "cover",
                      backgroundPosition: p.imgPos,
                      filter: "grayscale(1) contrast(1.08) brightness(0.8)",
                    }}
                  />
                  {/* Gradient */}
                  <div
                    aria-hidden
                    className="absolute inset-0"
                    style={{ background: "linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.35) 60%, transparent 100%)" }}
                  />
                  {/* Hover border */}
                  <div
                    aria-hidden
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{ boxShadow: "inset 0 0 0 1px rgba(0,240,255,0.6), 0 0 32px rgba(0,240,255,0.15)" }}
                  />
                  {/* Text */}
                  <div className="absolute bottom-0 left-0 right-0 p-3 flex flex-col gap-0.5">
                    <p
                      className="font-mono text-cyan/50 tabular-nums"
                      style={{ fontSize: "0.44rem", letterSpacing: "0.28em" }}
                    >
                      {p.num}
                    </p>
                    <p
                      className="font-serif italic text-bone font-normal"
                      style={{ fontSize: "clamp(13px, 1.4vw, 16px)", letterSpacing: "-0.015em", lineHeight: "1.05" }}
                    >
                      {p.titulo}
                    </p>
                    <p
                      className="font-mono uppercase text-bone-dim/50"
                      style={{ fontSize: "0.42rem", letterSpacing: "0.24em" }}
                    >
                      {p.cliente}
                    </p>
                  </div>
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
