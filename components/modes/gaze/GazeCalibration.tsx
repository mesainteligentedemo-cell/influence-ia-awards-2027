"use client";

import { useEffect, useRef, useState } from "react";
import {
  loadFaceLandmarker,
  detectFromVideo,
  decomposePose,
} from "./lib/face-landmarker";
import {
  loadHandLandmarker,
  detectHandsFromVideo,
  isThumbsUp,
} from "./lib/hand-landmarker";
import {
  type CalibrationProfile,
  DEFAULT_PROFILE,
} from "./lib/gesture-detector";
import { saveProfile } from "./lib/persistence";

interface Props {
  onDone: (profile: CalibrationProfile) => void;
  onCancel: () => void;
}

/**
 * GazeCalibration · simplified two-stage capture.
 *
 *   Stage 1 — eyes:
 *     Two cyan rings appear over the centered camera. The user lines up
 *     their eyes inside the rings; we read the iris landmarks live and
 *     advance once both irises are inside their target ring for ~1.5s.
 *     The neutral head pose is averaged over that hold so runtime knows
 *     the user's baseline pitch/yaw.
 *
 *   Stage 2 — thumb:
 *     Prompt asks for thumbs-up. We hold for ~700ms of continuous
 *     detection, then save the profile and confirm.
 *
 * Profile thresholds are pulled from DEFAULT_PROFILE (sensitive defaults)
 * — we no longer measure the user's per-axis range. That's what makes
 * this flow fast and "sensible" by design.
 */
type Stage = "loading" | "permission" | "eyes" | "thumb" | "done";

const STAGE_LABEL: Record<Stage, string> = {
  loading: "Cargando",
  permission: "Permiso · cámara",
  eyes: "Coloca tus ojos en los círculos",
  thumb: "Muestra el pulgar arriba",
  done: "Confirmado",
};

/** Eye-circle target positions in DISPLAYED video coordinates [0..1].
 *  Because the video is selfie-mirrored (scaleX -1), these are the
 *  positions where the user SEES their own eyes. The detection step
 *  mirrors the iris landmarks' x to compare in the same display space. */
const EYE_TARGET_LEFT_DISPLAY = { x: 0.36, y: 0.42 }; // user's right eye on screen
const EYE_TARGET_RIGHT_DISPLAY = { x: 0.64, y: 0.42 }; // user's left eye on screen
/** Tolerance in normalized units · how close iris must be to circle center. */
const EYE_TOLERANCE = 0.075;
/** How long both eyes must hold inside their rings before we accept. */
const EYE_HOLD_MS = 1500;
/** How long thumbs-up must be sustained before we accept. */
const THUMB_HOLD_MS = 700;

