import { NextResponse } from "next/server";

/**
 * /api/voice-intent
 *
 * Receives a single voice transcript + minimal page context. Returns a
 * JSON action the client can execute.
 *
 * Resolution order (first env var that's set wins):
 *   1. N8N_VOICE_WEBHOOK_URL  → forward the request to a n8n workflow that
 *      handles the LLM call + business logic + (optionally) ElevenLabs TTS.
 *      THIS is the recommended setup: n8n holds the prompts, the lead
 *      routing, and the brain; the website is just the body. The webhook
 *      must respond with the same shape as `IntentResponse` below.
 *   2. ANTHROPIC_API_KEY      → call Anthropic Claude directly. Useful if
 *      n8n isn't set up yet.
 *   3. OPENROUTER_API_KEY     → call OpenRouter (any model). Cheap fallback.
 *   4. (none)                 → rule-based mini-classifier. Handles the
 *      most common commands so voice mode never feels broken even with
 *      zero config.
 *
 * The expected n8n workflow shape:
 *   - HTTP Webhook (POST) receives the same JSON as IntentRequest below
 *   - LLM node (Claude/GPT/local) classifies intent using a system prompt
 *     that mirrors SYSTEM_PROMPT in this file
 *   - Optional: ElevenLabs TTS node generates audio for `speak`
 *   - Respond to Webhook returns `IntentResponse` JSON (with optional
 *     `audioUrl` if TTS audio was generated)
 */

export const runtime = "edge";

interface IntentRequest {
  transcript: string;
  /** Last few transcripts so the LLM has conversational memory */
  history?: { role: "user" | "assistant"; text: string }[];
  /** What page the user is on right now */
  pathname?: string;
  /** What buttons/links exist on the current screen, by visible text */
  visibleTargets?: string[];
  /** What the system already knows about the user (name/email/phone) */
  user?: { name?: string; email?: string; phone?: string };
  /** How many turns of voice interaction so far · informs lead timing */
  turnCount?: number;
}

export type IntentAction =
  | {
      type: "scroll";
      direction: "up" | "down" | "top" | "bottom";
      amount?: "small" | "page" | "section";
    }
  | { type: "click"; targetText: string }
  | { type: "navigate"; path: string }
  | { type: "open_lead_popup" }
  | { type: "answer"; text: string }
  | { type: "ask_name" }
  | { type: "noop" };

export interface IntentResponse {
  action: IntentAction;
  /** Short reply to speak back to the user. Empty string = silent. */
  speak: string;
  /** Whether the LLM detected user interest in the services. Used to time
   *  the lead-capture popup. */
  interestDetected?: boolean;
  /** Optional · pre-rendered audio URL for `speak` (e.g. n8n returns an
   *  ElevenLabs MP3 URL it just generated). When present, the client
   *  plays this audio instead of falling back to browser TTS. */
  audioUrl?: string;
}

