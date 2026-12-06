// Small sounds made on the spot with the Web Audio API (no audio files).
// Browsers only allow sound after the visitor has clicked or tapped, which is always
// the case here: these play from a press / drop.

let ctx = null;
const audio = () => {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
};

// A short burst of filtered noise: the "tick" of a button going into place
function tick(a, t, { freq = 2600, gain = 0.5, length = 0.035 } = {}) {
  const n = Math.floor(a.sampleRate * length);
  const buf = a.createBuffer(1, n, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
  const src = a.createBufferSource();
  src.buffer = buf;
  const bp = a.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = freq;
  bp.Q.value = 1.2;
  const g = a.createGain();
  g.gain.value = gain;
  src.connect(bp).connect(g).connect(a.destination);
  src.start(t);
}

// A soft low knock under the tick, so it feels like something solid
function knock(a, t, { from = 190, to = 80, gain = 0.35 } = {}) {
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + 0.09);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + 0.13);
}

// A warm two-note glow, swelling in and fading slowly: the light coming on
function glow(a, t) {
  const out = a.createGain();
  out.gain.setValueAtTime(0.0001, t);
  out.gain.exponentialRampToValueAtTime(0.09, t + 0.35);
  out.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
  const lp = a.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 1800;
  out.connect(lp).connect(a.destination);
  [523.25, 783.99, 1046.5].forEach((f, i) => {   // C5, G5, C6
    const o = a.createOscillator();
    o.type = i === 0 ? 'triangle' : 'sine';
    o.frequency.value = f;
    const g = a.createGain();
    g.gain.value = i === 0 ? 1 : 0.45 / i;
    o.connect(g).connect(out);
    o.start(t + i * 0.06);
    o.stop(t + 2.3);
  });
}

/** The button snaps onto the lamp and the light comes on */
export function playSew() {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + 0.01;
  tick(a, t);
  knock(a, t);
  tick(a, t + 0.07, { freq: 3400, gain: 0.25, length: 0.02 });   // a little second click
  glow(a, t + 0.25);
}

/** The button comes off and the light goes out */
export function playUnsew() {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + 0.01;
  tick(a, t, { freq: 1800, gain: 0.35 });
  knock(a, t, { from: 140, to: 60, gain: 0.25 });
}
