"use client";

import * as Tone from "tone";

let initialized = false;
let drone: Tone.Oscillator | null = null;
let droneGain: Tone.Gain | null = null;
let lfo: Tone.LFO | null = null;
let isOn = false;

export async function initAudio() {
  if (initialized) return;
  await Tone.start();

  drone = new Tone.Oscillator(55, "sine");
  droneGain = new Tone.Gain(0).toDestination();
  lfo = new Tone.LFO(0.18, -8, 8).start();

  drone.frequency.value = 55;
  lfo.connect(drone.frequency);
  drone.connect(droneGain);
  drone.start();

  initialized = true;
}

export async function toggleSound(): Promise<boolean> {
  if (!initialized) await initAudio();
  if (!droneGain) return false;

  isOn = !isOn;
  droneGain.gain.rampTo(isOn ? 0.025 : 0, isOn ? 1.4 : 0.6);
  return isOn;
}

export function playTap(freq = 220) {
  if (!isOn || !initialized) return;
  const osc = new Tone.Oscillator(freq, "sine");
  const env = new Tone.AmplitudeEnvelope({
    attack: 0.01,
    decay: 0.18,
    sustain: 0,
    release: 0.05,
  }).toDestination();
  osc.connect(env);
  osc.start();
  env.triggerAttackRelease(0.18);
  setTimeout(() => {
    osc.stop();
    osc.dispose();
    env.dispose();
  }, 300);
}

export function isSoundOn() {
  return isOn;
}