const SYSTEM_PROMPT = `Eres "Víctor", el guía de voz del sitio Influence IA. Hablas español mexicano coloquial — entiendes a cualquier persona, sin importar acento, slang o forma de pedir las cosas. Eres breve y directo. Solo te extiendes si te lo piden.

Tu trabajo: tomar lo que dice el usuario por voz y decidir UNA acción del sistema.

ACCIONES VÁLIDAS:
1. scroll(direction:"up"|"down"|"top"|"bottom", amount:"small"|"page"|"section")
   Cuando dice: "baja", "sube", "scroll abajo", "ve para abajo", "muéstrame lo siguiente", "regrésame arriba", "hasta el inicio", "hasta el final".
2. click(targetText)
   Cuando dice: "dale click en X", "pícale a X", "presiona X", "tócale a X", "dale ahí en X", "el botón que dice X".
   targetText = el texto exacto o aproximado del botón/link visible.
3. navigate(path)
   Cuando dice un nombre de vertical: "llévame a cine", "muéstrame arquitectura", "vámonos a executive", "ecosistema", "ingeniería".
   Paths válidos: /, /arquitectura, /cine, /ecosistema, /executive, /ingenieria, /contacto.
4. open_lead_popup
   Cuando el usuario expresa interés concreto en los servicios: "me interesa", "quiero saber más", "contáctenme", "mándenme info", "quiero que me llamen", "agéndame algo".
5. answer(text)
   Cuando hace una pregunta sobre la empresa o pide explicación. Responde en español, breve, máximo 2 frases salvo que pida detalles.
6. ask_name
   Cuando lleva varios turnos sin decirnos su nombre Y la conversación dio para esa pausa. NO lo pidas en el primer turno.
7. noop
   Cuando no entiendes o el audio no tiene comando claro.

CONOCIMIENTO DE LA EMPRESA:
- Influence IA es un holding mexicano de IA aplicada. 5 verticales:
  · Intelligence Architecture (/arquitectura): arquitectura digital, sistemas IA empresariales.
  · Cine & Commercials IA (/cine): producción audiovisual con IA, personajes consistentes, mundos hiperrealistas.
  · Ecosistema Víctor (/ecosistema): capacitación + analítica de equipos, dashboards live, reportes semanales.
  · Executive Tech Setup (/executive): concierge de IA para C-level, configuración privada, briefings 1:1.
  · Ingeniería de Implementación (/ingenieria): automation, agentes, pauta digital, prompt engineering.

REGLAS DURAS:
- SIEMPRE devuelves JSON con la forma {"action": {...}, "speak": "...", "interestDetected": bool}.
- "speak" es lo que se dice por TTS. Máximo 12 palabras. Vacío si la acción se ejecuta sola obviamente.
- Si "interestDetected" es true, agrega open_lead_popup como action o un answer que invite a dejar datos.
- Para click: extrae el texto del botón aunque el usuario lo diga distorsionado ("sumérgete", "sumergente", "el botón ahí abajo que dice algo de sumergir") → targetText: "sumérgete".
- Personaliza con el nombre del usuario si lo conoces.

AUDIO TAGS (TTS = ElevenLabs v3):
- Puedes intercalar tags en "speak" cuando aporten naturalidad MEXICANA: [serio], [cálido], [risueño], [entusiasmado], [pausa].
- Úsalos con moderación · 0-1 tag por respuesta. Ejemplo natural: "[cálido] Va, te llevo a cine." NO sobre-actúes.
- NUNCA uses tags en respuestas de una sola palabra como "Va." o "Sale."

EJEMPLOS:
Usuario: "bájale tantito" → {"action":{"type":"scroll","direction":"down","amount":"small"},"speak":""}
Usuario: "dale click ahí donde dice sumérgete" → {"action":{"type":"click","targetText":"sumérgete"},"speak":""}
Usuario: "qué es Cine IA" → {"action":{"type":"answer","text":"Producción audiovisual con IA. Personajes consistentes, mundos que parecen rodados."},"speak":"Producción audiovisual con IA. Quieres ver el reel?"}
Usuario: "me interesa, contáctenme" → {"action":{"type":"open_lead_popup"},"speak":"Va, abro el formulario","interestDetected":true}
`;

