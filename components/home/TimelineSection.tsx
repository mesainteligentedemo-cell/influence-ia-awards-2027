"use client";

const FASES = [
  {
    num: "01",
    mes: "Ene — Feb 2027",
    titulo: "Convocatoria",
    desc: "Apertura oficial de la convocatoria. Las categorías, criterios y bases del premio se publican. Los líderes nominan a sus pares.",
    estado: "próximo",
  },
  {
    num: "02",
    mes: "Mar 2027",
    titulo: "Registro",
    desc: "Empresas y proyectos envían sus candidaturas. Cada caso incluye métricas de impacto, equipo y metodología aplicada.",
    estado: "próximo",
  },
  {
    num: "03",
    mes: "Abr 2027",
    titulo: "Evaluación",
    desc: "El jurado revisa cada candidatura en sesiones privadas. Scoring multidimensional: impacto, innovación, escalabilidad y ética.",
    estado: "próximo",
  },
  {
    num: "04",
    mes: "May 2027",
    titulo: "Semifinales",
    desc: "Los 30 proyectos finalistas se presentan ante el jurado en rondas de pitch de 15 minutos. Deliberación y selección de ganadores.",
    estado: "próximo",
  },
  {
    num: "05",
    mes: "Jun 2027",
    titulo: "Gala de Premiación",
    desc: "La noche del reconocimiento. Ciudad de México. Los líderes que están redefiniendo el futuro de los negocios en Latinoamérica.",
    estado: "próximo",
    highlight: true,
  },
];

export default function TimelineSection() {
  return (
    <section
      id="timeline"
      className="relative w-full bg-void"
      style={{
        paddingTop: "clamp(5rem,12vh,9rem)",
        paddingBottom: "clamp(5rem,12vh,9rem)",
        paddingLeft: "clamp(1.2rem,5vw,5rem)",
        paddingRight: "clamp(1.2rem,5vw,5rem)",
        borderTop: "1px solid rgba(255,255,255,0.06)",
      }}
      data-mirada-module
      data-mirada-title="Timeline · 05 fases"
    >
      <div className="max-w-[1440px] mx-auto flex flex-col gap-12 lg:gap-16">

        <header className="flex flex-col gap-4 max-w-[52ch]">
          <p
            className="font-mono uppercase text-white/30"
            style={{ fontSize: "0.6rem", letterSpacing: "0.42em" }}
          >
            Calendario · 2027
          </p>
          <h2
            className="font-serif italic text-white"
            style={{
              fontSize: "clamp(36px,5.5vw,72px)",
              lineHeight: 0.92,
              letterSpacing: "-0.03em",
              fontVariationSettings: '"opsz" 96, "SOFT" 0',
            }}
          >
            Cada fase,<br />diseñada para<br />la excelencia.
          </h2>
          <div
            aria-hidden
            style={{ width: "clamp(48px,8vw,80px)", height: "1px", background: "rgba(255,255,255,0.22)", marginTop: "0.25rem" }}
          />
        </header>

        {/* Timeline list */}
        <ol className="flex flex-col" style={{ gap: "0" }}>
          {FASES.map((fase, i) => (
            <li
              key={fase.num}
              className="group relative flex gap-6 lg:gap-10"
              style={{
                paddingTop: "clamp(1.6rem,4vh,2.4rem)",
                paddingBottom: "clamp(1.6rem,4vh,2.4rem)",
                borderTop: "1px solid rgba(255,255,255,0.07)",
                borderBottom: i === FASES.length - 1 ? "1px solid rgba(255,255,255,0.07)" : "none",
              }}
            >
              {/* Number + connector line */}
              <div className="flex flex-col items-center" style={{ minWidth: "clamp(2.5rem,5vw,4rem)" }}>
                <span
                  className="font-mono tabular-nums text-white/25"
                  style={{ fontSize: "0.62rem", letterSpacing: "0.22em" }}
                >
                  {fase.num}
                </span>
                {i < FASES.length - 1 && (
                  <div
                    aria-hidden
                    className="flex-1 mt-3"
                    style={{ width: "1px", background: "rgba(255,255,255,0.07)", minHeight: "2rem" }}
                  />
                )}
              </div>

              {/* Content */}
              <div className="flex flex-col lg:flex-row gap-4 lg:gap-12 flex-1">
                <div className="flex flex-col gap-1" style={{ minWidth: "clamp(120px,16vw,180px)" }}>
                  <p
                    className="font-mono text-white/35 uppercase"
                    style={{ fontSize: "0.58rem", letterSpacing: "0.32em" }}
                  >
                    {fase.mes}
                  </p>
                  <h3
                    className="font-serif italic text-white transition-colors duration-500"
                    style={{
                      fontSize: "clamp(20px,2vw,26px)",
                      lineHeight: 1.05,
                      letterSpacing: "-0.025em",
                      fontVariationSettings: '"opsz" 72, "SOFT" 0',
                      color: fase.highlight ? "rgba(255,255,255,1)" : undefined,
                    }}
                  >
                    {fase.titulo}
                  </h3>
                  {fase.highlight && (
                    <span
                      className="font-mono uppercase"
                      style={{
                        fontSize: "0.52rem",
                        letterSpacing: "0.36em",
                        color: "rgba(255,255,255,0.45)",
                        border: "0.5px solid rgba(255,255,255,0.2)",
                        padding: "0.2rem 0.5rem",
                        display: "inline-block",
                        marginTop: "0.3rem",
                      }}
                    >
                      Evento presencial
                    </span>
                  )}
                </div>
                <p
                  className="font-sans text-white/45"
                  style={{
                    fontSize: "clamp(13px,1.1vw,15px)",
                    lineHeight: 1.7,
                    fontWeight: 350,
                    maxWidth: "56ch",
                  }}
                >
                  {fase.desc}
                </p>
              </div>
            </li>
          ))}
        </ol>

      </div>
    </section>
  );
}
