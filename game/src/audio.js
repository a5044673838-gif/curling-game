// WebAudio synth: stone rumble, granite click, brush swish, score chime. No assets.
let ctx = null;
let muted = false;
let rumbleNodes = null;
let sweepNodes = null;

export function setMuted(v) { muted = v; if (muted) { stopRumble(); stopSweep(); } }
export function isMuted() { return muted; }
function ensure() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function noiseBuffer(c, seconds = 1) {
  const buf = c.createBuffer(1, c.sampleRate * seconds, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}
export function startRumble() {
  const c = ensure(); if (!c || rumbleNodes) return;
  const src = c.createBufferSource(); src.buffer = noiseBuffer(c, 2); src.loop = true;
  const filter = c.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 240;
  const gain = c.createGain(); gain.gain.value = 0.0;
  src.connect(filter).connect(gain).connect(c.destination); src.start();
  rumbleNodes = { src, gain, filter };
}
export function setRumbleLevel(speed) {
  if (!rumbleNodes || !ctx) return;
  const g = Math.min(0.13, speed / 3400);
  rumbleNodes.gain.gain.setTargetAtTime(g, ctx.currentTime, 0.08);
  rumbleNodes.filter.frequency.setTargetAtTime(160 + speed * 0.7, ctx.currentTime, 0.1);
}
export function stopRumble() {
  if (!rumbleNodes) return;
  try { rumbleNodes.src.stop(); } catch (e) { /* already stopped */ }
  rumbleNodes = null;
}
export function click(intensity = 0.5) {
  const c = ensure(); if (!c) return;
  const t = c.currentTime;
  const osc = c.createOscillator(); osc.type = 'triangle';
  osc.frequency.setValueAtTime(1900 + intensity * 900, t);
  osc.frequency.exponentialRampToValueAtTime(620, t + 0.07);
  const gain = c.createGain();
  gain.gain.setValueAtTime(Math.min(0.35, 0.06 + intensity * 0.3), t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
  osc.connect(gain).connect(c.destination); osc.start(t); osc.stop(t + 0.12);
}
export function startSweep() {
  const c = ensure(); if (!c || sweepNodes) return;
  const src = c.createBufferSource(); src.buffer = noiseBuffer(c, 1.5); src.loop = true;
  const filter = c.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = 2600; filter.Q.value = 0.8;
  const gain = c.createGain(); gain.gain.value = 0.045;
  const lfo = c.createOscillator(); lfo.frequency.value = 7;
  const lfoGain = c.createGain(); lfoGain.gain.value = 0.03;
  lfo.connect(lfoGain).connect(gain.gain);
  src.connect(filter).connect(gain).connect(c.destination); src.start(); lfo.start();
  sweepNodes = { src, lfo, gain };
}
export function stopSweep() {
  if (!sweepNodes) return;
  try { sweepNodes.src.stop(); sweepNodes.lfo.stop(); } catch (e) { /* already stopped */ }
  sweepNodes = null;
}
export function chime(good = true) {
  const c = ensure(); if (!c) return;
  const notes = good ? [659.25, 783.99, 1046.5] : [392, 329.63];
  notes.forEach((f, i) => {
    const t = c.currentTime + i * 0.13;
    const osc = c.createOscillator(); osc.type = 'sine'; osc.frequency.value = f;
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    osc.connect(gain).connect(c.destination); osc.start(t); osc.stop(t + 0.55);
  });
}
export function releaseWhoosh() {
  const c = ensure(); if (!c) return;
  const src = c.createBufferSource(); src.buffer = noiseBuffer(c, 0.4);
  const filter = c.createBiquadFilter(); filter.type = 'bandpass'; filter.Q.value = 1.2;
  const t = c.currentTime;
  filter.frequency.setValueAtTime(500, t);
  filter.frequency.exponentialRampToValueAtTime(1800, t + 0.22);
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.08, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  src.connect(filter).connect(gain).connect(c.destination); src.start(); src.stop(t + 0.35);
}
