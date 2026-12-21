// Synthesized sound: clicks with weight, a lock clunk, the long groan of
// the room falling, and the landlord's bell — one clear toll you learn to
// dread. No audio files, nothing loaded over the network.
let ctx = null;
function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null) {
  const a = ensure(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
}
export const sfx = {
  click: () => tone(660, 0.07, "triangle", 0.08),
  pickup: () => { tone(880, 0.1, "triangle", 0.1); setTimeout(() => tone(1320, 0.12, "triangle", 0.1), 70); },
  keypad: () => tone(1046, 0.08, "square", 0.05),
  buzz: () => tone(160, 0.25, "sawtooth", 0.08),
  clunk: () => tone(90, 0.35, "sine", 0.22, 45),
  roll: () => { tone(70, 1.1, "sawtooth", 0.07, 38); tone(140, 0.9, "triangle", 0.06, 60); },
  bell: () => { tone(1568, 1.4, "sine", 0.16); tone(2093, 0.9, "sine", 0.07); tone(784, 1.8, "triangle", 0.1); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, "triangle", 0.12), i * 130)),
};
