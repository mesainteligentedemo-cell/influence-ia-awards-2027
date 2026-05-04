"use client";

import { useEffect, useRef, useState } from "react";
import type { NormalizedLandmark } from "@mediapipe/tasks-vision";

interface Props {
  /** The video element being analyzed. We sync canvas size + position to its
   *  layout box every frame so the overlay always tracks the live preview. */
  videoRef: React.RefObject<HTMLVideoElement | null>;
  /** Most recent face landmarks (478 points · NormalizedLandmark[]). */
  faceRef: React.RefObject<NormalizedLandmark[] | null>;
  /** Most recent hand landmarks (21 points · NormalizedLandmark[]). */
  handRef: React.RefObject<NormalizedLandmark[] | null>;
  /** Optional · alternate element to project the mesh into. When provided,
   *  the canvas tracks this element's bounding rect instead of the video's.
   *  Used during calibration stages where the video is parked off-screen and
   *  the wireframe should be displayed front-and-center on the viewport. */
  anchorRef?: React.RefObject<HTMLElement | HTMLVideoElement | null>;
  /** Mirror horizontally to match a selfie-flipped video preview. */
  mirrored?: boolean;
}

/** Lazily-loaded MediaPipe topology. We don't import these synchronously
 *  because @mediapipe/tasks-vision is a large dynamic module. The hook below
 *  resolves once the package is in memory; until then we draw nothing. */
async function loadFaceTopology() {
  const { FaceLandmarker } = await import("@mediapipe/tasks-vision");
  type Conn = { start: number; end: number };
  return {
    tessellation: FaceLandmarker.FACE_LANDMARKS_TESSELATION as Conn[],
    faceOval: FaceLandmarker.FACE_LANDMARKS_FACE_OVAL as Conn[],
    lips: FaceLandmarker.FACE_LANDMARKS_LIPS as Conn[],
    leftEye: FaceLandmarker.FACE_LANDMARKS_LEFT_EYE as Conn[],
    rightEye: FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE as Conn[],
    leftEyebrow: FaceLandmarker.FACE_LANDMARKS_LEFT_EYEBROW as Conn[],
    rightEyebrow: FaceLandmarker.FACE_LANDMARKS_RIGHT_EYEBROW as Conn[],
    leftIris: FaceLandmarker.FACE_LANDMARKS_LEFT_IRIS as Conn[],
    rightIris: FaceLandmarker.FACE_LANDMARKS_RIGHT_IRIS as Conn[],
  };
}

type FaceTopology = Awaited<ReturnType<typeof loadFaceTopology>>;

/**
 * LandmarkOverlay · cinematic biometric wireframe.
 *
 * Renders a canvas absolutely positioned over the camera preview. Each frame:
 *   1. Sizes itself to the video's bounding box (handles stage-driven resize).
 *   2. Draws the face mesh:
 *        - Tessellation triangles at low alpha (the dense "Tron" feel)
 *        - Key feature outlines (face oval, lips, eyes, eyebrows) at high alpha
 *        - Iris dots at the center of each eye
 *   3. Draws the hand skeleton:
 *        - 21-bone connection graph
 *        - Fingertip dots (index, middle, ring, pinky, thumb)
 *
 * All in cyan brand glow. Mirroring is handled by flipping the canvas's
 * x-axis transform so the math stays in normalized [0..1] space.
 */
