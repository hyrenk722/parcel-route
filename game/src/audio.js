// Tiny synthesized sound effects: no audio files, just WebAudio blips
// shaped like stamps, thumps and coins.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  play() { tone(520, 0.09, 'triangle', 0.1, 0, 760); },
  hit() { tone(180, 0.14, 'square', 0.1, 0, 70); },
  block() { tone(320, 0.1, 'sine', 0.1, 0, 240); },
  coin() { tone(880, 0.08, 'sine', 0.1); tone(1320, 0.12, 'sine', 0.09, 0.07); },
  hurt() { tone(240, 0.18, 'sawtooth', 0.08, 0, 110); },
  stamp() { tone(140, 0.1, 'square', 0.14, 0, 60); tone(700, 0.06, 'triangle', 0.06, 0.03); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, 'triangle', 0.11, i * 0.1)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.2, 'triangle', 0.1, i * 0.12)); },
  turn() { tone(440, 0.07, 'sine', 0.07); },
};
