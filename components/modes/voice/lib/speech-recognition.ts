/**
 * Web Speech API wrapper · streaming transcription with sane defaults.
 *
 * The native API is messy (vendor prefix, callback soup, no TS types in the
 * lib by default). This wrapper:
 *   - Resolves the prefixed constructor on iOS Safari + Chrome
 *   - Streams interim + final transcripts via callbacks
 *   - Auto-restarts when the engine ends (it dies silently after a few s
 *     on Chrome desktop, and after every utterance on iOS)
 *   - Exposes start/stop/dispose so React effects can manage the lifecycle
 *
 * Browser support:
 *   · Chrome/Edge desktop + Android   · works (uses Google STT)
 *   · iOS 14.5+ Safari                · works (on-device STT)
 *   · Firefox                         · NOT supported
 *
 * Always check `isSpeechSupported()` before instantiating.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: any) => void) | null;
  onend: ((e: any) => void) | null;
  onerror: ((e: any) => void) | null;
  onstart: ((e: any) => void) | null;
}

interface SpeechRecognitionConstructor {
  new (): SpeechRecognitionLike;
}

function getCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isSpeechSupported(): boolean {
  return getCtor() !== null;
}

export interface SpeechCallbacks {
  /** Streamed interim transcript · changes rapidly while user speaks */
  onInterim?: (text: string) => void;
  /** Stable final transcript · fires once per detected utterance */
  onFinal: (text: string) => void;
  /** Engine started listening */
  onStart?: () => void;
  /** Engine stopped (either we asked it to, or it timed out) */
  onEnd?: () => void;
  /** Hard error (permission denied, no audio capture, etc.) */
  onError?: (err: { name: string; message: string }) => void;
}

export interface SpeechController {
  start(): void;
  stop(): void;
  dispose(): void;
  isListening: () => boolean;
}

export function createSpeechRecognizer(
  cb: SpeechCallbacks,
  opts: { lang?: string; continuous?: boolean } = {},
): SpeechController | null {
  const Ctor = getCtor();
  if (!Ctor) return null;

  let rec: SpeechRecognitionLike | null = null;
  let listening = false;
  let shouldBeListening = false;
  let restartTimer: number | null = null;

  const build = (): SpeechRecognitionLike => {
    const r = new Ctor();
    r.continuous = opts.continuous ?? true;
    r.interimResults = true;
    r.lang = opts.lang ?? "es-MX";
    r.maxAlternatives = 1;

    r.onstart = () => {
      listening = true;
      cb.onStart?.();
    };

    r.onresult = (e: any) => {
      // Walk all results since lastResultIndex; aggregate finals + interim.
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const result = e.results[i];
        const text = result[0]?.transcript ?? "";
        if (result.isFinal) {
          const trimmed = text.trim();
          if (trimmed) cb.onFinal(trimmed);
        } else {
          interim += text;
        }
      }
      if (interim) cb.onInterim?.(interim.trim());
    };

    r.onerror = (e: any) => {
      const name = e?.error || "unknown";
      const message = e?.message || String(e);
      // "no-speech" + "aborted" are normal · they fire when the user is
      // silent for a while or we asked it to stop. Don't surface those.
      if (name !== "no-speech" && name !== "aborted") {
        cb.onError?.({ name, message });
      }
    };

    r.onend = () => {
      listening = false;
      cb.onEnd?.();
      // Auto-restart so continuous listening actually stays continuous.
      // Chrome ends after ~60s of silence; iOS ends after every utterance.
      if (shouldBeListening) {
        if (restartTimer != null) window.clearTimeout(restartTimer);
        restartTimer = window.setTimeout(() => {
          if (shouldBeListening) {
            try {
              r.start();
            } catch {
              // Sometimes Chrome throws "already started" if the previous
              // instance hasn't fully cleaned up. Rebuild and try again.
              try {
                rec = build();
                rec.start();
              } catch (err) {
                cb.onError?.({
                  name: "RestartFailed",
                  message: String(err),
                });
              }
            }
          }
        }, 250);
      }
    };

    return r;
  };

  rec = build();

  return {
    start() {
      shouldBeListening = true;
      try {
        rec?.start();
      } catch (err) {
        // "already started" → ignore silently
        const msg = err instanceof Error ? err.message : String(err);
        if (!/already/i.test(msg)) {
          cb.onError?.({ name: "StartFailed", message: msg });
        }
      }
    },
    stop() {
      shouldBeListening = false;
      if (restartTimer != null) {
        window.clearTimeout(restartTimer);
        restartTimer = null;
      }
      try {
        rec?.stop();
      } catch {
        /* ignore */
      }
    },
    dispose() {
      shouldBeListening = false;
      if (restartTimer != null) {
        window.clearTimeout(restartTimer);
        restartTimer = null;
      }
      try {
        rec?.abort();
      } catch {
        /* ignore */
      }
      rec = null;
    },
    isListening: () => listening,
  };
}
