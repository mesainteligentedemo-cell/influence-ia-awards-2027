/**
 * MediaPipe Face Landmarker · lazy-loaded singleton.
 *
 * Loads ~3MB only when MODO MIRADA is selected. Returns:
 *   - 478 face landmarks
 *   - facialTransformationMatrix (4×4 · contains head pose)
 *   - blendshapes (52 values · for blink/expression detection)
 *
 * Browser support: Chrome 88+, Edge 88+, Safari 14.5+, Firefox 90+.
 */
import type { FaceLandmarker, FaceLandmarkerResult } from "@mediapipe/tasks-vision";

let landmarkerInstance: FaceLandmarker | null = null;
let loadingPromise: Promise<FaceLandmarker> | null = null;

// Pinned to the version installed in package.json. If you bump
// `@mediapipe/tasks-vision`, also bump this constant — version drift between
// the JS bindings and the WASM binaries causes `FilesetResolver` to throw on
// init with a confusing "module not found" error.
const MEDIAPIPE_VERSION = "0.10.35";
const WASM_BASE = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/wasm`;
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task";

export async function loadFaceLandmarker(): Promise<FaceLandmarker> {
  if (landmarkerInstance) return landmarkerInstance;
  if (loadingPromise) return loadingPromise;

  loadingPromise = (async () => {
    try {
      const { FaceLandmarker, FilesetResolver } = await import(
        "@mediapipe/tasks-vision"
      );
      const fileset = await FilesetResolver.forVisionTasks(WASM_BASE);
      landmarkerInstance = await FaceLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: MODEL_URL,
          delegate: "GPU",
        },
        runningMode: "VIDEO",
        numFaces: 1,
        outputFaceBlendshapes: true,
        outputFacialTransformationMatrixes: true,
        minFaceDetectionConfidence: 0.5,
        minFacePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
      return landmarkerInstance;
    } catch (err) {
      // Reset the cached promise so the user can retry after a transient
      // network failure or a permission flow. Otherwise every subsequent call
      // would re-await the same rejected promise.
      loadingPromise = null;
      throw err;
    }
  })();

  return loadingPromise;
}

/** Detect from a video element. Pass performance.now() for `timestamp`. */
export function detectFromVideo(
  landmarker: FaceLandmarker,
  video: HTMLVideoElement,
  timestamp: number,
): FaceLandmarkerResult | null {
  if (video.readyState < 2) return null;
  return landmarker.detectForVideo(video, timestamp);
}

/**
 * Decompose a 4×4 facial transformation matrix into Euler angles.
 * Returns angles in degrees · positive yaw = head turned right · positive pitch = head down.
 */
export function decomposePose(matrix4x4: number[]): {
  yaw: number;
  pitch: number;
  roll: number;
  tx: number;
  ty: number;
  tz: number;
} {
  // MediaPipe returns the matrix in row-major order, 16 values total.
  // m[0..3] = first row, m[4..7] = second row, etc.
  const m = matrix4x4;
  // Extract rotation values from the 3×3 sub-matrix
  // Using standard YXZ decomposition (yaw-pitch-roll)
  const r00 = m[0],
    r02 = m[2];
  const r10 = m[4],
    r11 = m[5],
    r12 = m[6];
  const r22 = m[10];

  const RAD = 180 / Math.PI;
  const pitch = Math.asin(-r12) * RAD;
  let yaw = 0;
  let roll = 0;
  if (Math.abs(r12) < 0.99999) {
    yaw = Math.atan2(r02, r22) * RAD;
    roll = Math.atan2(r10, r11) * RAD;
  } else {
    yaw = Math.atan2(-m[8], r00) * RAD;
  }
  return {
    yaw,
    pitch,
    roll,
    tx: m[3],
    ty: m[7],
    tz: m[11],
  };
}

export function disposeFaceLandmarker(): void {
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
