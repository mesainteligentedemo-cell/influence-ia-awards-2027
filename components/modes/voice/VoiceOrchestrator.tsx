"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useMode } from "../ModeProvider";
import VoiceHUD from "./VoiceHUD";
import LeadCapturePopup from "./LeadCapturePopup";
import {
  createSpeechRecognizer,
  isSpeechSupported,
  type SpeechController,
} from "./lib/speech-recognition";
import {
  collectVisibleTargets,
  executeAction,
} from "./lib/voice-actions";
import type {
  IntentAction,
  IntentRequestBody,
  IntentResponse,
} from "./lib/intent-types";

/**
 * VoiceOrchestrator · top-level state machine for voice mode.
 *
 * Lifecycle:
 *   1. mode flips to "voz" + not calibrated → ask for mic permission
 *   2. permission granted → start continuous Web Speech API recognition
 *   3. each finalized utterance → POST to /api/voice-intent
 *   4. response action → executed via voice-actions
 *   5. response speak → TTS via /api/voice-tts (or browser SpeechSynthesis
 *      as fallback when ElevenLabs is not configured)
 *   6. open_lead_popup → show LeadCapturePopup
 *
 * The orchestrator also tracks:
 *   - `userInfo` · what we've learned (name, email, phone)
 *   - `history` · last few exchanges for context the LLM uses
 *   - `turnCount` · so we can prompt for the name organically
 */
