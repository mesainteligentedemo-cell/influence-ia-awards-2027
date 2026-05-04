"use client";

interface Props {
  /** True while the speech engine is actively listening */
  listening: boolean;
  /** True while the LLM intent call is in flight */
  thinking: boolean;
  /** Live interim transcript (changes every few ms while user speaks) */
  interim: string;
  /** Last finalized utterance · stays visible briefly so the user knows
   *  what was sent to the brain */
  lastFinal: string;
  /** Last spoken assistant reply · shown as a caption below the bubble */
  lastReply: string;
  /** Click handler · opens the mode-switcher menu (back to tutorial) */
  onClickMode: () => void;
}

/**
 * VoiceHUD · the always-visible UI for voice mode.
 *
 *   - Top-right · "VOZ" pill that doubles as the mode switcher (tap to
 *     return to the experience tutorial)
 *   - Bottom-center · floating microphone bubble · pulses when listening,
 *     spins when thinking. Tappable to manually toggle mute.
 *   - Above the bubble · live transcript (interim while speaking, last
 *     final after the utterance, last reply after the LLM responds).
 *
 * The HUD is purely presentational · all state comes from props. The
 * orchestrator owns the speech engine + intent call.
 */
export default function VoiceHUD({
  listening,
  thinking,
  interim,
  lastFinal,
  lastReply,
  onClickMode,
}: Props) {
  return (
    <>
      {/* Top-right pill */}
      <button
        type="button"
        onClick={onClickMode}
        className="fixed z-[860] flex items-center gap-2 rounded-full transition-all hover:scale-105 active:scale-95"
        style={{
          top: "calc(env(safe-area-inset-top, 0px) + 1.25rem)",
          right: "calc(env(safe-area-inset-right, 0px) + 1.25rem)",
          padding: "0.55rem 0.95rem",
          background: "rgba(8, 8, 12, 0.7)",
          border: "0.5px solid rgba(0, 240, 255, 0.32)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          boxShadow:
            "inset 0 1px 0 rgba(255,255,255,0.04), 0 8px 24px rgba(0,0,0,0.55), 0 0 24px rgba(0,240,255,0.12)",
        }}
        aria-label="Cambiar modo"
      >
        <span
          aria-hidden
          className="rounded-full"
          style={{
            width: "8px",
            height: "8px",
            background: listening ? "#00F0FF" : "#5C6868",
            boxShadow: listening ? "0 0 10px rgba(0,240,255,0.85)" : "none",
            animation: listening
              ? "voice-pill-pulse 1.6s ease-in-out infinite"
              : "none",
          }}
        />
        <span
          className="font-mono uppercase tabular-nums text-cyan font-medium"
          style={{
            fontSize: "0.5rem",
            letterSpacing: "0.42em",
            paddingLeft: "0.42em",
            textShadow: "0 0 10px rgba(0,240,255,0.4)",
          }}
        >
          Modo voz
        </span>
      </button>

      {/* Floating mic bubble · bottom center */}
      <div
        className="fixed left-1/2 z-[860] flex flex-col items-center gap-3 pointer-events-none"
        style={{
          bottom:
            "calc(env(safe-area-inset-bottom, 0px) + clamp(1.4rem, 4vh, 2.4rem))",
          transform: "translateX(-50%)",
        }}
      >
        {/* Live captions · interim → final → reply */}
        <div
          className="flex flex-col items-center gap-1 max-w-[min(560px, 88vw)] text-center pointer-events-none"
          aria-live="polite"
        >
          {interim && (
            <p
              className="font-sans italic text-bone-dim/95"
              style={{
                fontSize: "clamp(13px, 1.6vw, 16px)",
                lineHeight: "1.35",
                textShadow: "0 1px 0 rgba(0,0,0,0.6)",
              }}
            >
              {interim}
              <span className="text-cyan ml-1" style={{ opacity: 0.6 }}>
                ·
              </span>
            </p>
          )}
          {!interim && lastFinal && (
            <p
              className="font-sans text-bone/90"
              style={{
                fontSize: "clamp(13px, 1.6vw, 16px)",
                lineHeight: "1.35",
                textShadow: "0 1px 0 rgba(0,0,0,0.6)",
              }}
            >
              {lastFinal}
            </p>
          )}
          {lastReply && (
            <p
              className="font-mono uppercase tabular-nums text-cyan/85 font-medium"
              style={{
                fontSize: "0.5rem",
                letterSpacing: "0.32em",
                lineHeight: "1.6",
                textShadow: "0 0 10px rgba(0,240,255,0.45)",
              }}
            >
              · {lastReply} ·
            </p>
          )}
        </div>

        {/* Mic bubble */}
        <div
          aria-hidden
          className="relative rounded-full"
          style={{
            width: "clamp(64px, 9vw, 84px)",
            height: "clamp(64px, 9vw, 84px)",
            background:
              "radial-gradient(circle at 38% 32%, rgba(0,240,255,0.32) 0%, rgba(8,8,12,0.92) 70%)",
            border: "0.5px solid rgba(0,240,255,0.55)",
            boxShadow: listening
              ? "0 0 0 3px rgba(0,240,255,0.18), 0 0 32px rgba(0,240,255,0.45), inset 0 1px 0 rgba(255,255,255,0.06)"
              : "0 0 24px rgba(0,240,255,0.18), inset 0 1px 0 rgba(255,255,255,0.05)",
            transition: "box-shadow 240ms cubic-bezier(0.16,1,0.3,1)",
          }}
        >
          {/* Pulse ring · listening */}
          {listening && (
            <span
              aria-hidden
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                border: "1px solid rgba(0,240,255,0.55)",
                animation: "voice-bubble-pulse 1.4s cubic-bezier(0.4,0,0.2,1) infinite",
              }}
            />
          )}
          {/* Spinner ring · thinking */}
          {thinking && (
            <span
              aria-hidden
              className="absolute pointer-events-none"
              style={{
                inset: "-4px",
                borderRadius: "50%",
                background:
                  "conic-gradient(from 0deg, transparent 0deg, transparent 220deg, rgba(0,240,255,0.85) 360deg)",
                mask: "radial-gradient(circle, transparent 60%, black 62%)",
                WebkitMask:
                  "radial-gradient(circle, transparent 60%, black 62%)",
                animation: "voice-spin 1s linear infinite",
              }}
            />
          )}
          {/* Mic glyph */}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="absolute inset-0 m-auto text-cyan"
            style={{
              width: "44%",
              height: "44%",
              filter: "drop-shadow(0 0 8px rgba(0,240,255,0.55))",
            }}
            aria-hidden
          >
            <rect x="9" y="3" width="6" height="11" rx="3" />
            <path d="M5 11a7 7 0 0 0 14 0" />
            <path d="M12 18v3" />
            <path d="M9 21h6" />
          </svg>
        </div>
      </div>

      <style jsx>{`
        @keyframes voice-pill-pulse {
          0%,
          100% {
            transform: scale(1);
            opacity: 0.85;
          }
          50% {
            transform: scale(1.25);
            opacity: 1;
          }
        }
        @keyframes voice-bubble-pulse {
          0% {
            transform: scale(1);
            opacity: 0.55;
          }
          70% {
            transform: scale(1.35);
            opacity: 0;
          }
          100% {
            transform: scale(1.35);
            opacity: 0;
          }
        }
        @keyframes voice-spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </>
  );
}
