// All sound is synthesized with WebAudio — no audio files, nothing to download.
// The context only starts after the player's first click or keypress, so the
// page never makes noise on its own. M toggles mute; the choice is remembered
// for the session only (the game writes nothing to storage).

let context = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function ensureContext() {
  if (context) {
    if (context.state === 'suspended') context.resume();
    return context;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  context = new AudioCtor();
  return context;
}

function tone({ freq = 440, end = null, type = 'sine', gain = 0.12, dur = 0.18, delay = 0 }) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (end) osc.frequency.exponentialRampToValueAtTime(Math.max(30, end), start + dur);
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

function noiseBurst({ gain = 0.1, dur = 0.16, delay = 0, lowpass = 900 }) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const amp = ctx.createGain();
  amp.gain.value = gain;
  source.connect(filter).connect(amp).connect(ctx.destination);
  source.start(start);
}

export const sfx = {
  unlock() { ensureContext(); },
  cardPlay() { tone({ freq: 620, end: 940, type: 'triangle', gain: 0.07, dur: 0.12 }); },
  draw() { noiseBurst({ gain: 0.035, dur: 0.09, lowpass: 2400 }); },
  hit() { noiseBurst({ gain: 0.16, dur: 0.18, lowpass: 700 }); tone({ freq: 150, end: 60, type: 'square', gain: 0.06, dur: 0.16 }); },
  bigHit() { noiseBurst({ gain: 0.22, dur: 0.3, lowpass: 500 }); tone({ freq: 110, end: 42, type: 'square', gain: 0.1, dur: 0.3 }); },
  block() { tone({ freq: 320, end: 210, type: 'triangle', gain: 0.1, dur: 0.14 }); },
  venom() { tone({ freq: 880, end: 520, type: 'sine', gain: 0.06, dur: 0.22 }); },
  heal() { tone({ freq: 523, type: 'sine', gain: 0.08, dur: 0.25 }); tone({ freq: 784, type: 'sine', gain: 0.08, dur: 0.3, delay: 0.1 }); },
  gold() { tone({ freq: 1318, type: 'triangle', gain: 0.07, dur: 0.12 }); tone({ freq: 1760, type: 'triangle', gain: 0.06, dur: 0.18, delay: 0.07 }); },
  relic() { [659, 880, 1108].forEach((f, i) => tone({ freq: f, type: 'triangle', gain: 0.09, dur: 0.3, delay: i * 0.1 })); },
  death() { tone({ freq: 392, end: 98, type: 'sawtooth', gain: 0.07, dur: 0.55 }); },
  victory() { [523, 659, 784, 1046].forEach((f, i) => tone({ freq: f, type: 'triangle', gain: 0.1, dur: 0.42, delay: i * 0.14 })); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone({ freq: f, type: 'triangle', gain: 0.09, dur: 0.45, delay: i * 0.18 })); },
  bubble() { tone({ freq: 300 + Math.random() * 500, end: 900, type: 'sine', gain: 0.025, dur: 0.1 }); },
  click() { tone({ freq: 740, type: 'triangle', gain: 0.045, dur: 0.07 }); },
};