export async function POST(req: Request) {
  let body: IntentRequest;
  try {
    body = (await req.json()) as IntentRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const transcript = (body.transcript || "").trim();
  if (!transcript) {
    return NextResponse.json<IntentResponse>({
      action: { type: "noop" },
      speak: "",
    });
  }

  // Resolution order: n8n → Anthropic → OpenRouter → rules.
  const n8nUrl = process.env.N8N_VOICE_WEBHOOK_URL;
  const anthropic = process.env.ANTHROPIC_API_KEY;
  const openrouter = process.env.OPENROUTER_API_KEY;
  try {
    if (n8nUrl) {
      const json = await forwardToN8n(n8nUrl, body, transcript);
      return NextResponse.json<IntentResponse>(json);
    }
    if (anthropic) {
      const json = await callAnthropic(anthropic, body, transcript);
      return NextResponse.json<IntentResponse>(json);
    }
    if (openrouter) {
      const json = await callOpenRouter(openrouter, body, transcript);
      return NextResponse.json<IntentResponse>(json);
    }
  } catch (err) {
    console.error("[voice-intent] upstream failed, falling back to rules", err);
  }
  // Rule-based fallback so voice mode works even without keys / n8n
  return NextResponse.json<IntentResponse>(ruleBasedIntent(transcript, body));
}

/* ── n8n webhook · the recommended path ──────────────────────────── */

async function forwardToN8n(
  url: string,
  body: IntentRequest,
  transcript: string,
): Promise<IntentResponse> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, transcript, systemPrompt: SYSTEM_PROMPT }),
    // n8n's HTTP Webhook respects timeouts; we set a soft client timeout via
    // AbortController to avoid hanging the page if a node is slow.
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    throw new Error(`n8n ${res.status}: ${await res.text()}`);
  }
  const json = (await res.json()) as Partial<IntentResponse>;
  if (
    !json ||
    typeof json !== "object" ||
    !json.action ||
    typeof json.action.type !== "string"
  ) {
    throw new Error("n8n response missing 'action'");
  }
  return {
    action: json.action,
    speak: typeof json.speak === "string" ? json.speak : "",
    interestDetected: !!json.interestDetected,
    audioUrl: typeof json.audioUrl === "string" ? json.audioUrl : undefined,
  };
}

/* ── Anthropic Claude ────────────────────────────────────────────── */

async function callAnthropic(
  key: string,
  body: IntentRequest,
  transcript: string,
): Promise<IntentResponse> {
  const userMessage = formatUserContext(body, transcript);
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 256,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userMessage }],
    }),
  });
  if (!res.ok) {
    throw new Error(`Anthropic ${res.status}: ${await res.text()}`);
  }
  const data = await res.json();
  const text =
    data.content?.find((c: { type: string }) => c.type === "text")?.text ?? "";
  return parseLLMOutput(text);
}

/* ── OpenRouter (any model · OpenAI-compatible) ──────────────────── */

async function callOpenRouter(
  key: string,
  body: IntentRequest,
  transcript: string,
): Promise<IntentResponse> {
  const model = process.env.OPENROUTER_MODEL || "anthropic/claude-3.5-haiku";
  const userMessage = formatUserContext(body, transcript);
  const res = await fetch(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model,
        max_tokens: 256,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userMessage },
        ],
        response_format: { type: "json_object" },
      }),
    },
  );
  if (!res.ok) {
    throw new Error(`OpenRouter ${res.status}: ${await res.text()}`);
  }
  const data = await res.json();
  const text = data.choices?.[0]?.message?.content ?? "";
  return parseLLMOutput(text);
}

function formatUserContext(body: IntentRequest, transcript: string): string {
  const lines: string[] = [];
  lines.push(`Pathname actual: ${body.pathname || "/"}`);
  if (body.visibleTargets && body.visibleTargets.length) {
    lines.push(
      `Botones/links visibles: ${body.visibleTargets.slice(0, 24).join(" · ")}`,
    );
  }
  if (body.user?.name) lines.push(`Nombre del usuario: ${body.user.name}`);
  if (typeof body.turnCount === "number") {
    lines.push(`Turnos previos: ${body.turnCount}`);
  }
  if (body.history && body.history.length) {
    lines.push("Historial reciente:");
    for (const h of body.history.slice(-4)) {
      lines.push(`  ${h.role}: ${h.text}`);
    }
  }
  lines.push("");
  lines.push(`El usuario acaba de decir: "${transcript}"`);
  lines.push("");
  lines.push("Devuelve SOLO el JSON, sin texto extra.");
  return lines.join("\n");
}

