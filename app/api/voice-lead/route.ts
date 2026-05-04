import { NextResponse } from "next/server";

/**
 * /api/voice-lead
 *
 * Lead capture endpoint for the voice mode. Receives the form payload
 * (name, email, phone, optional message + the conversation transcript)
 * and forwards to:
 *
 *   - N8N_LEAD_WEBHOOK_URL  (recommended · custom n8n flow that:
 *      · saves to HubSpot contact
 *      · sends confirmation email via SMTP / SendGrid
 *      · forwards a copy to the team inbox so they know the lead's email
 *        was reachable)
 *   - or, if not set, the existing universal-inbound n8n webhook used by
 *     the on-page brief forms (NEXT_PUBLIC_N8N_WEBHOOK_BASE/contacto).
 *
 * Returns { ok: true } on success, { ok: false, error } on failure.
 */

export const runtime = "edge";

interface VoiceLeadRequest {
  name: string;
  email?: string;
  phone?: string;
  /** Free-form message · what they want, additional context */
  message?: string;
  /** Whether they prefer email vs WhatsApp · helps team prioritize */
  preferredChannel?: "email" | "whatsapp" | "both";
  /** The conversation transcript so the team has context */
  transcript?: { role: "user" | "assistant"; text: string }[];
  /** Page they were on when they converted */
  pathname?: string;
}

export async function POST(req: Request) {
  let body: VoiceLeadRequest;
  try {
    body = (await req.json()) as VoiceLeadRequest;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  const name = (body.name || "").trim();
  const email = (body.email || "").trim();
  const phone = (body.phone || "").trim();
  if (!name || (!email && !phone)) {
    return NextResponse.json(
      { ok: false, error: "Falta nombre + (email o teléfono)" },
      { status: 400 },
    );
  }

  const customLeadUrl = process.env.N8N_LEAD_WEBHOOK_URL;
  const fallbackBase =
    process.env.NEXT_PUBLIC_N8N_WEBHOOK_BASE ||
    "https://n8n.victor-ia.com.mx/webhook";
  const url = customLeadUrl || `${fallbackBase}/voice-lead`;

  const enriched = {
    source: "voice-mode",
    name,
    email: email || null,
    phone: phone || null,
    message: body.message || null,
    preferredChannel: body.preferredChannel || (email ? "email" : "whatsapp"),
    transcript: body.transcript || [],
    pathname: body.pathname || "/",
    submittedAt: new Date().toISOString(),
  };

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enriched),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: `Server responded with ${res.status}` },
        { status: 502 },
      );
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[voice-lead] webhook submission failed", err);
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Network error · could not reach the webhook",
      },
      { status: 502 },
    );
  }
}
