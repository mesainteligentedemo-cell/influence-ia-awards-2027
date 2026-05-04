"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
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
import { GestureDetector } from "./lib/gesture-detector";
import { loadProfile } from "./lib/persistence";
import { getModuleSnap } from "./lib/module-snap";
import GazeHUD from "./GazeHUD";
import GestureFeedback, { type FeedbackKind } from "./GestureFeedback";
import ModuleNavigator from "./ModuleNavigator";
import { useCtaFocus } from "./CtaFocusManager";

interface Props {
  onRequestModeChange: () => void;
}

/**
 * GazeRuntime · the always-on orchestrator while MODO MIRADA is active.
 *
 * Spins up camera + face/hand landmarkers + gesture detector. Each detected
 * gesture is mapped to an action:
 *   - down-flick   → next module
 *   - up-flick     → prev module
 *   - look-left    → focus prev CTA in current module
 *   - look-right   → focus next CTA in current module
 *   - thumbs-up    → click focused CTA
 *   - double-down/up → open mode menu (request mode change)
 *
 * Renders the HUD, ModuleNavigator, GestureFeedback overlays, and a hidden
 * <video> for camera input.
 */
export default function GazeRuntime({ onRequestModeChange }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const pathname = usePathname();
  const [activeModule, setActiveModule] = useState(0);
  const [moduleCount, setModuleCount] = useState(0);
  const [feedback, setFeedback] = useState<FeedbackKind | null>(null);
  const [faceVisible, setFaceVisible] = useState(false);
  const [streamReady, setStreamReady] = useState(false);
  const detectorRef = useRef<GestureDetector | null>(null);
  const { focusedIndex, ctaCount, focusNext, focusPrev, clickFocused } =
    useCtaFocus(activeModule);

  // Initialize detector with saved calibration profile
  useEffect(() => {
    const profile = loadProfile();
    if (profile) {
      detectorRef.current = new GestureDetector(profile);
    } else {
      detectorRef.current = new GestureDetector();
    }
  }, []);

  // Activate module snap mode + camera
  useEffect(() => {
    const snap = getModuleSnap();
    snap.activate();
    setModuleCount(snap.count());
    const unsubscribe = snap.onChange((idx) => setActiveModule(idx));

    let stream: MediaStream | null = null;
    let cancelled = false;

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        });
      } catch {
        return;
      }
      if (cancelled || !videoRef.current) {
        if (stream) stream.getTracks().forEach((t) => t.stop());
        return;
      }
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setStreamReady(true);
    })();

    return () => {
      cancelled = true;
      unsubscribe();
      snap.deactivate();
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // Re-scan modules whenever the App Router pathname changes. Next.js does
  // not fire popstate on `router.push`, so popstate alone misses the
  // post-calibration redirect to "/" plus any in-runtime gesture-driven
  // navigation between verticals. Re-scanning rebuilds the module list and
  // resets the active index so the snap stays in sync with the new page.
  useEffect(() => {
    const snap = getModuleSnap();
    // Defer one tick so the new page's DOM is committed before we query for
    // [data-mirada-module] elements. Without this we'd often re-scan against
    // the previous route's tree and end up with a stale module count.
    const t = window.setTimeout(() => {
      snap.scan();
      setModuleCount(snap.count());
      snap.go(0);
      setActiveModule(0);
    }, 60);
    return () => window.clearTimeout(t);
  }, [pathname]);

  // Detection loop
  useEffect(() => {
    if (!streamReady || !videoRef.current || !detectorRef.current) return;
    let raf: number;
    let lastFaceFrameAt = 0;

    const tick = async (t: number) => {
      const video = videoRef.current;
      const detector = detectorRef.current;
      if (!video || !detector) return;

      try {
        const fl = await loadFaceLandmarker();
        const result = detectFromVideo(fl, video, t);

        if (result?.facialTransformationMatrixes?.[0]?.data) {
          const pose = decomposePose(
            Array.from(result.facialTransformationMatrixes[0].data),
          );
          detector.pushPose(t, pose.pitch, pose.yaw);
          lastFaceFrameAt = t;
          if (!faceVisible) setFaceVisible(true);
        } else if (t - lastFaceFrameAt > 3000) {
          if (faceVisible) setFaceVisible(false);
        }

        const hl = await loadHandLandmarker();
        const handResult = detectHandsFromVideo(hl, video, t);
        const thumbs =
          handResult?.landmarks?.[0] && isThumbsUp(handResult.landmarks[0]);
        detector.pushThumbsUp(t, !!thumbs);

        // Drain gestures
        const gestures = detector.consume();
        for (const g of gestures) {
          handleGesture(g);
        }
      } catch (err) {
        console.warn("[gaze runtime] detect error", err);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [streamReady]);

  function handleGesture(g: string) {
    const snap = getModuleSnap();
    switch (g) {
      case "down-flick":
        snap.next();
        showFeedback("next");
        break;
      case "up-flick":
        snap.prev();
        showFeedback("prev");
        break;
      case "look-right":
        focusNext();
        showFeedback("right");
        break;
      case "look-left":
        focusPrev();
        showFeedback("left");
        break;
      case "thumbs-up":
        clickFocused();
        showFeedback("click");
        break;
      case "double-down":
      case "double-up":
        onRequestModeChange();
        break;
    }
  }

  function showFeedback(kind: FeedbackKind) {
    setFeedback(kind);
    window.setTimeout(() => setFeedback(null), 700);
  }

  return (
    <>
      {/* Hidden video · used by landmarkers · positioned in HUD */}
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className="hidden"
      />
      <GazeHUD
        videoRef={videoRef}
        moduleIndex={activeModule}
        moduleCount={moduleCount}
        faceVisible={faceVisible}
        onClickMode={onRequestModeChange}
      />
      <ModuleNavigator
        activeIndex={activeModule}
        count={moduleCount}
      />
      {feedback && <GestureFeedback kind={feedback} />}
      {/* Hint overlay when no CTAs in current module */}
      {ctaCount === 0 && (
        <div
          className="fixed left-1/2 z-[850] pointer-events-none"
          style={{
            bottom: "calc(env(safe-area-inset-bottom, 0px) + 6vh)",
            transform: "translateX(-50%)",
          }}
          aria-hidden
        >
          <p
            className="font-mono uppercase text-bone-dim/55 tabular-nums"
            style={{ fontSize: "0.5rem", letterSpacing: "0.32em" }}
          >
            · sin botones · baja la mirada para avanzar ·
          </p>
        </div>
      )}
      {/* Always show focused CTA index when there are CTAs */}
      {ctaCount > 0 && (
        <div
          className="fixed right-[clamp(3rem,8vw,5rem)] z-[850] pointer-events-none"
          style={{
            bottom: "calc(env(safe-area-inset-bottom, 0px) + 4vh)",
          }}
          aria-hidden
        >
          <p
            className="font-mono uppercase text-cyan/70 tabular-nums"
            style={{
              fontSize: "0.5rem",
              letterSpacing: "0.32em",
              textShadow: "0 0 12px rgba(0,240,255,0.4)",
            }}
          >
            cta {focusedIndex + 1} / {ctaCount}
          </p>
        </div>
      )}
    </>
  );
}
