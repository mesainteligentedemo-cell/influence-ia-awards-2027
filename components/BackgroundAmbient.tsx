"use client";

import { useEffect, useRef, useState } from "react";
import * as Tone from "tone";

/**
 * Spatial cinematic soundscape · 3 distinct recognizable sound categories
 * with their own signature character, layered for an immersive scene.
 *
 *   1. UNDERWATER (bubbles) — pitch-swept sine 180→700Hz, classic "blup" sound
 *      Random pan per event. Sometimes cluster of 2-3 in quick succession.
 *      Trigger every 4-9 seconds.
 *
 *   2. SPACE — two species:
 *        a) Cosmic whoosh (continuous brown-noise w/ slow filter LFO + pan LFO)
 *        b) Distant star pings (soft high sine, massive reverb, random pan)
 *           Trigger every 25-50 seconds.
 *
 *   3. TECH — sci-fi FM blips on futuristic note intervals (C6/D#6/F6/G#6)
 *      Quick attack / short decay. Random pan. Every 10-18 seconds.
 *
 *   FOUNDATION — soft A2 drone + Cmaj9 pad cycling every 30s (always-on, centered)
 *
 * Mix architecture (LOUD without distortion):
 *   layer outputs → reverb → bus-compressor (4:1 @ -18dB) → limiter (-1dB) → masterGain → destination
 *   Limiter ensures NO signal ever exceeds -1dBFS even when events overlap.
 *   Compressor smooths peaks. Master gain 0.78 (perceivable as "full volume").
 *
 * Browser autoplay: starts on first user gesture.
 * Loop: infinite via recursive setTimeout schedulers.
 */
interface BackgroundAmbientProps {
  enabled?: boolean;
}

