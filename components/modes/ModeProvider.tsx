"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type ExperienceMode = "tacto" | "voz" | "mirada";

interface ModeContext {
  mode: ExperienceMode;
  setMode: (m: ExperienceMode) => void;
  /** Whether the user has completed calibration for the current mode (only meaningful for voz/mirada) */
  calibrated: boolean;
  setCalibrated: (v: boolean) => void;
  /** True when the gaze tutorial is open (4-gesture demo before calibration) */
  showTutorial: boolean;
  setShowTutorial: (v: boolean) => void;
  /** True when the gaze calibration is open (5-step) */
  showCalibration: boolean;
  setShowCalibration: (v: boolean) => void;
}

const Ctx = createContext<ModeContext | null>(null);

const STORAGE_KEY = "experience-mode";
const STORAGE_KEY_CALIBRATED = "experience-mode-calibrated";

/**
 * ModeProvider · single source of truth for the active interaction mode.
 *
 * - "tacto"   default · standard mouse/touch
 * - "voz"     speech recognition (Web Speech API)
 * - "mirada"  face/hand tracking (MediaPipe Face + Hand Landmarker)
 *
 * Persists in localStorage. On mount, reads the saved mode (default "tacto").
 * `body[data-mode]` attribute is mirrored so CSS can scope styles per mode.
 */
export function ModeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ExperienceMode>("tacto");
  const [calibrated, setCalibrated] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [showCalibration, setShowCalibration] = useState(false);

  // Hydrate from localStorage on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "voz" || saved === "mirada" || saved === "tacto") {
        setModeState(saved);
      }
      const cal = localStorage.getItem(STORAGE_KEY_CALIBRATED);
      if (cal === saved) setCalibrated(true);
    } catch {
      /* localStorage blocked · default tacto */
    }
  }, []);

  // Mirror to body data attribute for CSS scoping
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.dataset.mode = mode;
    return () => {
      delete document.body.dataset.mode;
    };
  }, [mode]);

  const setMode = (m: ExperienceMode) => {
    setModeState(m);
    if (m === "tacto") setCalibrated(false);
    try {
      localStorage.setItem(STORAGE_KEY, m);
      // Reset calibration flag when switching modes
      if (m !== mode) {
        localStorage.removeItem(STORAGE_KEY_CALIBRATED);
      }
    } catch {
      /* ignore */
    }
  };

  const wrappedSetCalibrated = (v: boolean) => {
    setCalibrated(v);
    try {
      if (v) {
        localStorage.setItem(STORAGE_KEY_CALIBRATED, mode);
      } else {
        localStorage.removeItem(STORAGE_KEY_CALIBRATED);
      }
    } catch {
      /* ignore */
    }
  };

  return (
    <Ctx.Provider
      value={{
        mode,
        setMode,
        calibrated,
        setCalibrated: wrappedSetCalibrated,
        showTutorial,
        setShowTutorial,
        showCalibration,
        setShowCalibration,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useMode() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useMode must be inside <ModeProvider>");
  return ctx;
}