export default function GazeCalibration({ onDone, onCancel }: Props) {
  const [stage, setStage] = useState<Stage>("loading");
  const [error, setError] = useState<string | null>(null);
  const [needsTapToStart, setNeedsTapToStart] = useState(false);
  /** 0..1 progress inside the current "hold" detection (eyes or thumb). */
  const [holdProgress, setHoldProgress] = useState(0);
  /** Live alignment state for the eyes stage · used to color the rings. */
  const [eyeAlignment, setEyeAlignment] = useState<{
    leftIn: boolean;
    rightIn: boolean;
    leftIris?: { x: number; y: number };
    rightIris?: { x: number; y: number };
  }>({ leftIn: false, rightIn: false });

  const videoRef = useRef<HTMLVideoElement>(null);
  const pendingStreamRef = useRef<MediaStream | null>(null);
  const profileRef = useRef<CalibrationProfile>({ ...DEFAULT_PROFILE });
  const neutralSamplesRef = useRef<{ pitch: number[]; yaw: number[]; roll: number[] }>({
    pitch: [],
    yaw: [],
    rolls: [] as never,
  } as never);
  // Reset cleanly:
  function resetSamples() {
    neutralSamplesRef.current = { pitch: [], yaw: [], roll: [] } as never;
  }

  /* ── 1. Load mediapipe + camera permission + start playback ──────── */
  useEffect(() => {
    let cancelled = false;
    let stream: MediaStream | null = null;

    (async () => {
      try {
        await loadFaceLandmarker();
        await loadHandLandmarker();
      } catch (err) {
        if (!cancelled) {
          const detail =
            err instanceof Error ? `${err.name}: ${err.message}` : String(err);
          setError(`No pudimos cargar el módulo de visión.\nDetalle: ${detail}`);
          console.error("[gaze] failed to load mediapipe", err);
        }
        return;
      }
      if (cancelled) return;

      setStage("permission");

      if (typeof window !== "undefined" && window.isSecureContext === false) {
        if (!cancelled) {
          setError(
            "Tu navegador bloqueó la cámara porque la conexión no es segura (HTTP).\nAbre el sitio con HTTPS o desde la laptop.",
          );
        }
        return;
      }
      if (
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getUserMedia !== "function"
      ) {
        if (!cancelled) {
          setError(
            "Tu navegador no expone la API de cámara.\nProbablemente la URL está sobre HTTP. Abre con HTTPS.",
          );
        }
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 640 },
            height: { ideal: 480 },
          },
        });
      } catch (firstErr) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: true });
        } catch (err) {
          if (!cancelled) {
            const name = err instanceof Error ? err.name : "";
            const msg = err instanceof Error ? err.message : String(err);
            const friendly =
              name === "NotAllowedError" || name === "SecurityError"
                ? "Permiso denegado. Activa la cámara para este sitio en los ajustes del navegador."
                : name === "NotFoundError" || name === "DevicesNotFoundError"
                  ? "No encontramos una cámara conectada en este dispositivo."
                  : name === "NotReadableError" || name === "TrackStartError"
                    ? "Otra app está usando la cámara. Ciérrala e intenta de nuevo."
                    : name === "OverconstrainedError"
                      ? "Tu cámara no soporta la resolución solicitada."
                      : "No pudimos abrir la cámara.";
            console.error("[gaze] getUserMedia failed", firstErr, err);
            setError(`${friendly}\nDetalle: ${name || "Error"} · ${msg}`);
          }
          return;
        }
      }
      if (cancelled || !videoRef.current) {
        if (stream) stream.getTracks().forEach((t) => t.stop());
        return;
      }

      videoRef.current.srcObject = stream;
      try {
        await videoRef.current.play();
        setStage("eyes");
      } catch (playErr) {
        console.warn("[gaze] video.play rejected, awaiting user tap", playErr);
        pendingStreamRef.current = stream;
        if (!cancelled) setNeedsTapToStart(true);
      }
    })();

    return () => {
      cancelled = true;
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, []);

  /* ── 2. Detection loop · eyes stage ─────────────────────────────── */
  useEffect(() => {
    if (stage !== "eyes" || error) return;
    if (!videoRef.current) return;

    let raf = 0;
    let holdStartedAt = 0;
    resetSamples();

    const tick = async (t: number) => {
      const video = videoRef.current;
      if (!video) return;

      try {
        const fl = await loadFaceLandmarker();
        const result = detectFromVideo(fl, video, t);
        const lm = result?.faceLandmarks?.[0];
        const matrix = result?.facialTransformationMatrixes?.[0]?.data;

        if (lm && lm.length >= 478 && matrix) {
          // MediaPipe iris centers · index 468 = right eye iris (user's right
          // eye, displayed on the LEFT of the mirrored video) · index 473 =
          // left eye iris (displayed on the RIGHT of the mirrored video).
          // Convert to displayed coordinates by mirroring x.
          const irisRightDisplayed = { x: 1 - lm[468].x, y: lm[468].y }; // → left target
          const irisLeftDisplayed = { x: 1 - lm[473].x, y: lm[473].y }; // → right target

          const dRight = dist(irisRightDisplayed, EYE_TARGET_LEFT_DISPLAY);
          const dLeft = dist(irisLeftDisplayed, EYE_TARGET_RIGHT_DISPLAY);
          const rightIn = dRight < EYE_TOLERANCE;
          const leftIn = dLeft < EYE_TOLERANCE;

          setEyeAlignment({
            leftIn,
            rightIn,
            leftIris: irisLeftDisplayed,
            rightIris: irisRightDisplayed,
          });

          if (leftIn && rightIn) {
            // Sample neutral pose while held
            const pose = decomposePose(Array.from(matrix));
            const ns = neutralSamplesRef.current;
            ns.pitch.push(pose.pitch);
            ns.yaw.push(pose.yaw);
            // ts-ignore-next-line · ns.roll typed loosely
            (ns as unknown as { roll: number[] }).roll.push(pose.roll);

            if (holdStartedAt === 0) holdStartedAt = t;
            const elapsed = t - holdStartedAt;
            setHoldProgress(Math.min(1, elapsed / EYE_HOLD_MS));

            if (elapsed >= EYE_HOLD_MS) {
              // Capture neutral, advance
              const rollList = (ns as unknown as { roll: number[] }).roll;
              profileRef.current.neutralPitch = avg(ns.pitch);
              profileRef.current.neutralYaw = avg(ns.yaw);
              profileRef.current.neutralRoll = avg(rollList);
              setHoldProgress(0);
              setStage("thumb");
              return;
            }
          } else {
            // Lost alignment · reset hold + samples
            holdStartedAt = 0;
            setHoldProgress(0);
            resetSamples();
          }
        } else {
          setEyeAlignment({ leftIn: false, rightIn: false });
          holdStartedAt = 0;
          setHoldProgress(0);
        }
      } catch (err) {
        console.warn("[gaze] eye detect error", err);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [stage, error]);

  /* ── 3. Detection loop · thumb stage ────────────────────────────── */
  useEffect(() => {
    if (stage !== "thumb" || error) return;
    if (!videoRef.current) return;

    let raf = 0;
    let holdStartedAt = 0;

    const tick = async (t: number) => {
      const video = videoRef.current;
      if (!video) return;
      try {
        const hl = await loadHandLandmarker();
        const result = detectHandsFromVideo(hl, video, t);
        const hand = result?.landmarks?.[0];
        const isUp = hand ? isThumbsUp(hand) : false;

        if (isUp) {
          if (holdStartedAt === 0) holdStartedAt = t;
          const elapsed = t - holdStartedAt;
          setHoldProgress(Math.min(1, elapsed / THUMB_HOLD_MS));
          if (elapsed >= THUMB_HOLD_MS) {
            // Save profile and finish
            profileRef.current.computedAt = Date.now();
            saveProfile(profileRef.current);
            setHoldProgress(0);
            setStage("done");
            // Hold the splash briefly so the user reads "datos biométricos
            // confirmados", then orchestrator redirects to "/".
            window.setTimeout(() => onDone(profileRef.current), 1600);
            return;
          }
        } else {
          holdStartedAt = 0;
          setHoldProgress(0);
        }
      } catch (err) {
        console.warn("[gaze] thumb detect error", err);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [stage, error, onDone]);

  /* ── 4. Render ──────────────────────────────────────────────────── */
  // Video sizing: large enough that the rings sit naturally where eyes go.
  // Square aspect because we're using normalized coordinates relative to a
  // square layout box.
  const videoSize = "min(82vmin, 360px)";

  return (
    <div
      className="fixed inset-0 z-[930] overflow-hidden"
      style={{ background: "#000" }}
      role="dialog"
      aria-modal="true"
    >
      {/* Hairlines */}
      <div
        aria-hidden
        className="absolute top-0 inset-x-0 pointer-events-none"
        style={{
          height: "1px",
          background:
            "linear-gradient(90deg, transparent, rgba(0,240,255,0.55) 50%, transparent)",
        }}
      />
      <div
        aria-hidden
        className="absolute bottom-0 inset-x-0 pointer-events-none"
        style={{
          height: "1px",
          background:
            "linear-gradient(90deg, transparent, rgba(255,46,196,0.45) 50%, transparent)",
        }}
      />

      {/* Cancel button */}
      <button
        type="button"
        onClick={onCancel}
        className="absolute z-20 flex items-center justify-center rounded-full transition-all duration-300 hover:scale-110 active:scale-95"
        style={{
          top: "calc(env(safe-area-inset-top, 0px) + 1.25rem)",
          right: "calc(env(safe-area-inset-right, 0px) + 1.25rem)",
          width: "44px",
          height: "44px",
          background: "rgba(8, 8, 12, 0.6)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          border: "0.5px solid rgba(0, 240, 255, 0.28)",
        }}
        aria-label="Cancelar calibración"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-bone-dim"
          style={{ width: "42%", height: "42%" }}
          aria-hidden
        >
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>

      {/* Prompt · top */}
      <div
        className="absolute inset-x-0 z-10 flex flex-col items-center text-center pointer-events-none px-6"
        style={{
          top: "calc(env(safe-area-inset-top, 0px) + clamp(3.5rem, 10vh, 7rem))",
        }}
      >
        <p
          className="font-mono uppercase tabular-nums text-cyan font-medium mb-3"
          style={{
            fontSize: "clamp(0.5rem, 1.05vw, 0.6rem)",
            letterSpacing: "0.42em",
            textShadow: "0 0 12px rgba(0,240,255,0.45)",
          }}
        >
          {error
            ? "· error ·"
            : stage === "thumb"
              ? "· paso 2 de 2 ·"
              : "· paso 1 de 2 ·"}
        </p>
        <h2
          className="font-serif italic font-normal"
          style={{
            fontSize: "clamp(22px, 4.6vw, 38px)",
            lineHeight: "1.1",
            letterSpacing: "-0.025em",
            color: "#E8F2F0",
            textShadow:
              "0 1px 0 rgba(0,0,0,0.6), 0 0 36px rgba(0,240,255,0.18)",
            maxWidth: "22ch",
          }}
        >
          {error ? "No pudimos." : STAGE_LABEL[stage]}
        </h2>
        {error && (
          <p
            className="font-sans font-light text-bone-dim/85 max-w-[52ch] mt-3"
            style={{
              fontSize: "clamp(13px, 1.5vw, 16px)",
              lineHeight: "1.55",
              whiteSpace: "pre-line",
            }}
          >
            {error}
          </p>
        )}
      </div>

      {/* Centered camera + eye-circles container */}
      <div
        className="absolute"
        style={{
          top: "50%",
          left: "50%",
          width: videoSize,
          height: videoSize,
          transform: "translate(-50%, -50%)",
        }}
      >
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            borderRadius: "20px",
            border: "0.5px solid rgba(0,240,255,0.32)",
            boxShadow:
              "inset 0 1px 0 rgba(255,255,255,0.05), 0 16px 40px rgba(0,0,0,0.65), 0 0 32px rgba(0,240,255,0.12)",
            transform: "scaleX(-1)",
            zIndex: 1,
          }}
        />

        {/* Eye-target rings · only during eyes stage */}
        {stage === "eyes" && !error && (
          <>
            <EyeRing
              cx={EYE_TARGET_LEFT_DISPLAY.x}
              cy={EYE_TARGET_LEFT_DISPLAY.y}
              active={eyeAlignment.rightIn}
            />
            <EyeRing
              cx={EYE_TARGET_RIGHT_DISPLAY.x}
              cy={EYE_TARGET_RIGHT_DISPLAY.y}
              active={eyeAlignment.leftIn}
            />
            {/* Iris dots · live tracking feedback */}
            {eyeAlignment.leftIris && (
              <IrisDot
                x={eyeAlignment.leftIris.x}
                y={eyeAlignment.leftIris.y}
              />
            )}
            {eyeAlignment.rightIris && (
              <IrisDot
                x={eyeAlignment.rightIris.x}
                y={eyeAlignment.rightIris.y}
              />
            )}
          </>
        )}

        {/* Thumb prompt overlay · subtle ring + pulse */}
        {stage === "thumb" && !error && <ThumbHint progress={holdProgress} />}
      </div>

      {/* Progress bar · global hold indicator below the camera */}
      {!error && (stage === "eyes" || stage === "thumb") && (
        <div
          className="absolute inset-x-0 z-10 flex justify-center pointer-events-none"
          style={{
            bottom:
              "calc(env(safe-area-inset-bottom, 0px) + clamp(3rem, 10vh, 6rem))",
          }}
          aria-hidden
        >
          <div
            style={{
              width: "min(280px, 60vw)",
              height: "1px",
              background: "rgba(245,240,229,0.08)",
              position: "relative",
              overflow: "hidden",
              borderRadius: "999px",
            }}
          >
            <div
              style={{
                width: `${holdProgress * 100}%`,
                height: "100%",
                background:
                  "linear-gradient(90deg, rgba(0,240,255,0.95) 0%, rgba(0,240,255,1) 100%)",
                boxShadow: "0 0 8px rgba(0,240,255,0.6)",
                transition: "width 60ms linear",
              }}
            />
          </div>
        </div>
      )}

      {/* Tap-to-start overlay · iOS Safari user-gesture fallback */}
      {needsTapToStart && (
        <button
          type="button"
          onClick={async () => {
            const v = videoRef.current;
            const stream = pendingStreamRef.current;
            if (!v || !stream) return;
            try {
              if (!v.srcObject) v.srcObject = stream;
              await v.play();
              setNeedsTapToStart(false);
              setStage("eyes");
            } catch (err) {
              console.error("[gaze] tap-to-start play failed", err);
              setError("No pudimos iniciar la cámara. Revisa los permisos del navegador.");
            }
          }}
          className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-6 cursor-pointer"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(0,8,16,0.85) 0%, rgba(0,0,0,0.95) 80%)",
          }}
        >
          <span
            className="font-mono uppercase tabular-nums text-cyan font-medium"
            style={{
              fontSize: "0.55rem",
              letterSpacing: "0.42em",
              textShadow: "0 0 12px rgba(0,240,255,0.6)",
            }}
          >
            · cámara · esperando permiso ·
          </span>
          <span
            className="font-serif italic font-normal"
            style={{
              fontSize: "clamp(28px, 5.5vw, 48px)",
              lineHeight: "1",
              color: "#E8F2F0",
              textShadow:
                "0 1px 0 rgba(0,0,0,0.6), 0 0 32px rgba(0,240,255,0.3)",
            }}
          >
            Toca para activar
          </span>
          <span
            className="font-sans font-light italic text-bone-dim/85 max-w-[40ch] text-center px-6"
            style={{ fontSize: "clamp(13px, 1.5vw, 16px)", lineHeight: "1.55" }}
          >
            Tu navegador móvil necesita un toque para encender la cámara.
          </span>
        </button>
      )}

      {/* Done splash · datos biométricos confirmados */}
      {stage === "done" && (
        <div
          className="absolute inset-0 z-30 flex flex-col items-center justify-center pointer-events-none gap-5 px-6"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(0,8,12,0.92) 0%, rgba(0,0,0,0.98) 70%)",
            animation: "done-fade 480ms cubic-bezier(0.16,1,0.3,1) forwards",
          }}
        >
          <span
            aria-hidden
            className="text-cyan"
            style={{
              fontSize: "clamp(48px, 9vw, 80px)",
              lineHeight: "1",
              fontWeight: 200,
              filter: "drop-shadow(0 0 28px rgba(0,240,255,0.5))",
            }}
          >
            ✓
          </span>
          <p
            className="font-mono uppercase tabular-nums text-cyan font-medium"
            style={{
              fontSize: "clamp(0.6rem, 1.4vw, 0.78rem)",
              letterSpacing: "0.5em",
              paddingLeft: "0.5em",
              textShadow: "0 0 16px rgba(0,240,255,0.55)",
            }}
          >
            datos biométricos confirmados
          </p>
          <p
            className="font-serif italic font-normal text-bone"
            style={{
              fontSize: "clamp(20px, 3.6vw, 32px)",
              letterSpacing: "-0.02em",
              lineHeight: "1.1",
              maxWidth: "20ch",
              textAlign: "center",
              textShadow: "0 0 32px rgba(0,240,255,0.18)",
            }}
          >
            Bienvenido al sistema.
          </p>
          <style jsx>{`
            @keyframes done-fade {
              0% {
                opacity: 0;
                transform: scale(0.96);
              }
              100% {
                opacity: 1;
                transform: scale(1);
              }
            }
          `}</style>
        </div>
      )}
    </div>
  );
}

