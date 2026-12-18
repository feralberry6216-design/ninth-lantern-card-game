// Tiny WebAudio synth: card snaps, suit chimes, hits and the win flourish.
// No audio files, nothing loaded; starts on the first user gesture.
let ctx = null, muted = false;
const SUIT_NOTE = { ember: 392, tide: 523, thorn: 440, star: 659 };
function ensure() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, when = 0) {
  if (muted) return;
  const ac = ensure(), t = ac.currentTime + when;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
export const toggleMute = () => { muted = !muted; return muted; };
export function playSound(card) {
  tone(SUIT_NOTE[card.suit] || 440, 0.18, 'triangle', 0.14);
  if (card.kind === 'strike') tone(140, 0.22, 'sawtooth', 0.1, 0.05);
  if (card.kind === 'guard') tone(880, 0.25, 'sine', 0.08, 0.05);
  if (card.kind === 'ally') tone(SUIT_NOTE[card.suit] * 1.5, 0.3, 'triangle', 0.1, 0.08);
}
export function endSound(won) {
  const notes = won ? [523, 659, 784, 1047] : [392, 330, 262, 196];
  notes.forEach((n, i) => tone(n, 0.45, 'triangle', 0.14, i * 0.16));
}
