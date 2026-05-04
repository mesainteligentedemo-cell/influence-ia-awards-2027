import { NextResponse } from "next/server";

/**
 * /api/voice-tts
 *
 * Server-side proxy to ElevenLabs Text-to-Speech. Keeps the API key out
 * of the browser. Returns an audio/mpeg stream the client plays directly.
 *
 * The intent route can already include an `audioUrl` when n8n pre-renders
 * the audio with ElevenLabs (preferred — saves a roundtrip). This endpoint
 * exists for the path where n8n is not in the loop and we still want
 * premium voice on the client.
 *
 * Request body:
 *   { "text": "Hola, soy Víctor.", "voiceId"?: "..." }
 *
 * Env vars:
 *   ELEVENLABS_API_KEY                · required
 *   ELEVENLABS_VOICE_ID               · default voice (a Spanish-MX voice
 *                                       cloned in ElevenLabs is best)
 *   ELEVENLABS_MODEL_ID               · default "eleven_multilingual_v2"
 */

export const runtime = "edge";

interface TtsRequest {
  text: string;
  voiceId?: string;
  modelId?: string;
}

export async function POST(req: Request) {
  let body: TtsRequest;
  try {
    body = (await req.json()) as TtsRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const text = (body.text || "").trim();
  if (!text) {
    return NextResponse.json({ error: "Missing 'text'" }, { status: 400 });
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "ELEVENLABS_API_KEY is not configured" },
      { status: 503 },
    );
  }

  const voiceId =
    body.voiceId ||
    process.env.ELEVENLABS_VOICE_ID ||
    // Mauricio · LATAM masculine · feels luxury-narrator on v3
    "2Lb1en5ujrODDIqmp7F3";
  const modelId =
    body.modelId || process.env.ELEVENLABS_MODEL_ID || "eleven_v3";

  // v3 is more expressive at lower stability + higher style. The settings
  // below are the official ElevenLabs "natural conversation" preset for v3.
  // For v2 / multilingual_v2 we'd use a different mix; if the user opts into
  // an older model via env we adjust here.
  const isV3 = modelId === "eleven_v3";
  const voiceSettings = isV3
    ? {
        stability: 0.4,
        similarity_boost: 0.75,
        style: 0.55,
        use_speaker_boost: true,
      }
    : {
        stability: 0.45,
        similarity_boost: 0.85,
        style: 0.35,
        use_speaker_boost: true,
      };

  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(
    voiceId,
  )}/stream`;

  let upstream: Response;
  try {
    upstream = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "xi-api-key": apiKey,
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: modelId,
        voice_settings: voiceSettings,
      }),
    });
  } catch (err) {
    console.error("[voice-tts] fetch failed", err);
    return NextResponse.json(
      { error: "Could not reach ElevenLabs" },
      { status: 502 },
    );
  }

  if (!upstream.ok) {
    const detail = await upstream.text();
    console.error("[voice-tts] elevenlabs error", upstream.status, detail);
    return NextResponse.json(
      { error: `ElevenLabs ${upstream.status}`, detail },
      { status: 502 },
    );
  }

  // Stream the MP3 straight back to the client. Edge runtime supports this
  // natively. Cache-Control prevents browsers from caching short responses
  // (every utterance is unique).
  return new Response(upstream.body, {
    status: 200,
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "audio/mpeg",
      "Cache-Control": "no-store",
    },
  });
}
