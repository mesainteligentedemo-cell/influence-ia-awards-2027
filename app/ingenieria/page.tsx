"use client";

import Nav from "@/components/shared/Nav";
import BriefForm from "@/components/shared/BriefForm";
import Footer from "@/components/Footer";

/**
 * /ingenieria · Implementation & Automation
 *
 * UX personality: TERMINAL / CODE · automation flows visualized · technical
 * Scroll pattern: vertical with node-graph reveals (placeholder · React Flow recommended)
 *
 * Module sequence:
 *   1. Hero · "infrastructure for AI flows" + ASCII-style node graph hint
 *   2. Anti-positioning manifesto (re social media)
 *   3. Capabilities · 4 lines (IA flows · data · prompt eng · pauta digital)
 *   4. Stack transparente · n8n / HubSpot / Supabase / Anthropic / Higgsfield
 *   5. Casos · 3 automation projects (placeholder)
 *   6. Brief form · n8n → HubSpot pipeline "ingenieria"
 *   7. Footer
 */
export default function IngenieriaPage() {
  return (
    <>
      <Nav />
      <main className="relative bg-void min-h-screen">
        {/* HERO · terminal aesthetic */}
        <section
          data-mirada-module
          data-mirada-title="Hero · terminal"
          className="relative w-full overflow-hidden"
          style={{
            minHeight: "100svh",
            paddingTop: "calc(env(safe-area-inset-top, 0px) + 5rem)",
            paddingBottom: "4rem",
            paddingLeft: "clamp(1.5rem, 5vw, 5rem)",
            paddingRight: "clamp(1.5rem, 5vw, 5rem)",
          }}
        >
          {/* Diagonal scan line bg */}
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage:
                "linear-gradient(135deg, rgba(0,240,255,0.04) 1px, transparent 1px)",
              backgroundSize: "16px 16px",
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

          <div className="relative max-w-[1200px] mx-auto flex flex-col gap-6 lg:gap-8">
            <p
              className="font-mono uppercase text-cyan font-medium tabular-nums"
              style={{
                fontSize: "clamp(0.5rem, 1.05vw, 0.58rem)",
                letterSpacing: "0.42em",
              }}
            >
              · 05 · Ingeniería &amp; Automation
            </p>
            <h1
              className="font-serif font-normal"
              style={{
                fontSize: "clamp(38px, 8.4vw, 96px)",
                lineHeight: "0.98",
                letterSpacing: "-0.03em",
                color: "#E8F2F0",
                maxWidth: "20ch",
                textShadow:
                  "0 1px 0 rgba(0,0,0,0.5), 0 0 36px rgba(0,240,255,0.15)",
              }}
            >
              No hacemos posts.{" "}
              <em
                className="italic"
                style={{
                  color: "#00F0FF",
                  textShadow: "0 0 28px rgba(0,240,255,0.4)",
                }}
              >
                Construimos
              </em>{" "}
              la infraestructura.
            </h1>
            <p
              className="font-sans font-light text-bone-dim max-w-[56ch]"
              style={{ fontSize: "clamp(15px, 1.7vw, 18px)", lineHeight: "1.6" }}
            >
              Setups de equipos para flujos de IA · analítica de datos · prompt
              engineering · pauta digital. La arquitectura técnica que escala lo
              que ya funciona.
            </p>

            {/* ASCII-style node graph hint */}
            <pre
              aria-hidden
              className="font-mono text-cyan/60 hidden md:block"
              style={{
                fontSize: "0.65rem",
                lineHeight: "1.4",
                marginTop: "2rem",
                letterSpacing: "0",
                textShadow: "0 0 8px rgba(0,240,255,0.3)",
              }}
            >{`
[trigger] ─── [LLM call] ─── [HubSpot upsert] ─── [WhatsApp out]
              │                       │
              └── [Supabase log] ──── [Slack alert]
            `}</pre>
          </div>
        </section>

        {/* CAPABILITIES · 4 lines */}
        <section
          data-mirada-module
          data-mirada-title="Capacidades · 04 verticales"
          className="relative w-full"
          style={{
            paddingTop: "clamp(4rem, 10vh, 8rem)",
            paddingBottom: "clamp(4rem, 10vh, 8rem)",
            paddingLeft: "clamp(1.5rem, 5vw, 5rem)",
            paddingRight: "clamp(1.5rem, 5vw, 5rem)",
          }}
        >
          <div className="max-w-[1100px] mx-auto flex flex-col gap-10">
            <header className="flex flex-col gap-3">
              <p
                className="font-mono uppercase text-cyan font-medium tabular-nums"
                style={{ fontSize: "0.55rem", letterSpacing: "0.42em" }}
              >
                · 04 verticales técnicos
              </p>
              <h2
                className="font-serif italic font-normal text-bone"
                style={{
                  fontSize: "clamp(28px, 5vw, 48px)",
                  lineHeight: "1.05",
                  letterSpacing: "-0.025em",
                }}
              >
                Lo que sabemos hacer.
              </h2>
            </header>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                ["IA flows", "Agentes · automation pipelines · n8n · HubSpot integrations · custom edge functions."],
                ["Data analytics", "Supabase · pipelines de eventos · dashboards · cohort analysis · attribution."],
                ["Prompt engineering", "Sistemas de prompts versionados · tests reproducibles · evals con datasets."],
                ["Pauta digital", "Setups de Meta · Google Ads · LinkedIn · medición pixel-perfect · attribution multi-touch."],
              ].map(([t, b]) => (
                <li
                  key={t}
                  className="rounded-2xl"
                  style={{
                    padding: "1.6rem 1.4rem",
                    background:
                      "linear-gradient(180deg, rgba(22,22,30,0.72), rgba(8,8,12,0.92))",
                    border: "0.5px solid rgba(0,240,255,0.18)",
                    boxShadow:
                      "inset 0 1px 0 rgba(255,255,255,0.04), 0 12px 36px rgba(0,0,0,0.5)",
                  }}
                >
                  <h3
                    className="font-serif italic font-normal text-bone mb-2"
                    style={{ fontSize: "1.4rem", letterSpacing: "-0.02em" }}
                  >
                    {t}
                  </h3>
                  <p
                    className="font-mono uppercase text-bone-dim/80 font-medium"
                    style={{
                      fontSize: "0.5rem",
                      letterSpacing: "0.28em",
                      lineHeight: "1.7",
                    }}
                  >
                    {b}
                  </p>
                </li>
              ))}
            </ul>

            {/* Anti-positioning · explicit re social media */}
            <p
              className="font-mono uppercase text-magenta/70 font-medium tabular-nums max-w-[60ch]"
              style={{
                fontSize: "0.5rem",
                letterSpacing: "0.32em",
                lineHeight: "1.85",
                marginTop: "1rem",
              }}
            >
              · No ofrecemos administración de redes sociales · nos enfocamos en la arquitectura de la conversión ·
            </p>
          </div>
        </section>

        {/* STACK · transparent */}
        <section
          data-mirada-module
          data-mirada-title="Stack · transparente"
          className="relative w-full"
          style={{
            paddingTop: "clamp(2rem, 6vh, 4rem)",
            paddingBottom: "clamp(4rem, 10vh, 8rem)",
            paddingLeft: "clamp(1.5rem, 5vw, 5rem)",
            paddingRight: "clamp(1.5rem, 5vw, 5rem)",
          }}
        >
          <div className="max-w-[1100px] mx-auto flex flex-col gap-6">
            <p
              className="font-mono uppercase text-cyan/60 font-medium tabular-nums"
              style={{ fontSize: "0.5rem", letterSpacing: "0.42em" }}
            >
              · Stack ·
            </p>
            <ul
              className="font-mono text-bone-dim flex flex-wrap gap-x-5 gap-y-2"
              style={{
                fontSize: "clamp(0.75rem, 1.4vw, 0.9rem)",
                letterSpacing: "0.08em",
              }}
            >
              {[
                "n8n",
                "HubSpot",
                "Supabase",
                "OpenAI",
                "Anthropic",
                "Higgsfield",
                "Vercel",
                "Cloudflare",
                "Stripe",
                "Twilio",
              ].map((s, i) => (
                <li key={s} className="flex items-center gap-3">
                  {i > 0 && (
                    <span
                      aria-hidden
                      className="text-cyan/40"
                      style={{ fontSize: "0.6em" }}
                    >
                      ·
                    </span>
                  )}
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CASOS · 03 automatizaciones */}
        <section
          data-mirada-module
          data-mirada-title="Casos · 03 automatizaciones"
          className="relative w-full"
          style={{
            paddingTop: "clamp(2rem, 6vh, 4rem)",
            paddingBottom: "clamp(4rem, 10vh, 8rem)",
            paddingLeft: "clamp(1.5rem, 5vw, 5rem)",
            paddingRight: "clamp(1.5rem, 5vw, 5rem)",
          }}
        >
          <div className="max-w-[1100px] mx-auto flex flex-col gap-8">
            <header className="flex flex-col gap-3">
              <p
                className="font-mono uppercase text-cyan font-medium tabular-nums"
                style={{ fontSize: "0.55rem", letterSpacing: "0.42em" }}
              >
                · Casos · 03 automatizaciones
              </p>
              <h2
                className="font-serif italic font-normal text-bone"
                style={{
                  fontSize: "clamp(28px, 5vw, 48px)",
                  lineHeight: "1.05",
                  letterSpacing: "-0.025em",
                }}
              >
                Flujos que ya corren solos.
              </h2>
            </header>

            <ol className="flex flex-col gap-3">
              {[
                {
                  num: "01",
                  cliente: "Grupo inmobiliario · 14 sucursales",
                  titulo: "Pipeline leads → WhatsApp en 90 segundos",
                  desc: "n8n recibe el lead del formulario web, llama a Claude para generar mensaje personalizado según el tipo de propiedad, dispara WhatsApp Business API. Tasa de respuesta +340% vs equipo manual.",
                  stack: ["n8n", "Claude API", "WhatsApp Business", "HubSpot CRM"],
                  metric: "+340% respuesta",
                },
                {
                  num: "02",
                  cliente: "eCommerce fashion · 80k SKUs",
                  titulo: "Chatbot multicanal con memoria de historial",
                  desc: "Agente Claude conectado a Supabase con historial de compras. Responde dudas de talla, disponibilidad y estado de pedido. Resuelve el 78% de tickets sin intervención humana.",
                  stack: ["Claude API", "Supabase", "Instagram DM", "Shopify"],
                  metric: "78% tickets resueltos",
                },
                {
                  num: "03",
                  cliente: "Cadena de restaurantes · 22 ubicaciones",
                  titulo: "Dashboard de analítica operativa en tiempo real",
                  desc: "Pipeline de eventos desde TPV → Supabase → dashboard de métricas por hora. Detección automática de anomalías de inventario y alertas a gerencia vía Slack antes de que se agote.",
                  stack: ["Supabase Realtime", "Vercel", "Slack API", "n8n"],
                  metric: "0 faltantes en 60 días",
                },
              ].map((c) => (
                <li
                  key={c.num}
                  className="group rounded-2xl"
                  style={{
                    padding: "clamp(1.4rem, 3vh, 2rem) clamp(1.4rem, 3vw, 2rem)",
                    background: "linear-gradient(180deg, rgba(22,22,30,0.72), rgba(8,8,12,0.92))",
                    border: "0.5px solid rgba(0,240,255,0.18)",
                    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04), 0 12px 36px rgba(0,0,0,0.5)",
                  }}
                >
                  <div className="flex flex-col lg:flex-row gap-5 lg:gap-10">
                    {/* Left */}
                    <div className="flex flex-col gap-2" style={{ minWidth: "clamp(120px,18vw,220px)" }}>
                      <p
                        className="font-serif italic text-cyan font-normal"
                        style={{ fontSize: "1rem", letterSpacing: "-0.02em", textShadow: "0 0 12px rgba(0,240,255,0.5)" }}
                      >
                        {c.num}
                      </p>
                      <p
                        className="font-mono uppercase text-bone-dim/60"
                        style={{ fontSize: "0.46rem", letterSpacing: "0.28em", lineHeight: "1.6" }}
                      >
                        {c.cliente}
                      </p>
                      <p
                        className="font-mono uppercase tabular-nums"
                        style={{
                          fontSize: "0.5rem",
                          letterSpacing: "0.24em",
                          color: "rgba(0,240,255,0.7)",
                          marginTop: "0.5rem",
                          border: "0.5px solid rgba(0,240,255,0.3)",
                          padding: "0.25rem 0.6rem",
                          display: "inline-block",
                          textShadow: "0 0 8px rgba(0,240,255,0.3)",
                        }}
                      >
                        {c.metric}
                      </p>
                    </div>

                    {/* Right */}
                    <div className="flex flex-col gap-3 flex-1">
                      <h3
                        className="font-serif italic font-normal text-bone"
                        style={{ fontSize: "clamp(18px, 2vw, 24px)", letterSpacing: "-0.025em", lineHeight: "1.05" }}
                      >
                        {c.titulo}
                      </h3>
                      <p
                        className="font-sans font-light text-bone-dim/85"
                        style={{ fontSize: "clamp(13px, 1.2vw, 15px)", lineHeight: "1.65", fontWeight: 350 }}
                      >
                        {c.desc}
                      </p>
                      <ul className="flex flex-wrap gap-1.5">
                        {c.stack.map((s) => (
                          <li
                            key={s}
                            className="font-mono uppercase"
                            style={{
                              fontSize: "0.44rem",
                              letterSpacing: "0.28em",
                              padding: "0.2rem 0.55rem",
                              border: "0.5px solid rgba(0,240,255,0.22)",
                              color: "rgba(0,240,255,0.55)",
                            }}
                          >
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* BRIEF FORM */}
        <section
          data-mirada-module
          data-mirada-title="Brief · ingeniería"
          className="relative w-full"
          style={{
            paddingTop: "clamp(4rem, 10vh, 8rem)",
            paddingBottom: "clamp(4rem, 10vh, 8rem)",
            paddingLeft: "clamp(1.5rem, 5vw, 5rem)",
            paddingRight: "clamp(1.5rem, 5vw, 5rem)",
          }}
        >
          <BriefForm
            vertical="ingenieria"
            title="Conecta los flujos."
            description="Cuéntanos qué tienes corriendo y qué quieres automatizar."
            extraFields={[
              {
                key: "stack_actual",
                label: "Stack actual",
                placeholder: "ej. HubSpot · Notion · Make · ChatGPT",
              },
              {
                key: "objetivo",
                label: "Objetivo principal",
                placeholder: "ej. automation de leads · analítica · pauta",
              },
            ]}
          />
        </section>

        <Footer />
      </main>
    </>
  );
}
