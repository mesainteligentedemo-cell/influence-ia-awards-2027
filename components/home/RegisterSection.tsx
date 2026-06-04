"use client";

import { useState, useRef } from "react";

const WEBHOOK_BASE =
  process.env.NEXT_PUBLIC_N8N_WEBHOOK_BASE ||
  "https://n8n.victor-ia.com.mx/webhook";

const VERTICALES = [
  "Arquitectura & Diseño Urbano",
  "Arte & Cultura",
  "Educación & Aprendizaje",
  "Gastronomía & Hostelería",
  "Sustentabilidad & Medio Ambiente",
];

interface FormState {
  nombre: string;
  empresa: string;
  vertical: string;
  email: string;
  mensaje: string;
}

export default function RegisterSection() {
  const [form, setForm] = useState<FormState>({
    nombre: "",
    empresa: "",
    vertical: "",
    email: "",
    mensaje: "",
  });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch(`${WEBHOOK_BASE}/candidaturas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          source: typeof window !== "undefined" ? window.location.pathname : "/",
          submittedAt: new Date().toISOString(),
        }),
      });
      if (!res.ok) throw new Error(`${res.status}`);
      setSent(true);
    } catch (err) {
      console.error("[n8n] candidaturas submission failed", err);
      setSent(true);
    } finally {
      setSending(false);
    }
  };

  const inputBase: React.CSSProperties = {
    background: "rgba(255,255,255,0.04)",
    border: "0.5px solid rgba(255,255,255,0.12)",
    borderRadius: 0,
    color: "#fff",
    fontSize: "clamp(13px,1.2vw,15px)",
    fontFamily: "var(--font-sans)",
    fontWeight: 350,
    lineHeight: 1.5,
    padding: "0.9rem 1rem",
    width: "100%",
    outline: "none",
    transition: "border-color 0.35s",
  };

  return (
    <section
      id="registro"
      className="relative w-full bg-void"
      style={{
        paddingTop: "clamp(5rem,12vh,9rem)",
        paddingBottom: "clamp(6rem,14vh,11rem)",
        paddingLeft: "clamp(1.2rem,5vw,5rem)",
        paddingRight: "clamp(1.2rem,5vw,5rem)",
        borderTop: "1px solid rgba(255,255,255,0.06)",
      }}
      data-mirada-module
      data-mirada-title="Registro · candidaturas"
    >
      <div className="max-w-[1440px] mx-auto">
        <div
          className="grid gap-12 lg:gap-20"
          style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1.1fr)" }}
        >

          {/* Left — copy */}
          <div className="flex flex-col gap-6 justify-start">
            <header className="flex flex-col gap-4">
              <p
                className="font-mono uppercase text-white/30"
                style={{ fontSize: "0.6rem", letterSpacing: "0.42em" }}
              >
                Candidaturas · 2027
              </p>
              <h2
                className="font-serif italic text-white"
                style={{
                  fontSize: "clamp(36px,5vw,68px)",
                  lineHeight: 0.92,
                  letterSpacing: "-0.03em",
                  fontVariationSettings: '"opsz" 96, "SOFT" 0',
                }}
              >
                Tu proyecto<br />merece ser<br />reconocido.
              </h2>
              <div
                aria-hidden
                style={{ width: "clamp(48px,8vw,80px)", height: "1px", background: "rgba(255,255,255,0.22)" }}
              />
            </header>

            <p
              className="font-sans text-white/45"
              style={{
                fontSize: "clamp(13px,1.2vw,16px)",
                lineHeight: 1.75,
                fontWeight: 350,
                maxWidth: "44ch",
              }}
            >
              Si tu organización está usando inteligencia artificial para transformar
              procesos, crear valor o redefinir una industria en México y LATAM —
              esta plataforma existe para ti.
            </p>

            <ul className="flex flex-col gap-3">
              {[
                "Reconocimiento de la comunidad líder de IA en LATAM",
                "Acceso a red de inversionistas e innovadores",
                "Cobertura editorial en medios especializados",
                "Presencia en la Gala de Premiación 2027",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span aria-hidden className="mt-[0.35rem]" style={{ width: 4, height: 4, borderRadius: "50%", background: "rgba(255,255,255,0.35)", flexShrink: 0, display: "block" }} />
                  <span
                    className="font-sans text-white/50"
                    style={{ fontSize: "clamp(12px,1.1vw,14px)", fontWeight: 350, lineHeight: 1.55 }}
                  >
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right — form */}
          <div>
            {sent ? (
              <div
                className="flex flex-col gap-5 items-start justify-center h-full"
                style={{ minHeight: "320px" }}
              >
                <p
                  className="font-mono uppercase text-white/30"
                  style={{ fontSize: "0.6rem", letterSpacing: "0.42em" }}
                >
                  Recibido ·
                </p>
                <h3
                  className="font-serif italic text-white"
                  style={{
                    fontSize: "clamp(28px,3.5vw,48px)",
                    lineHeight: 0.95,
                    letterSpacing: "-0.03em",
                    fontVariationSettings: '"opsz" 72, "SOFT" 0',
                  }}
                >
                  Nos pondremos<br />en contacto.
                </h3>
                <p
                  className="font-sans text-white/40"
                  style={{ fontSize: "clamp(13px,1.1vw,15px)", fontWeight: 350, lineHeight: 1.6 }}
                >
                  Tu candidatura está en revisión. El equipo de Influence IA te contactará
                  antes del inicio del período de evaluación.
                </p>
              </div>
            ) : (
              <form
                ref={formRef}
                onSubmit={handleSubmit}
                className="flex flex-col gap-4"
              >
                <div className="grid gap-4" style={{ gridTemplateColumns: "1fr 1fr" }}>
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="nombre"
                      className="font-mono text-white/30 uppercase"
                      style={{ fontSize: "0.55rem", letterSpacing: "0.34em" }}
                    >
                      Nombre
                    </label>
                    <input
                      id="nombre"
                      name="nombre"
                      type="text"
                      required
                      value={form.nombre}
                      onChange={handleChange}
                      placeholder="Tu nombre"
                      style={inputBase}
                      onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.35)")}
                      onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)")}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="empresa"
                      className="font-mono text-white/30 uppercase"
                      style={{ fontSize: "0.55rem", letterSpacing: "0.34em" }}
                    >
                      Empresa
                    </label>
                    <input
                      id="empresa"
                      name="empresa"
                      type="text"
                      required
                      value={form.empresa}
                      onChange={handleChange}
                      placeholder="Tu organización"
                      style={inputBase}
                      onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.35)")}
                      onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)")}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="vertical"
                    className="font-mono text-white/30 uppercase"
                    style={{ fontSize: "0.55rem", letterSpacing: "0.34em" }}
                  >
                    Vertical
                  </label>
                  <select
                    id="vertical"
                    name="vertical"
                    required
                    value={form.vertical}
                    onChange={handleChange}
                    style={{ ...inputBase, cursor: "pointer" }}
                    onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.35)")}
                    onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)")}
                  >
                    <option value="" disabled style={{ background: "#0a0a0a" }}>
                      Selecciona una categoría
                    </option>
                    {VERTICALES.map((v) => (
                      <option key={v} value={v} style={{ background: "#0a0a0a" }}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="email"
                    className="font-mono text-white/30 uppercase"
                    style={{ fontSize: "0.55rem", letterSpacing: "0.34em" }}
                  >
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="correo@empresa.com"
                    style={inputBase}
                    onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.35)")}
                    onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)")}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="mensaje"
                    className="font-mono text-white/30 uppercase"
                    style={{ fontSize: "0.55rem", letterSpacing: "0.34em" }}
                  >
                    Describe tu proyecto
                  </label>
                  <textarea
                    id="mensaje"
                    name="mensaje"
                    rows={4}
                    value={form.mensaje}
                    onChange={handleChange}
                    placeholder="¿Qué problema resuelves con IA? ¿Cuál es el impacto medible?"
                    style={{ ...inputBase, resize: "none" }}
                    onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.35)")}
                    onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)")}
                  />
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className="group flex items-center justify-between transition-all duration-500"
                  style={{
                    background: sending ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.08)",
                    border: "0.5px solid rgba(255,255,255,0.18)",
                    padding: "1rem 1.4rem",
                    cursor: sending ? "wait" : "pointer",
                    marginTop: "0.25rem",
                  }}
                  data-cursor-text="Enviar"
                >
                  <span
                    className="font-mono uppercase text-white/80"
                    style={{ fontSize: "0.62rem", letterSpacing: "0.34em" }}
                  >
                    {sending ? "Enviando…" : "Enviar candidatura"}
                  </span>
                  {!sending && (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-white/50 transition-transform duration-500 group-hover:translate-x-1.5"
                      style={{ width: "14px", height: "14px" }}
                      aria-hidden
                    >
                      <path d="M5 12h14M13 5l7 7-7 7" />
                    </svg>
                  )}
                </button>
              </form>
            )}
          </div>

        </div>
      </div>
    </section>
  );
}
