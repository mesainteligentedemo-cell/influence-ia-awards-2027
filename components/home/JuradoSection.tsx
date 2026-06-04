"use client";

const JURADO = [
  {
    id: "01",
    nombre: "Alejandra Vega",
    cargo: "Chief AI Officer",
    empresa: "BBVA México",
    vertical: "Banca · Finanzas",
    img: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=480&q=80&fit=crop",
    imgPos: "center 20%",
  },
  {
    id: "02",
    nombre: "Carlos Mondragón",
    cargo: "Director de Innovación",
    empresa: "Grupo Bimbo",
    vertical: "Manufactura · Consumo",
    img: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=480&q=80&fit=crop",
    imgPos: "center 15%",
  },
  {
    id: "03",
    nombre: "Sofía Ruvalcaba",
    cargo: "VP Product & Data",
    empresa: "Kavak",
    vertical: "Retail · Tecnología",
    img: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=480&q=80&fit=crop",
    imgPos: "center 18%",
  },
  {
    id: "04",
    nombre: "Rodrigo Amezcua",
    cargo: "CEO & Co-Founder",
    empresa: "Clip México",
    vertical: "Fintech · Pagos",
    img: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=480&q=80&fit=crop",
    imgPos: "center 12%",
  },
  {
    id: "05",
    nombre: "Valeria Ocampo",
    cargo: "Directora de IA",
    empresa: "Telmex / AMXL",
    vertical: "Telecomunicaciones",
    img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=480&q=80&fit=crop",
    imgPos: "center 22%",
  },
  {
    id: "06",
    nombre: "Fernando Leal",
    cargo: "Head of Machine Learning",
    empresa: "MercadoLibre",
    vertical: "eCommerce · Logística",
    img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=480&q=80&fit=crop",
    imgPos: "center 10%",
  },
];

export default function JuradoSection() {
  return (
    <section
      id="jurado"
      className="relative w-full bg-void"
      style={{
        paddingTop: "clamp(5rem,12vh,9rem)",
        paddingBottom: "clamp(5rem,12vh,9rem)",
        paddingLeft: "clamp(1.2rem,5vw,5rem)",
        paddingRight: "clamp(1.2rem,5vw,5rem)",
      }}
      data-mirada-module
      data-mirada-title="Jurado · 06 voces"
    >
      <div className="max-w-[1440px] mx-auto flex flex-col gap-12 lg:gap-16">

        <header className="flex flex-col gap-4 max-w-[52ch]">
          <p
            className="font-mono uppercase text-white/30"
            style={{ fontSize: "0.6rem", letterSpacing: "0.42em" }}
          >
            Jurado · 2027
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
            Las mentes<br />que deciden.
          </h2>
          <p
            className="font-sans text-white/45"
            style={{ fontSize: "clamp(13px,1.2vw,16px)", lineHeight: 1.65, fontWeight: 350 }}
          >
            Líderes que han transformado sus industrias con inteligencia artificial.
            Su criterio es el estándar.
          </p>
          <div
            aria-hidden
            style={{ width: "clamp(48px,8vw,80px)", height: "1px", background: "rgba(255,255,255,0.22)", marginTop: "0.25rem" }}
          />
        </header>

        <div
          className="grid gap-[1px]"
          style={{ gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}
        >
          {JURADO.map((j) => (
            <div
              key={j.id}
              className="group relative overflow-hidden"
              style={{ minHeight: "clamp(300px,38vh,420px)" }}
            >
              {/* Photo */}
              <div
                aria-hidden
                className="absolute inset-0 transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
                style={{
                  backgroundImage: `url(${j.img})`,
                  backgroundSize: "cover",
                  backgroundPosition: j.imgPos,
                  filter: "grayscale(1) contrast(1.08)",
                }}
              />

              {/* Gradient overlay */}
              <div
                aria-hidden
                className="absolute inset-0 transition-opacity duration-700 group-hover:opacity-80"
                style={{
                  background:
                    "linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.6) 50%, rgba(0,0,0,0.1) 100%)",
                }}
              />

              {/* Hover hairline border */}
              <div
                aria-hidden
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.28)" }}
              />

              {/* Content */}
              <div
                className="absolute bottom-0 left-0 right-0 flex flex-col gap-1"
                style={{ padding: "clamp(1.2rem,3vh,2rem)" }}
              >
                <p
                  className="font-mono text-white/30 tabular-nums"
                  style={{ fontSize: "0.58rem", letterSpacing: "0.28em" }}
                >
                  {j.id} — {j.vertical}
                </p>
                <p
                  className="font-serif italic text-white"
                  style={{
                    fontSize: "clamp(18px,1.8vw,24px)",
                    lineHeight: 1.05,
                    letterSpacing: "-0.02em",
                    fontVariationSettings: '"opsz" 72, "SOFT" 0',
                  }}
                >
                  {j.nombre}
                </p>
                <p
                  className="font-sans text-white/50"
                  style={{ fontSize: "clamp(11px,1vw,13px)", fontWeight: 350, lineHeight: 1.4 }}
                >
                  {j.cargo} · {j.empresa}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
