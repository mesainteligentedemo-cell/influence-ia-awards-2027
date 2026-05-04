"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useMode } from "../ModeProvider";
import GazeTutorial from "./GazeTutorial";
import GazeCountdown from "./GazeCountdown";
import GazeCalibration from "./GazeCalibration";
import GazeRuntime from "./GazeRuntime";

/**
 * GazeOrchestrator · single entry point for MODO MIRADA.
 *
 * Lifecycle:
 *   1. mode flips to "mirada" + not calibrated → show GazeTutorial
 *   2. user accepts tutorial → GazeCountdown (3·2·1)
 *   3. countdown completes → GazeCalibration
 *   4. calibration completes → redirect to "/" (the services gateway) and mount runtime
 *   5. while runtime active · double-flick or HUD click → reopens tutorial
 *
 * Sits at app-root level (in layout.tsx) so it persists across route changes.
 */
type Stage = "idle" | "tutorial" | "countdown" | "calibration" | "runtime";

export default function GazeOrchestrator() {
  const { mode, calibrated, setCalibrated, setMode } = useMode();
  const [stage, setStage] = useState<Stage>("idle");
  const router = useRouter();
  const pathname = usePathname();

  // Drive stage from mode + calibrated
  useEffect(() => {
    if (mode !== "mirada") {
      setStage("idle");
      return;
    }
    if (!calibrated) {
      setStage("tutorial");
      return;
    }
    setStage("runtime");
  }, [mode, calibrated]);

  if (stage === "idle") return null;

  if (stage === "tutorial") {
    return (
      <GazeTutorial
        onContinue={() => setStage("countdown")}
        onClose={() => setMode("tacto")}
      />
    );
  }

  if (stage === "countdown") {
    return <GazeCountdown onDone={() => setStage("calibration")} />;
  }

  if (stage === "calibration") {
    return (
      <GazeCalibration
        onDone={() => {
          setCalibrated(true);
          // Land the user on the home gateway where VerticalsPreview shows
          // the 5 servicios. The runtime takes over from there. Skip the push
          // when already on home so we don't trigger a needless navigation.
          if (pathname !== "/") {
            router.push("/");
          }
          setStage("runtime");
        }}
        onCancel={() => setMode("tacto")}
      />
    );
  }

  if (stage === "runtime") {
    return (
      <GazeRuntime
        onRequestModeChange={() => {
          setCalibrated(false);
          setStage("tutorial");
        }}
      />
    );
  }

  return null;
}