export default function BackgroundAmbient({
  enabled,
}: BackgroundAmbientProps = {}) {
  const [muted, setMuted] = useState(false);
  const [started, setStarted] = useState(false);
  const audioRef = useRef<{
    drone: Tone.Oscillator;
    pad: Tone.PolySynth;
    bubble: Tone.Synth;
    bubblePanner: Tone.Panner;
    bubbleFilter: Tone.Filter;
    star: Tone.Synth;
    starPanner: Tone.Panner;
    cosmicNoise: Tone.Noise;
    cosmicFilter: Tone.Filter;
    cosmicFilterLFO: Tone.LFO;
    cosmicPanner: Tone.Panner;
    cosmicPanLFO: Tone.LFO;
    tech: Tone.FMSynth;
    techPanner: Tone.Panner;
    masterGain: Tone.Gain;
    intervals: number[];
  } | null>(null);

  // Build audio graph
  useEffect(() => {
    if (typeof window === "undefined") return;

    const masterGain = new Tone.Gain(0).toDestination();

    // ─── BUS PROCESSING · prevents distortion at max volume ──────────
    // Limiter at -1dB · final safety, NEVER lets output exceed -1dBFS
    const limiter = new Tone.Limiter(-1);
    limiter.connect(masterGain);

    // Bus compressor · 4:1 ratio, -18dB threshold · smooths peaks
    const compressor = new Tone.Compressor({
      threshold: -18,
      ratio: 4,
      attack: 0.005,
      release: 0.08,
      knee: 6,
    });
    compressor.connect(limiter);

    // Warm reverb · 11s decay, 0.45 wet · doesn't drown the events
    const reverb = new Tone.Reverb({ decay: 11, wet: 0.45, preDelay: 0.04 });
    reverb.connect(compressor);

    // Soft warm low-pass · removes harshness, fits any speaker
    const warmFilter = new Tone.Filter({
      frequency: 2600,
      type: "lowpass",
      rolloff: -24,
    });
    warmFilter.connect(reverb);

    // ─── FOUNDATION · soft drone + warm pad ──────────────────────────
    const drone = new Tone.Oscillator({
      frequency: 110, // A2
      type: "sine",
      volume: -22,
    });
    drone.connect(warmFilter);

    const pad = new Tone.PolySynth(Tone.FMSynth, {
      harmonicity: 1.5,
      modulationIndex: 1.2,
      oscillator: { type: "sine" },
      envelope: { attack: 6, decay: 1, sustain: 0.85, release: 10 },
      modulation: { type: "sine" },
      modulationEnvelope: { attack: 7, decay: 0, sustain: 1, release: 10 },
      volume: -20,
    });
    pad.connect(warmFilter);

    // ─── UNDERWATER · pitch-swept sine = classic "blup" character ────
    const bubblePanner = new Tone.Panner(0);
    bubblePanner.connect(reverb);

    // Subtle low-pass on the bubble path · adds the "watery" quality
    const bubbleFilter = new Tone.Filter({
      frequency: 1200,
      type: "lowpass",
      Q: 2,
      rolloff: -12,
    });
    bubbleFilter.connect(bubblePanner);

    const bubble = new Tone.Synth({
      oscillator: { type: "sine" },
      envelope: {
        attack: 0.003,
        decay: 0.18,
        sustain: 0,
        release: 0.18,
      },
      volume: -18,
    });
    bubble.connect(bubbleFilter);

    // ─── SPACE: distant star pings (soft sine with long tail) ────────
    const starPanner = new Tone.Panner(0);
    starPanner.connect(reverb);

    const star = new Tone.Synth({
      oscillator: { type: "sine" },
      envelope: {
        attack: 0.5,
        decay: 2.5,
        sustain: 0,
        release: 5,
      },
      volume: -26,
    });
    star.connect(starPanner);

    // ─── SPACE: cosmic whoosh (continuous brown noise w/ filter LFO) ─
    const cosmicPanner = new Tone.Panner(0);
    cosmicPanner.connect(reverb);

    const cosmicFilter = new Tone.Filter({
      frequency: 200,
      type: "lowpass",
      Q: 2,
      rolloff: -24,
    });
    cosmicFilter.connect(cosmicPanner);

    const cosmicNoise = new Tone.Noise({
      type: "brown",
      volume: -28,
    });
    cosmicNoise.connect(cosmicFilter);

    const cosmicFilterLFO = new Tone.LFO({
      frequency: 0.025, // 40-second cycle
      min: 100,
      max: 1400,
      type: "sine",
    });
    cosmicFilterLFO.connect(cosmicFilter.frequency);

    const cosmicPanLFO = new Tone.LFO({
      frequency: 0.018, // 55-second pan cycle (out of phase with filter)
      min: -0.7,
      max: 0.7,
      type: "sine",
    });
    cosmicPanLFO.connect(cosmicPanner.pan);

    // ─── TECH · sci-fi FM blip on futuristic intervals ───────────────
    const techPanner = new Tone.Panner(0);
    techPanner.connect(reverb);

    const tech = new Tone.FMSynth({
      harmonicity: 4,
      modulationIndex: 6,
      oscillator: { type: "sine" },
      envelope: {
        attack: 0.004,
        decay: 0.12,
        sustain: 0,
        release: 0.4,
      },
      modulation: { type: "sine" },
      modulationEnvelope: {
        attack: 0.004,
        decay: 0.18,
        sustain: 0,
        release: 0.3,
      },
      volume: -22,
    });
    tech.connect(techPanner);

    audioRef.current = {
      drone,
      pad,
      bubble,
      bubblePanner,
      bubbleFilter,
      star,
      starPanner,
      cosmicNoise,
      cosmicFilter,
      cosmicFilterLFO,
      cosmicPanner,
      cosmicPanLFO,
      tech,
      techPanner,
      masterGain,
      intervals: [],
    };

    return () => {
      try {
        if (audioRef.current) {
          audioRef.current.intervals.forEach((id) => clearInterval(id));
        }
        drone.dispose();
        pad.dispose();
        bubble.dispose();
        bubblePanner.dispose();
        bubbleFilter.dispose();
        star.dispose();
        starPanner.dispose();
        cosmicNoise.dispose();
        cosmicFilter.dispose();
        cosmicFilterLFO.dispose();
        cosmicPanner.dispose();
        cosmicPanLFO.dispose();
        tech.dispose();
        techPanner.dispose();
        warmFilter.dispose();
        reverb.dispose();
        compressor.dispose();
        limiter.dispose();
        masterGain.dispose();
      } catch {
        /* ignore */
      }
    };
  }, []);

  // Start audio
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (started) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;

    const handleFirst = async () => {
      if (cancelled) return;
      const audio = audioRef.current;
      if (!audio) return;

      try {
        await Tone.start();
      } catch {
        return;
      }
      if (cancelled) return;

      // Always-on layers
      audio.drone.start();
      audio.cosmicNoise.start();
      audio.cosmicFilterLFO.start();
      audio.cosmicPanLFO.start();

      // Hook · open with warm Cmaj9 chord
      try {
        audio.pad.triggerAttackRelease(["C3", "E3", "G3", "B3", "D4"], 22);
      } catch {
        /* ignore */
      }

      // Master fade-in · 5 seconds, target 0.78 (loud, headroom protected by limiter)
      audio.masterGain.gain.rampTo(0.78, 5);

      // ─── Pad chord cycle ────────────────────────────────────────────
      const chords: string[][] = [
        ["C3", "E3", "G3", "B3", "D4"], // Cmaj9
        ["A2", "C3", "E3", "G3", "B3"], // Am11
        ["F2", "A2", "C3", "E3", "G3"], // Fmaj9
        ["D3", "F3", "A3", "C4", "E4"], // Dm9
      ];
      let chordIdx = 1;
      const playChord = () => {
        const chord = chords[chordIdx % chords.length];
        try {
          audio.pad.triggerAttackRelease(chord, 22);
        } catch {
          /* ignore */
        }
        chordIdx++;
      };
      audio.intervals.push(window.setInterval(playChord, 28000));

      // ─── UNDERWATER bubbles · pitch-swept "blup" ───────────────────
      // Real bubble character: sine with rapid pitch sweep up
      const triggerBubble = () => {
        try {
          // Random pan
          const pan = (Math.random() - 0.5) * 1.6;
          audio.bubblePanner.pan.value = pan;

          // Bubble pitch · randomize start/end for variety
          const startFreq = 160 + Math.random() * 80; // 160-240 Hz
          const endFreq = 600 + Math.random() * 250; // 600-850 Hz
          const sweepTime = 0.07 + Math.random() * 0.05; // 70-120ms

          audio.bubble.frequency.value = startFreq;
          audio.bubble.frequency.rampTo(endFreq, sweepTime);
          audio.bubble.triggerAttackRelease(startFreq, "16n", Tone.now(), 0.7);
        } catch {
          /* ignore */
        }
      };

      // Sometimes a single bubble · sometimes cluster of 2-3 in 150-300ms window
      const triggerBubbleCluster = () => {
        const count =
          Math.random() < 0.3 ? 1 + Math.floor(Math.random() * 2) + 1 : 1;
        for (let i = 0; i < count; i++) {
          const offset = i * (120 + Math.random() * 180);
          window.setTimeout(triggerBubble, offset);
        }
      };

      const scheduleBubble = () => {
        const delay = 4000 + Math.random() * 5000; // 4-9s
        const id = window.setTimeout(() => {
          if (cancelled) return;
          triggerBubbleCluster();
          scheduleBubble();
        }, delay);
        audio.intervals.push(id);
      };
      audio.intervals.push(window.setTimeout(triggerBubbleCluster, 3500));
      scheduleBubble();

      // ─── SPACE star ping · soft high sine with massive reverb tail ──
      const starNotes = ["C7", "E7", "G7", "A7", "B7"];
      const triggerStar = () => {
        try {
          const pan = (Math.random() - 0.5) * 1.6;
          audio.starPanner.pan.value = pan;
          const note =
            starNotes[Math.floor(Math.random() * starNotes.length)];
          audio.star.triggerAttackRelease(note, "8n", Tone.now(), 0.32);
        } catch {
          /* ignore */
        }
      };
      const scheduleStar = () => {
        const delay = 25000 + Math.random() * 25000; // 25-50s
        const id = window.setTimeout(() => {
          if (cancelled) return;
          triggerStar();
          scheduleStar();
        }, delay);
        audio.intervals.push(id);
      };
      audio.intervals.push(window.setTimeout(triggerStar, 22000));
      scheduleStar();

      // ─── TECH blip · sci-fi FM on futuristic intervals ──────────────
      // C minor cluster + tritone for that "alien tech" feel
      const techNotes = ["C6", "Eb6", "F6", "Ab6", "Bb6"];
      const triggerTech = () => {
        try {
          const pan = (Math.random() - 0.5) * 1.7;
          audio.techPanner.pan.value = pan;
          const note =
            techNotes[Math.floor(Math.random() * techNotes.length)];
          audio.tech.triggerAttackRelease(note, "32n", Tone.now(), 0.55);
        } catch {
          /* ignore */
        }
      };
      const scheduleTech = () => {
        const delay = 10000 + Math.random() * 8000; // 10-18s
        const id = window.setTimeout(() => {
          if (cancelled) return;
          triggerTech();
          scheduleTech();
        }, delay);
        audio.intervals.push(id);
      };
      audio.intervals.push(window.setTimeout(triggerTech, 8000));
      scheduleTech();

      setStarted(true);
    };

    if (enabled === true) {
      handleFirst();
      return () => {
        cancelled = true;
      };
    }

    if (enabled === false) {
      return () => {
        cancelled = true;
      };
    }

    const events: Array<keyof WindowEventMap> = [
      "scroll",
      "touchstart",
      "click",
      "keydown",
    ];
    events.forEach((ev) =>
      window.addEventListener(ev, handleFirst, { once: true, passive: true }),
    );

    return () => {
      cancelled = true;
      events.forEach((ev) => window.removeEventListener(ev, handleFirst));
    };
  }, [started, enabled]);

  // Mute toggle
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !started) return;
    audio.masterGain.gain.rampTo(muted ? 0 : 0.78, 0.8);
  }, [muted, started]);

  return (
    <button
      type="button"
      onClick={() => setMuted((m) => !m)}
      className="fixed z-[60] flex items-center justify-center rounded-full transition-all duration-300 ease-out hover:scale-105 active:scale-95 group"
      style={{
        top: "calc(env(safe-area-inset-top, 0px) + 1.25rem)",
        right: "calc(env(safe-area-inset-right, 0px) + 1.25rem)",
        width: "clamp(34px, 4vw, 42px)",
        height: "clamp(34px, 4vw, 42px)",
        background: "rgba(8, 8, 12, 0.55)",
        backdropFilter: "blur(10px) saturate(1.2)",
        WebkitBackdropFilter: "blur(10px) saturate(1.2)",
        border: "0.5px solid rgba(0, 240, 255, 0.25)",
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,0.06), 0 4px 16px rgba(0,0,0,0.4), 0 0 24px rgba(0,240,255,0.12)",
      }}
      aria-label={muted ? "Activar sonido" : "Silenciar sonido"}
      title={muted ? "Activar sonido" : "Silenciar sonido"}
    >
      {!muted && started && (
        <span
          aria-hidden
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            border: "1px solid rgba(0,240,255,0.4)",
            animation: "audio-pulse 2.4s ease-in-out infinite",
          }}
        />
      )}

      {muted ? (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-bone-dim group-hover:text-cyan transition-colors duration-300"
          style={{ width: "55%", height: "55%" }}
          aria-hidden
        >
          <path d="M11 5L6 9H2v6h4l5 4V5z" />
          <line x1="22" y1="9" x2="16" y2="15" />
          <line x1="16" y1="9" x2="22" y2="15" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-cyan group-hover:text-bone transition-colors duration-300"
          style={{ width: "55%", height: "55%" }}
          aria-hidden
        >
          <path d="M11 5L6 9H2v6h4l5 4V5z" />
          <path d="M15.54 8.46a5 5 0 010 7.07" />
          <path d="M19.07 4.93a10 10 0 010 14.14" />
        </svg>
      )}

      <style jsx global>{`
        @keyframes audio-pulse {
          0%,
          100% {
            opacity: 0;
            transform: scale(1);
          }
          50% {
            opacity: 0.6;
            transform: scale(1.18);
          }
        }
      `}</style>
    </button>
  );
}
