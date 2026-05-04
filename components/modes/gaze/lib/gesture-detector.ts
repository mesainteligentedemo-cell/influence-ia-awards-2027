/**
 * Gesture detector · pure functions over a streaming history of head pose +
 * hand landmarks. Designed for ~30fps input · returns one of:
 *
 *   - "down-flick"   user looked down then back · → next module
 *   - "up-flick"     user looked up then back · → previous module
 *   - "look-left"    sustained yaw left · → focus prev CTA
 *   - "look-right"   sustained yaw right · → focus next CTA
 *   - "thumbs-up"    sustained thumbs up · → click focused CTA
 *   - "double-down"  2 down-flicks in 1s · → open mode menu
 *   - "double-up"    2 up-flicks in 1s · → open mode menu
 *
 * All thresholds calibrated per-user (relative to their neutral pose).
 */

export interface CalibrationProfile {
  /** baseline pose when looking at the center, in degrees */
  neutralPitch: number;
  neutralYaw: number;
  neutralRoll: number;
  /** thresholds (degrees from neutral) above which a gesture is considered active */
  pitchDownThreshold: number; // typically neutralPitch + 15
  pitchUpThreshold: number; // typically neutralPitch - 15
  yawLeftThreshold: number; // typically neutralYaw - 18
  yawRightThreshold: number; // typically neutralYaw + 18
  /** flick max duration · ms allowed between threshold cross and return-to-neutral */
  flickMaxMs: number; // 600
  /** sustained look duration · ms required before triggering yaw look */
  yawSustainedMs: number; // 400
  /** thumbs-up sustained duration */
  thumbsSustainedMs: number; // 600
  computedAt: number;
}

export const DEFAULT_PROFILE: CalibrationProfile = {
  neutralPitch: 0,
  neutralYaw: 0,
  neutralRoll: 0,
  // Sensitive defaults · these are the thresholds applied when calibration
  // doesn't measure the user's per-axis range (the simplified eye-in-circles
  // flow only captures neutral pose, not range). Lower numbers = the gesture
  // fires on smaller head movements. EMA smoothing + hysteresis in the
  // detector still prevent jitter-induced false positives.
  pitchDownThreshold: 10,
  pitchUpThreshold: -10,
  yawLeftThreshold: -12,
  yawRightThreshold: 12,
  flickMaxMs: 700,
  yawSustainedMs: 350,
  thumbsSustainedMs: 500,
  computedAt: 0,
};

export type GestureKind =
  | "down-flick"
  | "up-flick"
  | "look-left"
  | "look-right"
  | "thumbs-up"
  | "double-down"
  | "double-up";

interface PoseSample {
  t: number; // timestamp ms
  pitch: number; // degrees from neutral
  yaw: number; // degrees from neutral
}

/**
 * Stateful gesture detector · feed it pose + thumbs-up samples each frame · receive gestures.
 *
 * Construct with a calibration profile, then call `pushPose(t, pitch, yaw)` and
 * `pushThumbsUp(t, isThumbsUp)` each frame. Call `consume()` to drain detected
 * gestures (returns array, possibly empty).
 */
export class GestureDetector {
  private profile: CalibrationProfile;
  private poseHistory: PoseSample[] = [];
  private thumbsHistory: { t: number; up: boolean }[] = [];
  private lastFlickAt = 0; // for cooldown
  private lastYawAt = 0;
  private lastThumbsAt = 0;
  /** Active down-flick session: started at this time, awaiting return-to-neutral */
  private downFlickStartedAt: number | null = null;
  private upFlickStartedAt: number | null = null;
  /** Yaw sustained tracking */
  private yawDirection: "left" | "right" | null = null;
  private yawDirectionStartedAt: number | null = null;
  /** Thumbs up sustained tracking */
  private thumbsHoldStartedAt: number | null = null;
  /** Recent gestures · drained by consume() */
  private gestureQueue: GestureKind[] = [];
  /** Recent flicks for double-flick detection */
  private flickHistory: { t: number; kind: "down" | "up" }[] = [];
  /** Smoothed pose values · EMA-filtered to denoise frame-to-frame jitter */
  private smoothedPitch: number | null = null;
  private smoothedYaw: number | null = null;

  /** EMA smoothing factor · α=0.4 keeps responsiveness while killing 1-frame
   *  spikes from MediaPipe's matrix decomposition. Higher α = more responsive
   *  but noisier; lower α = sluggish. 0.4 is the sweet spot for ~30fps input. */
  private static readonly EMA_ALPHA = 0.4;
  /** Hysteresis · pitch must come BACK within ±this many degrees of neutral
   *  for a flick session to count as completed. Higher = easier to land
   *  (the user doesn't need a perfectly still return). */
  private static readonly RETURN_HYSTERESIS = 7;

  constructor(profile: CalibrationProfile = DEFAULT_PROFILE) {
    this.profile = profile;
  }

  setProfile(p: CalibrationProfile) {
    this.profile = p;
  }

