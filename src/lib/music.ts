/**
 * Singleton chiptune engine — a looping pixel melody via Web Audio API.
 * Shares the same oscillator approach as feedback.ts (square waves).
 * Must NOT be started before a user gesture (browser autoplay policy).
 */

// C major pentatonic: C4 D4 E4 G4 A4 C5 D5
const SEQUENCE: number[] = [
  // A — arpeggio up + stepwise resolution (home base)
  261.63, 329.63, 392.00, 523.25,
  440.00, 392.00, 329.63, 261.63,
  261.63, 293.66, 329.63, 392.00,
  440.00, 392.00, 261.63, 0,
  // B — higher register with D5, different contour
  392.00, 440.00, 523.25, 587.33,
  587.33, 523.25, 440.00, 392.00,
  329.63, 392.00, 440.00, 392.00,
  329.63, 261.63, 0,      0,
  // A — repeat, feels like return not repetition
  261.63, 329.63, 392.00, 523.25,
  440.00, 392.00, 329.63, 261.63,
  261.63, 293.66, 329.63, 392.00,
  440.00, 392.00, 261.63, 0,
  // C — syncopated rests, builds then lands
  261.63, 0,      329.63, 0,
  392.00, 0,      440.00, 523.25,
  523.25, 440.00, 392.00, 329.63,
  261.63, 261.63, 261.63, 0,
];

const STEP_MS = 250;
const NOTE_LEN = 0.19; // seconds — slightly shorter than step for a gap

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let step = 0;
let running = false;

function getCtx() {
  if (!ctx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    ctx = new Ctor();
    masterGain = ctx.createGain();
    masterGain.connect(ctx.destination);
  }
  return ctx;
}

function playNote(freq: number) {
  if (!ctx || !masterGain || freq === 0) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = "square";
  osc.frequency.setValueAtTime(freq, t);
  // Soft attack + release envelope to avoid clicks
  env.gain.setValueAtTime(0.001, t);
  env.gain.exponentialRampToValueAtTime(1.0, t + 0.012);
  env.gain.setValueAtTime(1.0, t + NOTE_LEN - 0.04);
  env.gain.exponentialRampToValueAtTime(0.001, t + NOTE_LEN);
  osc.connect(env).connect(masterGain);
  osc.start(t);
  osc.stop(t + NOTE_LEN + 0.01);
}

function tick() {
  if (!running) return;
  playNote(SEQUENCE[step]);
  step = (step + 1) % SEQUENCE.length;
  timer = setTimeout(tick, STEP_MS);
}

async function start(vol: number) {
  if (typeof window === "undefined") return;
  try {
    const audioCtx = getCtx();
    if (masterGain) masterGain.gain.value = Math.max(0.001, vol);
    if (audioCtx.state === "suspended") await audioCtx.resume();
    if (running) return; // already playing — volume was the only change needed
    running = true;
    tick();
  } catch {
    /* ignore */
  }
}

function stop() {
  running = false;
  if (timer !== null) {
    clearTimeout(timer);
    timer = null;
  }
  ctx?.suspend().catch(() => {});
}

function setVolume(vol: number) {
  if (!masterGain || !ctx) return;
  masterGain.gain.setTargetAtTime(Math.max(0.001, vol), ctx.currentTime, 0.05);
}

export const music = { start, stop, setVolume };