export default function VoiceOrchestrator() {
  const { mode, setMode, calibrated, setCalibrated } = useMode();
  const router = useRouter();
  const pathname = usePathname();

  const [active, setActive] = useState(false);
  const [permissionState, setPermissionState] = useState<
    "idle" | "asking" | "granted" | "denied" | "unsupported"
  >("idle");
  const [permissionError, setPermissionError] = useState<string | null>(null);

  const [listening, setListening] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [interim, setInterim] = useState("");
  const [lastFinal, setLastFinal] = useState("");
  const [lastReply, setLastReply] = useState("");

  const [popupOpen, setPopupOpen] = useState(false);
  const [userInfo, setUserInfo] = useState<{
    name?: string;
    email?: string;
    phone?: string;
  }>({});
  const historyRef = useRef<{ role: "user" | "assistant"; text: string }[]>([]);
  const turnCountRef = useRef(0);

  const speechRef = useRef<SpeechController | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  /* ── Lifecycle: mode flip activates voice ──────────────────────── */
  useEffect(() => {
    if (mode !== "voz") {
      setActive(false);
      return;
    }
    if (!calibrated) {
      // First time entering voice mode this session · request mic
      setPermissionState("asking");
      requestMicPermission();
    } else {
      setPermissionState("granted");
      setActive(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, calibrated]);

  async function requestMicPermission() {
    if (!isSpeechSupported()) {
      setPermissionState("unsupported");
      setPermissionError(
        "Tu navegador no soporta reconocimiento de voz. Prueba en Chrome o Safari (iOS 14.5+).",
      );
      return;
    }
    if (typeof window !== "undefined" && window.isSecureContext === false) {
      setPermissionState("denied");
      setPermissionError(
        "Tu navegador bloqueó el micrófono porque la conexión no es segura (HTTP). Abre con HTTPS.",
      );
      return;
    }
    try {
      // We don't need the stream itself · the Web Speech API manages its own
      // audio. But asking for getUserMedia is the cleanest way to surface
      // the OS-level mic prompt and learn whether the user accepted.
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      setPermissionState("granted");
      setCalibrated(true);
      setActive(true);
    } catch (err) {
      const name = err instanceof Error ? err.name : "";
      setPermissionState("denied");
      setPermissionError(
        name === "NotAllowedError"
          ? "Permiso denegado. Activa el micrófono en los ajustes del navegador para este sitio."
          : `No pudimos abrir el micrófono. ${name}`,
      );
    }
  }

  /* ── Spin up speech engine when active ─────────────────────────── */
  useEffect(() => {
    if (!active) {
      if (speechRef.current) {
        speechRef.current.dispose();
        speechRef.current = null;
        setListening(false);
      }
      return;
    }
    const controller = createSpeechRecognizer(
      {
        onStart: () => setListening(true),
        onEnd: () => setListening(false),
        onInterim: (text) => setInterim(text),
        onFinal: (text) => {
          setInterim("");
          setLastFinal(text);
          handleUtterance(text);
        },
        onError: (err) => {
          console.warn("[voice] STT error", err);
          if (err.name === "not-allowed" || err.name === "service-not-allowed") {
            setPermissionState("denied");
            setPermissionError(
              "El navegador revocó el permiso de micrófono. Vuelve a habilitarlo.",
            );
            setActive(false);
          }
        },
      },
      { lang: "es-MX", continuous: true },
    );
    speechRef.current = controller;
    controller?.start();
    return () => {
      controller?.dispose();
      speechRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  /* ── Handle a finalized utterance ──────────────────────────────── */
  const handleUtterance = useCallback(
    async (text: string) => {
      if (!text || text.length < 2) return;
      // Push the user turn into history
      historyRef.current = [
        ...historyRef.current.slice(-5),
        { role: "user", text },
      ];
      turnCountRef.current += 1;

      setThinking(true);
      let resp: IntentResponse | null = null;
      try {
        const reqBody: IntentRequestBody = {
          transcript: text,
          history: historyRef.current.slice(-6),
          pathname: pathname || "/",
          visibleTargets: collectVisibleTargets(),
          user: userInfo,
          turnCount: turnCountRef.current,
        };
        const r = await fetch("/api/voice-intent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(reqBody),
        });
        if (r.ok) resp = (await r.json()) as IntentResponse;
      } catch (err) {
        console.warn("[voice] intent call failed", err);
      } finally {
        setThinking(false);
      }
      if (!resp) return;

      // Execute the action
      runAction(resp.action);

      // Speak the reply (if any) · ElevenLabs preferred, browser TTS fallback
      if (resp.speak) {
        setLastReply(resp.speak);
        historyRef.current = [
          ...historyRef.current.slice(-5),
          { role: "assistant", text: resp.speak },
        ];
        if (resp.audioUrl) {
          playAudioUrl(resp.audioUrl);
        } else {
          playTts(resp.speak);
        }
        // Clear the caption after a beat so it doesn't pile up
        window.setTimeout(() => setLastReply(""), 4500);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pathname, userInfo],
  );

  function runAction(action: IntentAction) {
    if (action.type === "open_lead_popup") {
      setPopupOpen(true);
      return;
    }
    if (action.type === "ask_name") {
      // Surface the prompt · Víctor will speak it via the speak field too
      return;
    }
    if (action.type === "answer" || action.type === "noop") {
      return;
    }
    executeAction(action, { router });
  }

  /* ── TTS ───────────────────────────────────────────────────────── */

  async function playTts(text: string) {
    // Try server-side ElevenLabs first; fall back to browser SpeechSynthesis
    try {
      const res = await fetch("/api/voice-tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        playAudioUrl(url, () => URL.revokeObjectURL(url));
        return;
      }
    } catch {
      /* fall through */
    }
    // Browser fallback
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "es-MX";
      u.rate = 1.0;
      u.pitch = 1.0;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    }
  }

  function playAudioUrl(url: string, onEnd?: () => void) {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute("src");
    }
    const a = new Audio(url);
    a.volume = 1.0;
    audioRef.current = a;
    if (onEnd) a.addEventListener("ended", onEnd, { once: true });
    a.play().catch((err) => {
      console.warn("[voice] audio playback rejected", err);
    });
  }

  /* ── Render ────────────────────────────────────────────────────── */

  if (mode !== "voz") return null;

  if (permissionState === "asking") {
    return (
      <PermissionScreen
        title="Pidiendo permiso del micrófono…"
        body="Acepta el prompt de tu navegador para continuar."
        onCancel={() => setMode("tacto")}
      />
    );
  }

  if (
    permissionState === "denied" ||
    permissionState === "unsupported"
  ) {
    return (
      <PermissionScreen
        title="No pudimos."
        body={permissionError ?? "Algo salió mal."}
        onCancel={() => setMode("tacto")}
        ctaLabel="Volver"
      />
    );
  }

  return (
    <>
      <VoiceHUD
        listening={listening}
        thinking={thinking}
        interim={interim}
        lastFinal={lastFinal}
        lastReply={lastReply}
        onClickMode={() => {
          setCalibrated(false);
          setMode("tacto");
        }}
      />
      <LeadCapturePopup
        open={popupOpen}
        initialName={userInfo.name}
        transcript={historyRef.current}
        onClose={() => setPopupOpen(false)}
        onSubmitted={(lead) => {
          setUserInfo({
            name: lead.name,
            email: lead.email,
            phone: lead.phone,
          });
        }}
      />
    </>
  );
}

/* ── Permission / error full-screen ───────────────────────────────── */

function PermissionScreen({
  title,
  body,
  ctaLabel = "Cancelar",
  onCancel,
}: {
  title: string;
  body: string;
  ctaLabel?: string;
  onCancel: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[930] flex flex-col items-center justify-center px-6 text-center gap-5"
      style={{
        background:
          "radial-gradient(ellipse at center, rgba(0,8,12,0.92) 0%, rgba(0,0,0,0.98) 70%)",
      }}
    >
      <p
        className="font-mono uppercase tabular-nums text-cyan font-medium"
        style={{
          fontSize: "0.55rem",
          letterSpacing: "0.42em",
          textShadow: "0 0 12px rgba(0,240,255,0.5)",
        }}
      >
        · modo voz ·
      </p>
      <h2
        className="font-serif italic font-normal"
        style={{
          fontSize: "clamp(28px, 5vw, 44px)",
          lineHeight: "1.1",
          letterSpacing: "-0.025em",
          color: "#E8F2F0",
          textShadow:
            "0 1px 0 rgba(0,0,0,0.5), 0 0 32px rgba(0,240,255,0.18)",
          maxWidth: "22ch",
        }}
      >
        {title}
      </h2>
      <p
        className="font-sans font-light text-bone-dim/85"
        style={{
          fontSize: "clamp(13px, 1.5vw, 16px)",
          lineHeight: "1.55",
          maxWidth: "44ch",
          whiteSpace: "pre-line",
        }}
      >
        {body}
      </p>
      <button
        type="button"
        onClick={onCancel}
        className="rounded-full mt-3"
        style={{
          padding: "0.8rem 1.4rem",
          background: "rgba(8, 8, 12, 0.7)",
          border: "0.5px solid rgba(0, 240, 255, 0.32)",
        }}
      >
        <span
          className="font-mono uppercase tabular-nums text-cyan font-medium"
          style={{
            fontSize: "0.55rem",
            letterSpacing: "0.42em",
            paddingLeft: "0.42em",
          }}
        >
          {ctaLabel}
        </span>
      </button>
    </div>
  );
}