  pushPose(t: number, pitch: number, yaw: number): void {
    // Smooth raw pose with an EMA before computing deltas. Without this,
    // MediaPipe's per-frame transformation matrix can swing 2-3° between
    // adjacent frames even when the user is stationary, which trips the
    // flick threshold and produces false positives.
    const a = GestureDetector.EMA_ALPHA;
    this.smoothedPitch =
      this.smoothedPitch === null ? pitch : this.smoothedPitch * (1 - a) + pitch * a;
    this.smoothedYaw =
      this.smoothedYaw === null ? yaw : this.smoothedYaw * (1 - a) + yaw * a;

    const dPitch = this.smoothedPitch - this.profile.neutralPitch;
    const dYaw = this.smoothedYaw - this.profile.neutralYaw;
    this.poseHistory.push({ t, pitch: dPitch, yaw: dYaw });
    // Keep last 3s
    while (this.poseHistory.length && t - this.poseHistory[0].t > 3000) {
      this.poseHistory.shift();
    }
    this.detectFlicks(t, dPitch);
    this.detectYaw(t, dYaw);
  }

  pushThumbsUp(t: number, up: boolean): void {
    this.thumbsHistory.push({ t, up });
    while (this.thumbsHistory.length && t - this.thumbsHistory[0].t > 1500) {
      this.thumbsHistory.shift();
    }
    this.detectThumbsUp(t, up);
  }

  /** Drain detected gestures since last consume(). Returns possibly empty array. */
  consume(): GestureKind[] {
    const out = this.gestureQueue;
    this.gestureQueue = [];
    return out;
  }

  /* ── private detection logic ─────────────────────────────────────── */

  private detectFlicks(t: number, dPitch: number): void {
    // Short cooldown · just enough to avoid the same flick being credited
    // twice while the user's head settles. Kept short so a deliberate
    // double-flick (mode menu) can still register both edges.
    if (t - this.lastFlickAt < 400) return;

    const H = GestureDetector.RETURN_HYSTERESIS;

    // DOWN FLICK
    if (this.downFlickStartedAt === null && dPitch > this.profile.pitchDownThreshold) {
      this.downFlickStartedAt = t;
    }
    if (this.downFlickStartedAt !== null) {
      if (Math.abs(dPitch) < H) {
        if (t - this.downFlickStartedAt <= this.profile.flickMaxMs) {
          this.gestureQueue.push("down-flick");
          this.recordFlick(t, "down");
          this.lastFlickAt = t;
        }
        this.downFlickStartedAt = null;
      } else if (t - this.downFlickStartedAt > this.profile.flickMaxMs * 1.5) {
        // Took too long · abort this flick session (user might be holding gaze)
        this.downFlickStartedAt = null;
      }
    }

    // UP FLICK · symmetric
    if (this.upFlickStartedAt === null && dPitch < this.profile.pitchUpThreshold) {
      this.upFlickStartedAt = t;
    }
    if (this.upFlickStartedAt !== null) {
      if (Math.abs(dPitch) < H) {
        if (t - this.upFlickStartedAt <= this.profile.flickMaxMs) {
          this.gestureQueue.push("up-flick");
          this.recordFlick(t, "up");
          this.lastFlickAt = t;
        }
        this.upFlickStartedAt = null;
      } else if (t - this.upFlickStartedAt > this.profile.flickMaxMs * 1.5) {
        this.upFlickStartedAt = null;
      }
    }
  }

  private recordFlick(t: number, kind: "down" | "up"): void {
    this.flickHistory.push({ t, kind });
    // Prune older than 1.5s
    while (this.flickHistory.length && t - this.flickHistory[0].t > 1500) {
      this.flickHistory.shift();
    }
    // Detect double-flick
    const recent = this.flickHistory.filter((f) => t - f.t < 1000 && f.kind === kind);
    if (recent.length >= 2) {
      this.gestureQueue.push(kind === "down" ? "double-down" : "double-up");
      this.flickHistory = []; // consume
    }
  }

  private detectYaw(t: number, dYaw: number): void {
    // 500ms cooldown — short enough to feel responsive when scanning across a
    // row of CTAs, long enough that one held tilt doesn't queue 3 in 1s.
    if (t - this.lastYawAt < 500) return;

    let dir: "left" | "right" | null = null;
    if (dYaw < this.profile.yawLeftThreshold) dir = "left";
    else if (dYaw > this.profile.yawRightThreshold) dir = "right";

    if (dir === null) {
      // Returned to neutral · reset
      this.yawDirection = null;
      this.yawDirectionStartedAt = null;
      return;
    }

    if (this.yawDirection !== dir) {
      // Direction changed or just started
      this.yawDirection = dir;
      this.yawDirectionStartedAt = t;
      return;
    }

    // Same direction sustained · check duration
    if (
      this.yawDirectionStartedAt !== null &&
      t - this.yawDirectionStartedAt >= this.profile.yawSustainedMs
    ) {
      this.gestureQueue.push(dir === "left" ? "look-left" : "look-right");
      this.lastYawAt = t;
      // Reset to require user to return to neutral before re-trigger
      this.yawDirection = null;
      this.yawDirectionStartedAt = null;
    }
  }

  private detectThumbsUp(t: number, up: boolean): void {
    if (t - this.lastThumbsAt < 1500) return; // cooldown

    if (!up) {
      this.thumbsHoldStartedAt = null;
      return;
    }
    if (this.thumbsHoldStartedAt === null) {
      this.thumbsHoldStartedAt = t;
      return;
    }
    if (t - this.thumbsHoldStartedAt >= this.profile.thumbsSustainedMs) {
      this.gestureQueue.push("thumbs-up");
      this.lastThumbsAt = t;
      this.thumbsHoldStartedAt = null;
    }
  }
}
