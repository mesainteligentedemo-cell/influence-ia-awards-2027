"use client";

import { useState } from "react";
import { submitBrief, type VerticalKey } from "@/lib/n8n-webhook";

interface Props {
  vertical: VerticalKey;
  /** Optional headline shown above the form · brand voice */
  title?: string;
  /** Optional description · short */
  description?: string;
  /** Vertical-specific extra fields (key → label) · all optional · single-line text only */
  extraFields?: Array<{ key: string; label: string; placeholder?: string }>;
}

/**
 * BriefForm · reusable across all 5 verticales + universal /contacto.
 * Posts to n8n webhook · n8n routes to corresponding HubSpot pipeline.
 *
 * Brand-coded:
 *   - Hairline-only inputs (no boxes · just bottom border that brightens to cyan on focus)
 *   - Floating labels (placeholder transitions to top label on focus or value)
 *   - Submit = SUMÉRGETE-style luxury text CTA (uppercase mono · per-letter glow)
 *   - Success / error states styled in brand
 *   - Honors prefers-reduced-motion
 */
export default function BriefForm({
  vertical,
  title = "Empieza el proyecto.",
  description = "Cuéntanos lo que tienes en mente.",
  extraFields = [],
}: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [extras, setExtras] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "submitting") return;
    setStatus("submitting");
    setErrorMsg("");
    const result = await submitBrief({
      vertical,
      name,
      email,
      company: company || undefined,
      phone: phone || undefined,
      message,
      meta: extras,
    });
    if (result.ok) {
      setStatus("success");
    } else {
      setStatus("error");
      setErrorMsg(result.error);
    }
  };

  if (status === "success") {
    return (
      <div className="w-full max-w-[520px] mx-auto text-center py-12">
        <span
          className="font-mono uppercase tabular-nums text-cyan font-medium block mb-4"
          style={{
            fontSize: "0.55rem",
            letterSpacing: "0.42em",
          }}
        >
          · Recibido ·
        </span>
        <h3
          className="font-serif italic font-normal mb-4"
          style={{
            fontSize: "clamp(28px, 5vw, 40px)",
            color: "#E8F2F0",
            letterSpacing: "-0.025em",
          }}
        >
          Lo tenemos.
        </h3>
        <p
          className="font-sans font-light text-bone-dim max-w-[42ch] mx-auto"
          style={{ fontSize: "clamp(14px, 1.4vw, 16px)", lineHeight: "1.55" }}
        >
          Te respondemos en menos de 24 horas. Si es urgente, encuéntranos
          directamente en{" "}
          <a
            href="mailto:hello@victor-ia.com.mx"
            className="text-cyan hover:opacity-70 transition-opacity"
          >
            hello@victor-ia.com.mx
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="w-full max-w-[520px] mx-auto flex flex-col gap-5"
    >
      {(title || description) && (
        <div className="text-center mb-2">
          {title && (
            <h3
              className="font-serif italic font-normal mb-2"
              style={{
                fontSize: "clamp(26px, 4.6vw, 38px)",
                color: "#E8F2F0",
                letterSpacing: "-0.025em",
              }}
            >
              {title}
            </h3>
          )}
          {description && (
            <p
              className="font-sans font-light text-bone-dim max-w-[42ch] mx-auto"
              style={{ fontSize: "clamp(13px, 1.4vw, 15px)", lineHeight: "1.55" }}
            >
              {description}
            </p>
          )}
        </div>
      )}

      <Field label="Nombre" required value={name} onChange={setName} />
      <Field label="Correo" required type="email" value={email} onChange={setEmail} />
      <Field label="Empresa" value={company} onChange={setCompany} />
      <Field label="WhatsApp" type="tel" value={phone} onChange={setPhone} />
      {extraFields.map((f) => (
        <Field
          key={f.key}
          label={f.label}
          placeholder={f.placeholder}
          value={extras[f.key] ?? ""}
          onChange={(v) => setExtras((prev) => ({ ...prev, [f.key]: v }))}
        />
      ))}
      <Field
        label="Cuéntanos"
        required
        multiline
        value={message}
        onChange={setMessage}
      />

      {status === "error" && errorMsg && (
        <p
          className="font-mono uppercase text-magenta tabular-nums text-center"
          style={{
            fontSize: "0.55rem",
            letterSpacing: "0.32em",
          }}
        >
          · No pudimos enviar · {errorMsg} · Reintentar
        </p>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="self-center mt-4 group relative inline-flex items-center bg-transparent border-0 cursor-pointer disabled:opacity-50 disabled:cursor-wait"
        style={{
          gap: "clamp(0.85rem, 1.8vw, 1.2rem)",
          padding: "clamp(0.7rem, 1.4vw, 0.9rem) clamp(1rem, 2vw, 1.4rem)",
          transition: "transform 280ms cubic-bezier(0.16,1,0.3,1)",
        }}
      >
        <span
          className="relative whitespace-nowrap font-mono uppercase font-semibold inline-flex"
          style={{
            fontSize: "clamp(14px, 2.2vw, 18px)",
            letterSpacing: "0.32em",
            lineHeight: "1",
            color: "#E8F2F0",
            textShadow: "0 0 16px rgba(0,240,255,0.4)",
          }}
        >
          {status === "submitting" ? "ENVIANDO" : "ENVIAR"}
        </span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-cyan transition-transform duration-500 group-hover:translate-x-1"
          style={{
            width: "16px",
            height: "16px",
            filter: "drop-shadow(0 0 8px rgba(0,240,255,0.4))",
          }}
          aria-hidden
        >
          <path d="M5 12h14M13 5l7 7-7 7" />
        </svg>
      </button>
    </form>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  multiline?: boolean;
  placeholder?: string;
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  multiline = false,
  placeholder,
}: FieldProps) {
  const [focused, setFocused] = useState(false);
  const floating = focused || value.length > 0;

  return (
    <label className="relative block">
      <span
        className="font-mono uppercase tabular-nums text-bone-dim font-medium block mb-1.5"
        style={{
          fontSize: floating ? "0.5rem" : "0.55rem",
          letterSpacing: "0.32em",
          color: focused ? "#00F0FF" : undefined,
          transition: "color 200ms ease, font-size 200ms ease",
        }}
      >
        {label}
        {required && <span className="text-magenta ml-1">·</span>}
      </span>
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          required={required}
          placeholder={placeholder}
          rows={3}
          className="w-full bg-transparent border-0 outline-none resize-none text-bone font-sans font-light"
          style={{
            fontSize: "1rem",
            lineHeight: "1.5",
            paddingBottom: "0.5rem",
            borderBottom: focused
              ? "1px solid rgba(0,240,255,0.7)"
              : "1px solid rgba(232,242,240,0.18)",
            transition: "border-color 300ms ease",
          }}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          required={required}
          placeholder={placeholder}
          className="w-full bg-transparent border-0 outline-none text-bone font-sans font-light"
          style={{
            fontSize: "1rem",
            paddingBottom: "0.5rem",
            borderBottom: focused
              ? "1px solid rgba(0,240,255,0.7)"
              : "1px solid rgba(232,242,240,0.18)",
            transition: "border-color 300ms ease",
          }}
        />
      )}
    </label>
  );
}