/* ── helpers ─────────────────────────────────────────────────────── */

function dist(a: { x: number; y: number }, b: { x: number; y: number }) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

function avg(arr: number[]): number {
  if (arr.length === 0) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

/* ── small components ────────────────────────────────────────────── */

function EyeRing({
  cx,
  cy,
  active,
}: {
  cx: number;
  cy: number;
  active: boolean;
}) {
  const ringSize = "22%";
  return (
    <span
      aria-hidden
      className="absolute pointer-events-none"
      style={{
        left: `${cx * 100}%`,
        top: `${cy * 100}%`,
        width: ringSize,
        height: ringSize,
        transform: "translate(-50%, -50%)",
        borderRadius: "50%",
        zIndex: 3,
        // Outer ring
        boxShadow: active
          ? "0 0 0 1.5px #00F0FF, 0 0 24px rgba(0,240,255,0.6), inset 0 0 16px rgba(0,240,255,0.35)"
          : "0 0 0 1px rgba(0,240,255,0.55), 0 0 12px rgba(0,240,255,0.2)",
        background: active
          ? "radial-gradient(circle, rgba(0,240,255,0.18) 0%, transparent 70%)"
          : "transparent",
        transition:
          "box-shadow 220ms cubic-bezier(0.4,0,0.2,1), background 220ms ease, transform 220ms cubic-bezier(0.4,0,0.2,1)",
        animation: active ? "none" : "ring-pulse 2.4s ease-in-out infinite",
      }}
    >
      <style jsx>{`
        @keyframes ring-pulse {
          0%,
          100% {
            transform: translate(-50%, -50%) scale(1);
            opacity: 0.85;
          }
          50% {
            transform: translate(-50%, -50%) scale(1.06);
            opacity: 1;
          }
        }
      `}</style>
    </span>
  );
}

function IrisDot({ x, y }: { x: number; y: number }) {
  return (
    <span
      aria-hidden
      className="absolute pointer-events-none"
      style={{
        left: `${x * 100}%`,
        top: `${y * 100}%`,
        width: "8px",
        height: "8px",
        marginLeft: "-4px",
        marginTop: "-4px",
        borderRadius: "50%",
        background: "#A0F0F0",
        boxShadow: "0 0 12px rgba(160, 240, 240, 0.9)",
        zIndex: 4,
        transition: "left 80ms linear, top 80ms linear",
      }}
    />
  );
}

function ThumbHint({ progress }: { progress: number }) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center pointer-events-none"
      style={{ zIndex: 3 }}
    >
      <div
        style={{
          width: "44%",
          height: "44%",
          borderRadius: "50%",
          border: "1px solid rgba(0,240,255,0.45)",
          background: "radial-gradient(circle, rgba(0,240,255,0.08) 0%, transparent 70%)",
          boxShadow: "0 0 32px rgba(0,240,255,0.2)",
          position: "relative",
        }}
      >
        {/* Conic-progress ring fills as the thumb is held */}
        <div
          style={{
            position: "absolute",
            inset: "-4px",
            borderRadius: "50%",
            background: `conic-gradient(#00F0FF ${progress * 360}deg, transparent ${progress * 360}deg)`,
            mask: "radial-gradient(circle, transparent 60%, black 62%)",
            WebkitMask:
              "radial-gradient(circle, transparent 60%, black 62%)",
            opacity: 0.95,
          }}
        />
        {/* Thumb glyph in center */}
        <svg
          viewBox="0 0 48 48"
          style={{
            position: "absolute",
            inset: "20%",
            width: "60%",
            height: "60%",
            color: "#A0F0F0",
            filter: "drop-shadow(0 0 12px rgba(0,240,255,0.6))",
          }}
        >
          <path
            d="M16 42 L16 22 Q16 18 20 18 L22 18 Q26 18 26 14 L26 8 Q26 4 30 4 Q34 4 34 8 L34 18 Q34 22 30 22 L28 22 Q34 22 34 26 L34 36 Q34 42 28 42 Z"
            fill="currentColor"
            stroke="#00F0FF"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
