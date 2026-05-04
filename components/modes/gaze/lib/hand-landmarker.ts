/**
 * MediaPipe Hand Landmarker · lazy-loaded singleton.
 *
 * Detects up to 2 hands · returns 21 landmarks per hand. Used here for
 * thumbs-up gesture detection (fire CTA click).
 */
import type {
  HandLandmarker,
  HandLandmarkerResult,
} from "@mediapipe/tasks-vision";

let landmarkerInstance: HandLandmarker | null = null;
let loadingPromise: Promise<HandLandmarker> | null = null;

// Keep this in lockstep with face-landmarker.ts and the version in package.json.
const MEDIAPIPE_VERSION = "0.10.35";
const WASM_BASE = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/wasm`;
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task";

export async function loadHandLandmarker(): Promise<HandLandmarker> {
  if (landmarkerInstance) return landmarkerInstance;
  if (loadingPromise) return loadingPromise;

  loadingPromise = (async () => {
    try {
      const { HandLandmarker, FilesetResolver } = await import(
        "@mediapipe/tasks-vision"
      );
      const fileset = await FilesetResolver.forVisionTasks(WASM_BASE);
      landmarkerInstance = await HandLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: MODEL_URL,
          delegate: "GPU",
        },
        runningMode: "VIDEO",
        numHands: 2,
        minHandDetectionConfidence: 0.5,
        minHandPresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
      return landmarkerInstance;
    } catch (err) {
      loadingPromise = null;
      throw err;
    }
  })();

  return loadingPromise;
}

export function detectHandsFromVideo(
  landmarker: HandLandmarker,
  video: HTMLVideoElement,
  timestamp: number,
): HandLandmarkerResult | null {
  if (video.readyState < 2) return null;
  return landmarker.detectForVideo(video, timestamp);
}

/**
 * Detect "thumbs up" pose from a 21-landmark hand.
 *
 * Geometry rules:
 *   - thumb tip (4) is ABOVE thumb IP (3) AND ABOVE thumb MCP (2) → thumb extended up
 *   - index, middle, ring, pinky tips (8,12,16,20) are BELOW their PIP joints (6,10,14,18) → fingers curled
 *
 * Y axis: smaller Y = higher on screen.
 */
export function isThumbsUp(landmarks: { x: number; y: number; z: number }[]): boolean {
  if (!landmarks || landmarks.length < 21) return false;
  const thumbTip = landmarks[4];
  const thumbIp = landmarks[3];
  const thumbMcp = landmarks[2];
  const wrist = landmarks[0];

  // Thumb pointing up · tip Y must be significantly above wrist
  const thumbUp =
    thumbTip.y < thumbIp.y &&
    thumbIp.y < thumbMcp.y &&
    thumbTip.y < wrist.y - 0.1;

  if (!thumbUp) return false;

  // Other 4 fingers curled · tip Y > PIP Y
  const indexCurled = landmarks[8].y > landmarks[6].y;
  const middleCurled = landmarks[12].y > landmarks[10].y;
  const ringCurled = landmarks[16].y > landmarks[14].y;
  const pinkyCurled = landmarks[20].y > landmarks[18].y;

  return indexCurled && middleCurled && ringCurled && pinkyCurled;
}

export function disposeHandLandmarker(): void {
  if (landmarkerInstance) {
    try {
      landmarkerInstance.close();
    } catch {
      /* ignore */
    }
    landmarkerInstance = null;
    loadingPromise = null;
  }
}
