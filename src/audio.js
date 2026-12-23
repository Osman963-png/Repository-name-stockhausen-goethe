import * as Tone from "tone";

// Serialism & Acousmatic Sound Engine with Tone.js

// 1. 12-Tone Pitch Series (frequencies in Hz, chromatic roots transposed)
const pitchSeries = [
  220.00, 233.08, 246.94, 261.63, 277.18, 293.66,
  311.13, 329.63, 349.23, 369.99, 392.00, 415.30
];

// 2. Duration Series (in subdivision steps or seconds)
const durationSeries = ["8n", "4n", "2n", "16n", "8n.", "4n.", "2n.", "16n."];

// 3. Intensity Series (Velocity / Gain level 0.1 to 0.9)
const intensitySeries = [0.2, 0.5, 0.8, 0.3, 0.6, 0.9, 0.4, 0.7];

// 4. Register Series (Octave multipliers: 0.5x, 1x, 2x, 4x)
const registerSeries = [0.5, 1, 2, 4, 0.25, 1.5, 3];

// 5. Timbre Series (0: FM Synth, 1: PolySynth / Additive-like, 2: Filtered Noise)
const timbreSeries = [0, 1, 2, 0, 1, 2, 1, 0];

// 6. Spatialization Series (Pan values from -1.0 to 1.0)
const spatialSeries = [-0.8, -0.4, 0.0, 0.4, 0.8, -0.6, 0.6, -0.2, 0.2];

let pIndex = 0;
let dIndex = 0;
let iIndex = 0;
let rIndex = 0;
let tIndex = 0;
let sIndex = 0;

let synth, polySynth, noiseSynth, limiter, masterVolume, panner;
let loop = null;
let isPlaying = false;
let eventCallback = null;

export function initAudioSystem(onEvent) {
  eventCallback = onEvent;

  // Master Limiter to control peaks
  limiter = new Tone.Limiter(-1).toDestination();

  // Master Volume set low initially (-15dB) to avoid excessive loudness
  masterVolume = new Tone.Volume(-15).connect(limiter);

  // Panner for spatialization
  panner = new Tone.Panner(0).connect(masterVolume);

  // 1. FM Synth (metallic, complex spectra)
  synth = new Tone.FMSynth({
    harmonicity: 3.5,
    modulationIndex: 10,
    oscillator: { type: "sine" },
    envelope: { attack: 0.05, decay: 0.3, sustain: 0.1, release: 1.2 },
    modulation: { type: "square" },
    modulationEnvelope: { attack: 0.1, decay: 0.2, sustain: 0.2, release: 0.5 }
  }).connect(panner);

  // 2. PolySynth / Additive-like cluster
  polySynth = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "triangle8" },
    envelope: { attack: 0.1, decay: 0.4, sustain: 0.2, release: 1.5 }
  }).connect(panner);

  // 3. Filtered Noise Generator for acousmatic textures
  noiseSynth = new Tone.NoiseSynth({
    noise: { type: "pink" },
    envelope: { attack: 0.2, decay: 0.8, sustain: 0, release: 0.8 }
  });

  const filter = new Tone.Filter({
    frequency: 1200,
    type: "bandpass",
    Q: 5
  }).connect(panner);

  noiseSynth.connect(filter);
}

function getNextSerialValues() {
  const pitch = pitchSeries[pIndex];
  const duration = durationSeries[dIndex];
  const intensity = intensitySeries[iIndex];
  const register = registerSeries[rIndex];
  const timbre = timbreSeries[tIndex];
  const pan = spatialSeries[sIndex];

  // Advance series pointers independently (serial permutation)
  pIndex = (pIndex + 1) % pitchSeries.length;
  dIndex = (dIndex + 1) % durationSeries.length;
  iIndex = (iIndex + 1) % intensitySeries.length;
  rIndex = (rIndex + 1) % registerSeries.length;
  tIndex = (tIndex + 1) % timbreSeries.length;
  sIndex = (sIndex + 1) % spatialSeries.length;

  return { pitch, duration, intensity, register, timbre, pan };
}

export async function startAudio(onEvent) {
  if (isPlaying) return;
  await Tone.start();
  Tone.Transport.bpm.value = 72;

  if (!synth) {
    initAudioSystem(onEvent);
  }

  // Create serial compositional loop
  loop = new Tone.Loop((time) => {
    const { pitch, duration, intensity, register, timbre, pan } = getNextSerialValues();

    // Apply spatialization pan
    panner.pan.rampTo(pan, 0.05);

    const freq = pitch * register;

    // Trigger sound based on serial timbre choice
    if (timbre === 0) {
      synth.triggerAttackRelease(freq, duration, time, intensity);
    } else if (timbre === 1) {
      polySynth.triggerAttackRelease([freq, freq * 1.5], duration, time, intensity);
    } else {
      noiseSynth.triggerAttackRelease(duration, time, intensity);
    }

    // Notify 3D scene of abstract musical event parameters
    if (eventCallback) {
      eventCallback({ freq, intensity, timbre, pan, duration });
    }
  }, "4n").start(0);

  Tone.Transport.start();
  isPlaying = true;
}

export function stopAudio() {
  if (!isPlaying) return;
  Tone.Transport.stop();
  if (loop) {
    loop.cancel();
    loop.dispose();
    loop = null;
  }
  isPlaying = false;
}

export function setMasterVolume(val) {
  if (masterVolume) {
    masterVolume.volume.rampTo(parseFloat(val), 0.1);
  }
}

export function getIsPlaying() {
  return isPlaying;
}
