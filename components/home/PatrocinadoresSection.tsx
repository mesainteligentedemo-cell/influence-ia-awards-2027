"use client";

const TECH = [
  { name: "Anthropic", tag: "AI · Partner Tecnológico" },
  { name: "Google Cloud", tag: "Infrastructure" },
  { name: "Microsoft Azure", tag: "Enterprise AI" },
  { name: "NVIDIA", tag: "AI Computing" },
  { name: "OpenAI", tag: "AI Foundation" },
  { name: "Vercel", tag: "Deployment" },
];

const MEDIA = [
  { name: "Expansión", tag: "Media Partner" },
  { name: "Forbes México", tag: "Media Partner" },
  { name: "El Economista", tag: "Media Partner" },
  { name: "Entrepreneur MX", tag: "Media Partner" },
];

const ORGS = [
  { name: "AMITI", tag: "Asociación · TI" },
  { name: "CANIETI", tag: "Industria · Tech" },
  { name: "Endeavor México", tag: "Scaleup · Partner" },
  { name: "INADEM", tag: "Gobierno · Partner" },
];

export default function PatrocinadoresSection() {
  return (
    <section
      id="patrocinadores"
      className="relative w-full bg-void"
      style={{
        paddingTop: "clamp(4rem,10vh,7rem)",
        paddingBottom: "clamp(4rem,10vh,7rem)",
        paddingLeft: "clamp(1.2rem,5vw,5rem)",
        paddingRight: "clamp(1.2rem,5vw,5rem)",
        borderTop: "1px solid rgba(255,255,255,0.05)",
      }}
      data-mirada-module
      data-mirada-title="Patrocinadores · ecosistema"
    >
      <div className="max-w-[1440px] mx-auto flex flex-col gap-12">

        <header className="flex flex-col gap-3 items-center text-center">
          <p
            className="font-mono uppercase text-white/25"
            style={{ fontSize: "0.6rem", letterSpacing: "0.42em" }}
          >
            Patrocinadores · 2027
          </p>
          <p
            className="font-sans text-white/35"
            style={{ fontSize: "clamp(13px,1.1vw,14px)", fontWeight: 350, maxWidth: "48ch", lineHeight: 1.6 }}
          >
            El ecosistema que hace posible el reconocimiento más exigente
            de inteligencia artificial en México y Latinoamérica.
          </p>
        </header>

        {/* Tech sponsors */}
        <div className="flex flex-col gap-4">
          <p
            className="font-mono uppercase text-white/20"
            style={{ fontSize: "0.52rem", letterSpacing: "0.38em" }}
          >
            Tecnología
          </p>
          <div
            className="grid gap-[1px]"
            style={{ gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))" }}
          >
            {TECH.map((s) => (
              <div
                key={s.name}
                className="group flex flex-col gap-1.5 items-center justify-center text-center"
                style={{
                  padding: "clamp(1.2rem,3vh,1.8rem) 1rem",
                  background: "rgba(255,255,255,0.02)",
                  border: "0.5px solid rgba(255,255,255,0.05)",
                  transition: "background 0.4s, border-color 0.4s",
                  cursor: "default",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.04)";
                  (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.12)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.02)";
                  (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.05)";
                }}
              >
                <span
                  className="font-serif italic text-white/55"
                  style={{
                    fontSize: "clamp(15px,1.5vw,18px)",
                    letterSpacing: "-0.015em",
                    fontVariationSettings: '"opsz" 48, "SOFT" 0',
                    lineHeight: 1,
                  }}
                >
                  {s.name}
                </span>
                <span
                  className="font-mono uppercase text-white/20"
                  style={{ fontSize: "0.44rem", letterSpacing: "0.3em" }}
                >
                  {s.tag}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Media + Orgs in two columns */}
        <div className="grid gap-6 md:gap-10" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px,1fr))" }}>
          {/* Media */}
          <div className="flex flex-col gap-4">
            <p
              className="font-mono uppercase text-white/20"
              style={{ fontSize: "0.52rem", letterSpacing: "0.38em" }}
            >
              Media Partners
            </p>
            <div className="flex flex-col" style={{ gap: "1px" }}>
              {MEDIA.map((m) => (
                <div
                  key={m.name}
                  className="flex items-center justify-between"
                  style={{
                    padding: "0.85rem 1rem",
                    background: "rgba(255,255,255,0.02)",
                    border: "0.5px solid rgba(255,255,255,0.05)",
                  }}
                >
                  <span
                    className="font-serif italic text-white/50"
                    style={{ fontSize: "clamp(14px,1.4vw,17px)", letterSpacing: "-0.015em", fontVariationSettings: '"opsz" 48, "SOFT" 0' }}
                  >
                    {m.name}
                  </span>
                  <span
                    className="font-mono uppercase text-white/20"
                    style={{ fontSize: "0.43rem", letterSpacing: "0.28em" }}
                  >
                    {m.tag}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Orgs */}
          <div className="flex flex-col gap-4">
            <p
              className="font-mono uppercase text-white/20"
              style={{ fontSize: "0.52rem", letterSpacing: "0.38em" }}
            >
              Organizaciones
            </p>
            <div className="flex flex-col" style={{ gap: "1px" }}>
              {ORGS.map((o) => (
                <div
                  key={o.name}
                  className="flex items-center justify-between"
                  style={{
                    padding: "0.85rem 1rem",
                    background: "rgba(255,255,255,0.02)",
                    border: "0.5px solid rgba(255,255,255,0.05)",
                  }}
                >
                  <span
                    className="font-serif italic text-white/50"
                    style={{ fontSize: "clamp(14px,1.4vw,17px)", letterSpacing: "-0.015em", fontVariationSettings: '"opsz" 48, "SOFT" 0' }}
                  >
                    {o.name}
                  </span>
                  <span
                    className="font-mono uppercase text-white/20"
                    style={{ fontSize: "0.43rem", letterSpacing: "0.28em" }}
                  >
                    {o.tag}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA convertirse en patrocinador */}
        <div
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          style={{
            padding: "clamp(1.2rem,3vh,1.8rem) clamp(1.2rem,3vw,2rem)",
            border: "0.5px solid rgba(255,255,255,0.08)",
            background: "rgba(255,255,255,0.02)",
          }}
        >
          <p
            className="font-sans text-white/40"
            style={{ fontSize: "clamp(12px,1.1vw,14px)", fontWeight: 350, lineHeight: 1.5, maxWidth: "48ch" }}
          >
            ¿Tu organización quiere ser parte del ecosistema que está
            construyendo el futuro de los negocios en LATAM?
          </p>
          <a
            href="mailto:hello@victor-ia.com.mx?subject=Patrocinio Influence IA Awards 2027"
            className="group flex items-center gap-3 flex-shrink-0"
            style={{
              padding: "0.75rem 1.4rem",
              border: "0.5px solid rgba(255,255,255,0.15)",
              background: "rgba(255,255,255,0.05)",
              transition: "background 0.35s, border-color 0.35s",
              textDecoration: "none",
            }}
            data-cursor-text="Email"
          >
            <span
              className="font-mono uppercase text-white/70"
              style={{ fontSize: "0.58rem", letterSpacing: "0.34em" }}
            >
              Ser patrocinador
            </span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-white/40 transition-transform duration-500 group-hover:translate-x-1.5"
              style={{ width: "12px", height: "12px" }}
              aria-hidden
            >
              <path d="M5 12h14M13 5l7 7-7 7" />
            </svg>
          </a>
        </div>

      </div>
    </section>
  );
}