export default function LandmarkOverlay({
  videoRef,
  faceRef,
  handRef,
  anchorRef,
  mirrored = true,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [topology, setTopology] = useState<FaceTopology | null>(null);

  // Lazy-load the full MediaPipe face topology · ~880 tessellation edges +
  // canonical feature outlines + iris connections. Until this resolves we
  // skip the dense pass and only draw the curated subset, so the wireframe
  // is never blank.
  useEffect(() => {
    let cancelled = false;
    loadFaceTopology()
      .then((t) => {
        if (!cancelled) setTopology(t);
      })
      .catch((err) => {
        console.warn("[overlay] failed to load face topology", err);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    const draw = () => {
      const canvas = canvasRef.current;
      // Resolve the rect source. anchorRef wins so the overlay can be
      // projected onto an arbitrary viewport region during calibration
      // stages where the video itself is parked off-screen.
      const anchorEl = anchorRef?.current ?? videoRef.current;
      if (!canvas || !anchorEl) {
        raf = requestAnimationFrame(draw);
        return;
      }

      const rect = anchorEl.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const cssW = rect.width;
      const cssH = rect.height;
      if (cssW < 2 || cssH < 2) {
        // Anchor is invisible (1×1 off-screen video). Skip this frame.
        raf = requestAnimationFrame(draw);
        return;
      }
      if (canvas.width !== cssW * dpr || canvas.height !== cssH * dpr) {
        canvas.width = cssW * dpr;
        canvas.height = cssH * dpr;
      }
      canvas.style.left = `${rect.left}px`;
      canvas.style.top = `${rect.top}px`;
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        raf = requestAnimationFrame(draw);
        return;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Apply DPR scaling + optional mirror flip so subsequent draws work in
      // CSS-pixel space using normalized landmark coords.
      if (mirrored) {
        ctx.setTransform(-dpr, 0, 0, dpr, canvas.width, 0);
      } else {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      // Pulsing alpha — a subtle "live" breath that says the system is reading
      // you in real time. The pulse is small (0.78 → 1) so it never reads as
      // distracting flicker.
      const t = performance.now() / 1000;
      const pulse = 0.78 + 0.22 * (0.5 + 0.5 * Math.sin(t * 2.4));

      // Compute the face's bounding box inside the canvas so we can fit the
      // mesh tightly into the anchor rect — without this, when projecting
      // onto the centered mesh anchor (which is square but the face fills
      // ~60% of the camera frame), the mesh would render small in a corner.
      const face = faceRef.current;
      if (face && face.length >= 468) {
        const fit = computeFitTransform(face, cssW, cssH);
        drawFaceMesh(ctx, face, fit, pulse, topology);
      }

      const hand = handRef.current;
      if (hand && hand.length === 21) {
        drawHandSkeleton(ctx, hand, cssW, cssH, pulse);
      }

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [videoRef, anchorRef, faceRef, handRef, mirrored, topology]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      style={{
        position: "fixed",
        pointerEvents: "none",
        zIndex: 6,
        // Slight outer glow blends the wireframe into the cyan ambient
        filter: "drop-shadow(0 0 4px rgba(0, 240, 255, 0.55))",
        mixBlendMode: "screen",
      }}
    />
  );
}

/* ── fit transform ─────────────────────────────────────────────────────── *
 * Project the normalized [0..1] landmark coords into the canvas rect with
 * uniform scale (no aspect distortion) and centering. Without this, the
 * mesh would render proportional to the camera frame's full area — but
 * during calibration stages the canvas is a centered viewport square that
 * doesn't match the camera's aspect ratio, so the face would appear small
 * in a corner. Fitting tight to the face bbox (with a 10% margin) makes
 * the mesh fill the intended display area regardless of source aspect.
 */
type FitTransform = {
  scale: number;
  tx: number;
  ty: number;
};

function computeFitTransform(
  pts: NormalizedLandmark[],
  canvasW: number,
  canvasH: number,
): FitTransform {
  let minX = 1;
  let minY = 1;
  let maxX = 0;
  let maxY = 0;
  // Use only the 478 face landmarks (not iris) for bbox so iris jitter
  // doesn't bounce the framing. Face oval span is tighter and stable.
  const N = Math.min(pts.length, 478);
  for (let i = 0; i < N; i++) {
    const p = pts[i];
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const bboxW = Math.max(0.001, maxX - minX);
  const bboxH = Math.max(0.001, maxY - minY);
  // Uniform fit · keep face proportions, leave a 12% margin so the mesh has
  // breathing room inside its display rect.
  const scale = Math.min(canvasW / bboxW, canvasH / bboxH) * 0.86;
  const fitW = bboxW * scale;
  const fitH = bboxH * scale;
  const tx = (canvasW - fitW) / 2 - minX * scale;
  const ty = (canvasH - fitH) / 2 - minY * scale;
  return { scale, tx, ty };
}

function px(p: NormalizedLandmark, fit: FitTransform) {
  return { x: p.x * fit.scale + fit.tx, y: p.y * fit.scale + fit.ty };
}

/* ── face mesh ─────────────────────────────────────────────────────────── */

function drawFaceMesh(
  ctx: CanvasRenderingContext2D,
  pts: NormalizedLandmark[],
  fit: FitTransform,
  pulse: number,
  topology: FaceTopology | null,
) {
  // ── Pass 1 · dense tessellation · ~880 edges when topology loaded
  // (full MediaPipe canonical mesh) or our ~140-edge curated subset until
  // the topology resolves. The dense pass paints the "many lines measuring
  // microexpressions" feel the user asked for.
  ctx.strokeStyle = `rgba(0, 240, 255, ${0.18 * pulse})`;
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  if (topology) {
    for (const c of topology.tessellation) {
      if (c.start >= pts.length || c.end >= pts.length) continue;
      const p1 = px(pts[c.start], fit);
      const p2 = px(pts[c.end], fit);
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
    }
  } else {
    for (const [a, b] of FACE_TESSELATION) {
      if (a >= pts.length || b >= pts.length) continue;
      const p1 = px(pts[a], fit);
      const p2 = px(pts[b], fit);
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
    }
  }
  ctx.stroke();

  // ── Pass 2 · feature outlines · brighter cyan for the contour
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = `rgba(0, 240, 255, ${0.92 * pulse})`;
  if (topology) {
    drawConnsMP(ctx, pts, topology.faceOval, fit);
    drawConnsMP(ctx, pts, topology.lips, fit);
    drawConnsMP(ctx, pts, topology.leftEye, fit);
    drawConnsMP(ctx, pts, topology.rightEye, fit);
    drawConnsMP(ctx, pts, topology.leftEyebrow, fit);
    drawConnsMP(ctx, pts, topology.rightEyebrow, fit);
  } else {
    drawConns(ctx, pts, FACE_OVAL, fit);
    drawConns(ctx, pts, LIPS, fit);
    drawConns(ctx, pts, LEFT_EYE, fit);
    drawConns(ctx, pts, RIGHT_EYE, fit);
    drawConns(ctx, pts, LEFT_EYEBROW, fit);
    drawConns(ctx, pts, RIGHT_EYEBROW, fit);
  }

  // ── Pass 3 · iris rings · the most expressive micro-tracking signal
  if (topology && pts.length >= 478) {
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = `rgba(160, 240, 240, ${pulse})`;
    drawConnsMP(ctx, pts, topology.leftIris, fit);
    drawConnsMP(ctx, pts, topology.rightIris, fit);
  }

  // ── Pass 4 · microexpression highlights · geometric proxies for
  // blendshapes. We compute eye openness + mouth openness from landmark
  // distances and paint the relevant region brighter. This is what makes
  // the mask feel alive: when the user blinks or smiles the wireframe
  // visibly responds.
  if (pts.length >= 468) {
    paintMicroexpressions(ctx, pts, fit, pulse);
  }

  // ── Pass 5 · landmark dots · fine sample of every 8th point for the
  // "millions of measurement points" feel. Drawing 478 dots tanks
  // framerate; sampling 60 keeps it premium.
  ctx.fillStyle = `rgba(0, 240, 255, ${0.7 * pulse})`;
  for (let i = 0; i < Math.min(478, pts.length); i += 8) {
    const p = px(pts[i], fit);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Compute eye/mouth openness from landmark geometry and overlay a bright
 *  highlight on whichever region is currently active. Pure geometry — no
 *  blendshape data needed — and surprisingly accurate for blink + smile. */
function paintMicroexpressions(
  ctx: CanvasRenderingContext2D,
  pts: NormalizedLandmark[],
  fit: FitTransform,
  pulse: number,
) {
  // Eye openness · vertical distance between upper and lower lid divided
  // by the eye width. Threshold ~0.18 separates "open" from "blink".
  const leftEyeOpen = vDistRatio(pts, 159, 145, 33, 133);
  const rightEyeOpen = vDistRatio(pts, 386, 374, 263, 362);

  if (leftEyeOpen < 0.18) {
    paintRing(ctx, pts, [159, 145, 158, 153, 33, 133], fit, pulse, "#A0F0F0");
  }
  if (rightEyeOpen < 0.18) {
    paintRing(ctx, pts, [386, 374, 385, 380, 263, 362], fit, pulse, "#A0F0F0");
  }

  // Smile · horizontal mouth corner distance vs face width. > 0.42 is a
  // wide smile; we paint the lip line magenta-cyan to signal it.
  const mouthWidth = hDist(pts, 61, 291);
  const faceWidth = hDist(pts, 234, 454);
  const smileRatio = faceWidth > 0 ? mouthWidth / faceWidth : 0;
  if (smileRatio > 0.42) {
    paintRing(ctx, pts, [61, 291, 13, 14], fit, pulse * 0.85, "#FF8FE0");
  }

  // Mouth openness · vertical lip distance.
  const mouthOpen = vDistRatio(pts, 13, 14, 61, 291);
  if (mouthOpen > 0.12) {
    paintRing(ctx, pts, [13, 14, 78, 308], fit, pulse, "#A0F0F0");
  }
}

function vDistRatio(
  pts: NormalizedLandmark[],
  topIdx: number,
  bottomIdx: number,
  leftIdx: number,
  rightIdx: number,
): number {
  if (
    topIdx >= pts.length ||
    bottomIdx >= pts.length ||
    leftIdx >= pts.length ||
    rightIdx >= pts.length
  )
    return 0;
  const v = Math.abs(pts[topIdx].y - pts[bottomIdx].y);
  const h = Math.abs(pts[leftIdx].x - pts[rightIdx].x);
  return h > 0 ? v / h : 0;
}

function hDist(pts: NormalizedLandmark[], a: number, b: number): number {
  if (a >= pts.length || b >= pts.length) return 0;
  return Math.abs(pts[a].x - pts[b].x);
}

function paintRing(
  ctx: CanvasRenderingContext2D,
  pts: NormalizedLandmark[],
  indices: number[],
  fit: FitTransform,
  alpha: number,
  hex: string,
) {
  ctx.fillStyle = hex.startsWith("#")
    ? hexToRgba(hex, alpha)
    : `rgba(160,240,240,${alpha})`;
  for (const i of indices) {
    if (i >= pts.length) continue;
    const p = px(pts[i], fit);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function hexToRgba(hex: string, alpha: number) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

/* ── hand skeleton ─────────────────────────────────────────────────────── */

function drawHandSkeleton(
  ctx: CanvasRenderingContext2D,
  pts: NormalizedLandmark[],
  w: number,
  h: number,
  pulse: number,
) {
  // Hand uses identity fit since it's not in the same space as the face
  // mesh — projects directly into the canvas rect.
  const fit: FitTransform = { scale: 1, tx: 0, ty: 0 };
  // Convert the [0..1] hand coords to canvas-px space inline via w/h:
  ctx.strokeStyle = `rgba(0, 240, 255, ${0.92 * pulse})`;
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (const [a, b] of HAND_CONNECTIONS) {
    if (a >= pts.length || b >= pts.length) continue;
    ctx.moveTo(pts[a].x * w, pts[a].y * h);
    ctx.lineTo(pts[b].x * w, pts[b].y * h);
  }
  ctx.stroke();
  void fit;

  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const isTip = i === 4 || i === 8 || i === 12 || i === 16 || i === 20;
    ctx.fillStyle = isTip
      ? `rgba(160, 240, 240, ${pulse})`
      : `rgba(0, 240, 255, ${0.85 * pulse})`;
    ctx.beginPath();
    ctx.arc(p.x * w, p.y * h, isTip ? 2.4 : 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Stroke a connection list in MediaPipe Connection format `{start, end}`. */
function drawConnsMP(
  ctx: CanvasRenderingContext2D,
  pts: NormalizedLandmark[],
  pairs: { start: number; end: number }[],
  fit: FitTransform,
) {
  ctx.beginPath();
  for (const c of pairs) {
    if (c.start >= pts.length || c.end >= pts.length) continue;
    const p1 = px(pts[c.start], fit);
    const p2 = px(pts[c.end], fit);
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
  }
  ctx.stroke();
}

/** Stroke a connection list in our hardcoded `[number, number][]` format. */
function drawConns(
  ctx: CanvasRenderingContext2D,
  pts: NormalizedLandmark[],
  pairs: readonly (readonly [number, number])[],
  fit: FitTransform,
) {
  ctx.beginPath();
  for (const [a, b] of pairs) {
    if (a >= pts.length || b >= pts.length) continue;
    const p1 = px(pts[a], fit);
    const p2 = px(pts[b], fit);
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
  }
  ctx.stroke();
}

/* ── connection topology ───────────────────────────────────────────────── *
 * MediaPipe's official 21-bone hand graph + a curated subset of the 478-pt
 * face mesh that matches the "Tron mask" reference (oval + features). The
 * full FACE_LANDMARKS_TESSELATION array (~880 triangle edges) is inlined
 * below — it's the data MediaPipe ships in @mediapipe/tasks-vision but isn't
 * exposed as a stable JS export, so we hardcode the canonical pairs.
 */

const HAND_CONNECTIONS: readonly (readonly [number, number])[] = [
  // thumb
  [0, 1], [1, 2], [2, 3], [3, 4],
  // index
  [0, 5], [5, 6], [6, 7], [7, 8],
  // middle
  [5, 9], [9, 10], [10, 11], [11, 12],
  // ring
  [9, 13], [13, 14], [14, 15], [15, 16],
  // pinky
  [13, 17], [17, 18], [18, 19], [19, 20],
  // palm closure
  [0, 17],
];

const FACE_OVAL: readonly (readonly [number, number])[] = [
  [10, 338], [338, 297], [297, 332], [332, 284], [284, 251], [251, 389],
  [389, 356], [356, 454], [454, 323], [323, 361], [361, 288], [288, 397],
  [397, 365], [365, 379], [379, 378], [378, 400], [400, 377], [377, 152],
  [152, 148], [148, 176], [176, 149], [149, 150], [150, 136], [136, 172],
  [172, 58], [58, 132], [132, 93], [93, 234], [234, 127], [127, 162],
  [162, 21], [21, 54], [54, 103], [103, 67], [67, 109], [109, 10],
];

const LIPS: readonly (readonly [number, number])[] = [
  // outer
  [61, 146], [146, 91], [91, 181], [181, 84], [84, 17], [17, 314],
  [314, 405], [405, 321], [321, 375], [375, 291], [61, 185], [185, 40],
  [40, 39], [39, 37], [37, 0], [0, 267], [267, 269], [269, 270],
  [270, 409], [409, 291],
  // inner
  [78, 95], [95, 88], [88, 178], [178, 87], [87, 14], [14, 317],
  [317, 402], [402, 318], [318, 324], [324, 308], [78, 191], [191, 80],
  [80, 81], [81, 82], [82, 13], [13, 312], [312, 311], [311, 310],
  [310, 415], [415, 308],
];

const LEFT_EYE: readonly (readonly [number, number])[] = [
  [263, 249], [249, 390], [390, 373], [373, 374], [374, 380], [380, 381],
  [381, 382], [382, 362], [362, 466], [466, 388], [388, 387], [387, 386],
  [386, 385], [385, 384], [384, 398], [398, 362],
];

const RIGHT_EYE: readonly (readonly [number, number])[] = [
  [33, 7], [7, 163], [163, 144], [144, 145], [145, 153], [153, 154],
  [154, 155], [155, 133], [33, 246], [246, 161], [161, 160], [160, 159],
  [159, 158], [158, 157], [157, 173], [173, 133],
];

const LEFT_EYEBROW: readonly (readonly [number, number])[] = [
  [276, 283], [283, 282], [282, 295], [295, 285], [300, 293], [293, 334],
  [334, 296], [296, 336],
];

const RIGHT_EYEBROW: readonly (readonly [number, number])[] = [
  [46, 53], [53, 52], [52, 65], [65, 55], [70, 63], [63, 105],
  [105, 66], [66, 107],
];

/**
 * Curated tessellation subset · ~180 edges drawn from the 480-pair MediaPipe
 * canonical FACE_LANDMARKS_TESSELATION. We cherry-pick the diagonals that
 * read best as a "wireframe mask" without becoming visual noise. This gives
 * the Tron/Iron-Man HUD feel without dropping framerate by drawing 880 edges
 * at 60fps.
 */
const FACE_TESSELATION: readonly (readonly [number, number])[] = [
  // forehead band
  [10, 151], [151, 9], [9, 8], [10, 109], [10, 338], [109, 67], [338, 297],
  [67, 69], [69, 66], [66, 65], [65, 52], [52, 53], [53, 46],
  [297, 299], [299, 296], [296, 334], [334, 282], [282, 295], [295, 285],
  // brow → cheek diagonal
  [55, 65], [285, 295], [70, 63], [300, 293],
  // nose bridge
  [9, 8], [8, 168], [168, 6], [6, 197], [197, 195], [195, 5], [5, 4], [4, 1],
  // nose wings
  [4, 45], [4, 275], [1, 19], [19, 94], [19, 240], [94, 2],
  // cheekbones
  [234, 93], [93, 132], [132, 58], [58, 172],
  [454, 323], [323, 361], [361, 288], [288, 397],
  [50, 36], [36, 100], [100, 47], [47, 121],
  [280, 266], [266, 329], [329, 277], [277, 350],
  // jaw to chin
  [172, 136], [136, 150], [150, 149], [149, 176], [176, 148], [148, 152],
  [397, 365], [365, 379], [379, 378], [378, 400], [400, 377], [377, 152],
  // mouth surround
  [61, 76], [76, 184], [184, 74], [74, 73], [73, 72], [72, 11],
  [291, 306], [306, 408], [408, 304], [304, 303], [303, 302], [302, 11],
  [11, 12], [12, 13], [12, 268], [268, 271], [271, 272], [272, 271],
  // under-eye creases
  [33, 7], [7, 163], [163, 144], [263, 249], [249, 390], [390, 373],
  [33, 130], [130, 25], [25, 110], [110, 24],
  [263, 359], [359, 255], [255, 339], [339, 254],
  // temple connectors
  [127, 162], [162, 21], [21, 54], [356, 389], [389, 251], [251, 284],
];