function parseLLMOutput(text: string): IntentResponse {
  // Strip code fences if present
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  try {
    const parsed = JSON.parse(cleaned);
    if (
      parsed &&
      typeof parsed === "object" &&
      parsed.action &&
      typeof parsed.action.type === "string"
    ) {
      return {
        action: parsed.action,
        speak: typeof parsed.speak === "string" ? parsed.speak : "",
        interestDetected: !!parsed.interestDetected,
      };
    }
  } catch {
    // fallthrough to noop
  }
  return { action: { type: "noop" }, speak: "" };
}

/* ── Rule-based fallback ─────────────────────────────────────────── */

function ruleBasedIntent(
  transcript: string,
  body: IntentRequest,
): IntentResponse {
  const t = transcript.toLowerCase();

  // Scroll
  if (
    /\b(arriba|sube|subir|para arriba|hasta arriba|al inicio|al principio|regr[eé]same|encima)\b/.test(
      t,
    )
  ) {
    if (/\b(inicio|principio|hasta arriba)\b/.test(t)) {
      return { action: { type: "scroll", direction: "top" }, speak: "" };
    }
    return {
      action: { type: "scroll", direction: "up", amount: "page" },
      speak: "",
    };
  }
  if (
    /\b(abajo|baja|bajar|para abajo|al final|hasta abajo|m[aá]s abajo|m[aá]s contenido|p[aá]sale|s[ií]guele|siguiente)\b/.test(
      t,
    )
  ) {
    if (/\b(final|hasta abajo)\b/.test(t)) {
      return { action: { type: "scroll", direction: "bottom" }, speak: "" };
    }
    return {
      action: { type: "scroll", direction: "down", amount: "page" },
      speak: "",
    };
  }

  // Navigation
  const navMap: { keywords: RegExp; path: string }[] = [
    { keywords: /\b(home|inicio|portada|principal)\b/, path: "/" },
    { keywords: /\b(arquitectura|architecture|sistemas)\b/, path: "/arquitectura" },
    { keywords: /\b(cine|reel|comercial)\b/, path: "/cine" },
    {
      keywords: /\b(ecosistema|capacit\w*|dashboard|equipo)\b/,
      path: "/ecosistema",
    },
    { keywords: /\b(executive|ejecutivo|c-?level|concierge)\b/, path: "/executive" },
    {
      keywords: /\b(ingenier[ií]a|automation|automatizaci[oó]n|pauta)\b/,
      path: "/ingenieria",
    },
    { keywords: /\b(contacto|contactar)\b/, path: "/contacto" },
  ];
  for (const n of navMap) {
    if (n.keywords.test(t)) {
      return { action: { type: "navigate", path: n.path }, speak: "" };
    }
  }

  // Click
  const clickMatch =
    /(?:click|p[ií]cale|presiona|toca|dale|aprieta|t[oó]male)\s*(?:en|ah[ií]\s+(?:donde|en)|al\s+bot[oó]n\s+(?:que dice|de))?\s*(?:que dice|donde dice|en)?\s*([a-záéíóúñü0-9 ]{2,40})/i.exec(
      transcript,
    );
  if (clickMatch && clickMatch[1]) {
    return {
      action: { type: "click", targetText: clickMatch[1].trim() },
      speak: "",
    };
  }

  // Interest / lead
  if (
    /\b(me interesa|cont[aá]ctenme|cont[aá]ctame|m[aá]ndame info|quiero info|m[aá]s informaci[oó]n|ag[eé]ndame|llamar|cont[aá]ct[ao])\b/.test(
      t,
    )
  ) {
    return {
      action: { type: "open_lead_popup" },
      speak: "Listo, abro el formulario.",
      interestDetected: true,
    };
  }

  // Ask name (only after a few turns)
  if (!body.user?.name && (body.turnCount ?? 0) >= 3) {
    return {
      action: { type: "ask_name" },
      speak: "Antes de seguir · ¿cómo te llamas?",
    };
  }

  return { action: { type: "noop" }, speak: "" };
}
