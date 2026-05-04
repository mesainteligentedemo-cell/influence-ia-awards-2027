"use client";

import { forwardRef, useEffect, useRef, useState } from "react";

interface Props {
  open: boolean;
  /** Optional · pre-fill the name if Víctor already learned it during chat */
  initialName?: string;
  /** Conversation transcript so the team has context in HubSpot */
  transcript?: { role: "user" | "assistant"; text: string }[];
  onClose: () => void;
  /** Fires after the lead was successfully posted */
  onSubmitted: (lead: {
    name: string;
    email?: string;
    phone?: string;
    preferredChannel: "email" | "whatsapp" | "both";
  }) => void;
}

/**
 * LeadCapturePopup · keyboard-typed lead form for voice mode.
 *
 * Voice is great for navigation but bad for spelling email addresses and
 * phone numbers. When Víctor detects interest in the services, we open
 * this modal: the user TYPES name, email, and/or phone (preferred channel
 * for follow-up). We POST to /api/voice-lead which forwards to n8n.
 *
 * Design:
 *   - Centered cyan-rimmed glass card on a void backdrop
 *   - Hairline focus rings
 *   - Validation in-line
 *   - Esc + outside click to dismiss (only when not submitting)
 */
export default function LeadCapturePopup({
  open,
  initialName = "",
  transcript = [],
  onClose,
  onSubmitted,
}: Props) {
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [channel, setChannel] = useState<"email" | "whatsapp" | "both">(
    "email",
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setName(initialName);
      setEmail("");
      setPhone("");
      setChannel("email");
      setError(null);
      setSuccess(false);
      // focus the name field after the modal animates in
      const t = window.setTimeout(() => firstFieldRef.current?.focus(), 240);
      return () => window.clearTimeout(t);
    }
  }, [open, initialName]);

  // Esc to close
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const valid =
    name.trim().length >= 2 &&
    (channel === "whatsapp" ? phone.trim().length >= 8 : isEmail(email)) &&
    (channel !== "both" || phone.trim().length >= 8);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/voice-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim() || undefined,
          phone: phone.trim() || undefined,
          preferredChannel: channel,
          transcript,
          pathname:
            typeof window !== "undefined" ? window.location.pathname : "/",
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!json.ok) {
        throw new Error(json.error || "No pudimos enviar tus datos.");
      }
      setSuccess(true);
      onSubmitted({
        name: name.trim(),
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        preferredChannel: channel,
      });
      // Auto-close after a beat so the user sees the success state
      window.setTimeout(() => onClose(), 2200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-popup-title"
      className="fixed inset-0 z-[950] flex items-center justify-center px-5"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      {/* Backdrop */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(0,8,12,0.88) 0%, rgba(0,0,0,0.96) 70%)",
          animation: "lead-fade-in 320ms cubic-bezier(0.16,1,0.3,1) forwards",
        }}
      />

      <div
        ref={dialogRef}
        className="relative w-full max-w-[460px]"
        style={{
          padding: "clamp(1.6rem, 4vw, 2.2rem)",
          borderRadius: "20px",
          background:
            "linear-gradient(180deg, rgba(22,22,30,0.92) 0%, rgba(8,8,12,0.97) 100%)",
          border: "0.5px solid rgba(0,240,255,0.32)",
          boxShadow:
            "inset 0 1px 0 rgba(255,255,255,0.05), 0 24px 64px rgba(0,0,0,0.7), 0 0 48px rgba(0,240,255,0.18)",
          backdropFilter: "blur(20px) saturate(1.1)",
          WebkitBackdropFilter: "blur(20px) saturate(1.1)",
          animation: "lead-rise-in 480ms cubic-bezier(0.16,1,0.3,1) forwards",
          opacity: 0,
        }}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={() => !submitting && onClose()}
          className="absolute right-4 top-4 flex items-center justify-center rounded-full transition-all hover:scale-110 active:scale-95 disabled:opacity-50"
          style={{
            width: "32px",
            height: "32px",
            background: "rgba(8, 8, 12, 0.6)",
            border: "0.5px solid rgba(0, 240, 255, 0.28)",
          }}
          disabled={submitting}
          aria-label="Cerrar"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-bone-dim"
            style={{ width: "44%", height: "44%" }}
            aria-hidden
          >
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        {success ? (
          <SuccessView name={name.trim()} email={email.trim()} channel={channel} />
        ) : (
          <>
            {/* Header */}
            <p
              className="font-mono uppercase tabular-nums text-cyan font-medium mb-3"
              style={{
                fontSize: "0.55rem",
                letterSpacing: "0.42em",
                textShadow: "0 0 12px rgba(0,240,255,0.45)",
              }}
            >
              · Dejános tus datos ·
            </p>
            <h2
              id="lead-popup-title"
              className="font-serif italic font-normal mb-2"
              style={{
                fontSize: "clamp(22px, 4.4vw, 30px)",
                lineHeight: "1.1",
                letterSpacing: "-0.025em",
                color: "#E8F2F0",
                textShadow:
                  "0 1px 0 rgba(0,0,0,0.5), 0 0 28px rgba(0,240,255,0.18)",
              }}
            >
              Te contactamos en breve.
            </h2>
            <p
              className="font-sans font-light text-bone-dim/80 mb-6"
              style={{ fontSize: "13.5px", lineHeight: "1.55" }}
            >
              Te llega un correo de confirmación al instante.
            </p>

            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-4"
              autoComplete="on"
              noValidate
            >
              <Field
                ref={firstFieldRef}
                label="Nombre completo"
                type="text"
                value={name}
                onChange={setName}
                autoComplete="name"
                required
                placeholder="ej. Pablo Solar"
              />

              <ChannelToggle value={channel} onChange={setChannel} />

              {(channel === "email" || channel === "both") && (
                <Field
                  label="Correo electrónico"
                  type="email"
                  inputMode="email"
                  value={email}
                  onChange={setEmail}
                  autoComplete="email"
                  required
                  placeholder="tu@correo.com"
                />
              )}
              {(channel === "whatsapp" || channel === "both") && (
                <Field
                  label="WhatsApp · 10 dígitos"
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={setPhone}
                  autoComplete="tel"
                  required
                  placeholder="55 1234 5678"
                />
              )}

              {error && (
                <p
                  role="alert"
                  className="font-mono uppercase tabular-nums text-magenta font-medium"
                  style={{
                    fontSize: "0.5rem",
                    letterSpacing: "0.32em",
                    textShadow: "0 0 12px rgba(255,46,196,0.5)",
                  }}
                >
                  · {error} ·
                </p>
              )}

              <button
                type="submit"
                disabled={!valid || submitting}
                className="group relative inline-flex items-center justify-center gap-3 rounded-2xl border-0 cursor-pointer disabled:cursor-not-allowed transition-all"
                style={{
                  marginTop: "0.4rem",
                  padding: "0.95rem 1.4rem",
                  background:
                    valid && !submitting
                      ? "linear-gradient(180deg, rgba(0,240,255,0.18) 0%, rgba(0,240,255,0.08) 100%)"
                      : "rgba(245,240,229,0.04)",
                  border: `0.5px solid ${valid && !submitting ? "rgba(0,240,255,0.55)" : "rgba(245,240,229,0.12)"}`,
                  boxShadow:
                    valid && !submitting
                      ? "inset 0 1px 0 rgba(255,255,255,0.08), 0 0 24px rgba(0,240,255,0.22)"
                      : "none",
                  opacity: valid && !submitting ? 1 : 0.45,
                }}
              >
                <span
                  className="font-mono uppercase font-semibold"
                  style={{
                    fontSize: "13px",
                    letterSpacing: "0.32em",
                    color: "#E8F2F0",
                    textShadow:
                      valid && !submitting
                        ? "0 0 16px rgba(0,240,255,0.4)"
                        : "none",
                  }}
                >
                  {submitting ? "Enviando…" : "Enviar"}
                </span>
                {!submitting && (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-cyan transition-transform duration-500 group-hover:translate-x-1"
                    style={{ width: "18px", height: "18px" }}
                    aria-hidden
                  >
                    <path d="M5 12h14M13 5l7 7-7 7" />
                  </svg>
                )}
              </button>

              <p
                className="font-mono uppercase tabular-nums text-bone-dim/60"
                style={{
                  fontSize: "0.45rem",
                  letterSpacing: "0.28em",
                  lineHeight: "1.7",
                  textAlign: "center",
                  marginTop: "0.4rem",
                }}
              >
                · datos solo para contacto · sin spam ·
              </p>
            </form>
          </>
        )}
      </div>

      <style jsx>{`
        @keyframes lead-fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes lead-rise-in {
          from {
            opacity: 0;
            transform: translateY(16px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </div>
  );
}

/* ── form field ──────────────────────────────────────────────────── */

interface FieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  autoComplete?: string;
  placeholder?: string;
  required?: boolean;
}

const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  {
    label,
    value,
    onChange,
    type = "text",
    inputMode,
    autoComplete,
    placeholder,
    required,
  },
  ref,
) {
  return (
    <label className="flex flex-col gap-2">
      <span
        className="font-mono uppercase tabular-nums text-cyan/85 font-medium"
        style={{
          fontSize: "0.5rem",
          letterSpacing: "0.32em",
        }}
      >
        {label}
      </span>
      <input
        ref={ref}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent border-0 px-0 py-2 outline-none text-bone font-sans w-full"
        style={{
          fontSize: "16px", // ≥16 prevents iOS zoom on focus
          lineHeight: "1.4",
          borderBottom: "0.5px solid rgba(0,240,255,0.32)",
          transition: "border-color 220ms ease",
        }}
        onFocus={(e) =>
          (e.currentTarget.style.borderBottom =
            "0.5px solid rgba(0,240,255,0.85)")
        }
        onBlur={(e) =>
          (e.currentTarget.style.borderBottom =
            "0.5px solid rgba(0,240,255,0.32)")
        }
      />
    </label>
  );
});

/* ── channel toggle ──────────────────────────────────────────────── */

function ChannelToggle({
  value,
  onChange,
}: {
  value: "email" | "whatsapp" | "both";
  onChange: (v: "email" | "whatsapp" | "both") => void;
}) {
  const opts: { id: "email" | "whatsapp" | "both"; label: string }[] = [
    { id: "email", label: "Email" },
    { id: "whatsapp", label: "WhatsApp" },
    { id: "both", label: "Ambos" },
  ];
  return (
    <div className="flex gap-2" role="radiogroup" aria-label="Canal preferido">
      {opts.map((o) => {
        const active = value === o.id;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.id)}
            className="flex-1 rounded-full font-mono uppercase tabular-nums font-medium transition-all"
            style={{
              fontSize: "0.5rem",
              letterSpacing: "0.32em",
              padding: "0.7rem 0.4rem",
              color: active ? "#00F0FF" : "rgba(232,242,240,0.55)",
              background: active
                ? "rgba(0,240,255,0.12)"
                : "rgba(245,240,229,0.03)",
              border: `0.5px solid ${active ? "rgba(0,240,255,0.55)" : "rgba(245,240,229,0.12)"}`,
              textShadow: active ? "0 0 10px rgba(0,240,255,0.45)" : "none",
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ── success state ───────────────────────────────────────────────── */

function SuccessView({
  name,
  email,
  channel,
}: {
  name: string;
  email: string;
  channel: "email" | "whatsapp" | "both";
}) {
  const where =
    channel === "whatsapp"
      ? "por WhatsApp"
      : channel === "both"
        ? "por ambos canales"
        : "a tu correo";
  return (
    <div className="flex flex-col items-center gap-4 py-3 text-center">
      <span
        aria-hidden
        className="text-cyan"
        style={{
          fontSize: "clamp(40px, 8vw, 56px)",
          lineHeight: "1",
          fontWeight: 200,
          filter: "drop-shadow(0 0 22px rgba(0,240,255,0.55))",
        }}
      >
        ✓
      </span>
      <p
        className="font-mono uppercase tabular-nums text-cyan font-medium"
        style={{
          fontSize: "0.55rem",
          letterSpacing: "0.42em",
          textShadow: "0 0 12px rgba(0,240,255,0.5)",
        }}
      >
        · enviado ·
      </p>
      <h3
        className="font-serif italic font-normal text-bone"
        style={{
          fontSize: "clamp(20px, 3.6vw, 26px)",
          letterSpacing: "-0.02em",
          lineHeight: "1.2",
        }}
      >
        Listo, {name}.
      </h3>
      <p
        className="font-sans font-light text-bone-dim/85"
        style={{ fontSize: "13.5px", lineHeight: "1.55", maxWidth: "30ch" }}
      >
        Te llega confirmación {where}{email ? ` (${email})` : ""}.
        El equipo te contacta en menos de 24 horas.
      </p>
    </div>
  );
}

/* ── helpers ─────────────────────────────────────────────────────── */

function isEmail(s: string): boolean {
  // Sufficient permissive pattern · n8n / HubSpot do final validation
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
}
