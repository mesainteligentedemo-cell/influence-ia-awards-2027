/**
 * n8n webhook posting · centralized so every BriefForm in every vertical
 * goes through the same plumbing. Each vertical posts to a different n8n
 * webhook URL · n8n routes to the corresponding HubSpot pipeline:
 *   - "arquitectura" → HubSpot pipeline "Intelligence Architecture"
 *   - "cine"         → HubSpot pipeline "Cine & Commercials"
 *   - "ecosistema"   → HubSpot pipeline "Capacitación & Analítica"
 *   - "executive"    → HubSpot pipeline "Executive Concierge"
 *   - "ingenieria"   → HubSpot pipeline "Engineering & Automation"
 *   - "contacto"     → HubSpot pipeline "Universal Inbound"
 *
 * Webhook URLs configured per environment via NEXT_PUBLIC_N8N_WEBHOOK_BASE
 * (e.g. https://n8n.victor-ia.com.mx/webhook). Per-vertical path is appended.
 *
 * The function fails gracefully · if the webhook is unreachable, the user
 * sees a friendly error and we log to console for follow-up.
 */
export type VerticalKey =
  | "arquitectura"
  | "cine"
  | "ecosistema"
  | "executive"
  | "ingenieria"
  | "contacto";

export interface BriefSubmission {
  vertical: VerticalKey;
  name: string;
  email: string;
  company?: string;
  phone?: string;
  message: string;
  /** Free-form metadata · whatever the vertical-specific form added */
  meta?: Record<string, string | number | boolean | null>;
  /** Source page path · auto-populated */
  source?: string;
  /** Timestamp ISO · auto-populated */
  submittedAt?: string;
}

const WEBHOOK_BASE =
  process.env.NEXT_PUBLIC_N8N_WEBHOOK_BASE ||
  "https://n8n.victor-ia.com.mx/webhook";

export async function submitBrief(
  payload: BriefSubmission,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const enriched: BriefSubmission = {
    ...payload,
    source: typeof window !== "undefined" ? window.location.pathname : "/",
    submittedAt: new Date().toISOString(),
  };

  try {
    const res = await fetch(`${WEBHOOK_BASE}/${payload.vertical}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enriched),
    });
    if (!res.ok) {
      return {
        ok: false,
        error: `Server responded with ${res.status}`,
      };
    }
    return { ok: true };
  } catch (err) {
    console.error("[n8n] webhook submission failed", err);
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Network error · could not reach the webhook",
    };
  }
}
