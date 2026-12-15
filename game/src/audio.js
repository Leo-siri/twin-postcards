// Twin Postcards — tiny WebAudio synth. No audio files, no network.
let ctx = null;
let muted = false;

export const isMuted = () => muted;
export function toggleMute() { muted = !muted; return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = "sine", gain = 0.12) {
  const ac = ensure();
  if (!ac || muted) return;
  const t = ac.currentTime + start;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sfx = {
  click() { tone(660, 0, 0.07, "triangle", 0.06); },
  found(combo = 1) {
    const base = 523 * Math.pow(1.059, Math.min(combo - 1, 7));
    tone(base, 0, 0.16, "sine", 0.14);
    tone(base * 1.5, 0.07, 0.22, "sine", 0.12);
  },
  miss() { tone(160, 0, 0.18, "square", 0.05); tone(120, 0.05, 0.2, "square", 0.04); },
  hint() { [880, 1174, 1568].forEach((f, i) => tone(f, i * 0.08, 0.18, "triangle", 0.08)); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.34, "triangle", 0.13)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.3, "triangle", 0.1)); },
};
