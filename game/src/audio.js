// Tiny WebAudio synth: every sound is a few oscillators, no audio files.
// The context is created on the first user gesture, as browsers require.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = "sine", gain = 0.12, slideTo = null) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(start, dur, gain = 0.08, freq = 900) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + start;
  const buffer = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0, 0.07, "triangle", 0.06); },
  cardPick() { tone(520, 0, 0.08, "triangle", 0.07, 780); noiseBurst(0, 0.06, 0.03, 2400); },
  attack() { noiseBurst(0, 0.16, 0.12, 1400); tone(220, 0, 0.18, "sawtooth", 0.07, 90); },
  block() { tone(340, 0, 0.16, "triangle", 0.1, 300); tone(510, 0.02, 0.12, "sine", 0.06); },
  power() { tone(392, 0, 0.22, "sine", 0.09); tone(587, 0.09, 0.26, "sine", 0.09); tone(784, 0.18, 0.3, "sine", 0.07); },
  hurt() { tone(180, 0, 0.22, "square", 0.07, 110); },
  heal() { tone(523, 0, 0.2, "sine", 0.08); tone(659, 0.1, 0.24, "sine", 0.08); },
  coin() { tone(988, 0, 0.09, "square", 0.045); tone(1319, 0.07, 0.16, "square", 0.045); },
  death() { tone(320, 0, 0.4, "sawtooth", 0.08, 60); noiseBurst(0.05, 0.3, 0.08, 500); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.34, "triangle", 0.1)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.18, 0.4, "triangle", 0.1)); },
  turn() { tone(440, 0, 0.1, "triangle", 0.06, 554); },
  sail() { noiseBurst(0, 0.5, 0.05, 600); tone(262, 0, 0.4, "sine", 0.05, 330); },
};
