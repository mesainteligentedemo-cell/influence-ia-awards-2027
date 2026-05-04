import type { CalibrationProfile } from "./gesture-detector";

const KEY = "gaze-calibration-profile";
const TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

interface Stored {
  profile: CalibrationProfile;
  savedAt: number;
}

export function saveProfile(profile: CalibrationProfile): void {
  if (typeof localStorage === "undefined") return;
  try {
    const stored: Stored = { profile, savedAt: Date.now() };
    localStorage.setItem(KEY, JSON.stringify(stored));
  } catch {
    /* ignore */
  }
}

export function loadProfile(): CalibrationProfile | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed: Stored = JSON.parse(raw);
    if (Date.now() - parsed.savedAt > TTL_MS) {
      localStorage.removeItem(KEY);
      return null;
    }
    return parsed.profile;
  } catch {
    return null;
  }
}

export function clearProfile(): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
