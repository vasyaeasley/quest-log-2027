/* QUEST LOG 2027 - audio.js
 * 8-bit chiptune SFX, synthesised live with the Web Audio API. No audio files. */
(() => {
'use strict';
let ctx = null, master = null, muted = false, noiseBuf = null;
let primed = false, recovery = 0, ambient = false, wind = null, embers = 0;

function playback() {
  if ('audioSession' in navigator) { try { navigator.audioSession.type = 'playback'; } catch (e) {} }
}
playback();
function session() {
  try { return navigator.audioSession?.type === 'playback' ? 'playback' : 'default'; }
  catch (e) { return 'default'; }
}

const midi = n => 440 * Math.pow(2, (n - 69) / 12);

function unlock(gesture = false) {
  playback();
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  if (!ctx || ctx.state === 'closed') {
    try {
      ctx = new AC();
      const comp = ctx.createDynamicsCompressor();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.32;
      primed = false;
      master.connect(comp); comp.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      let held = 0;
      for (let i = 0; i < d.length; i++) { if (i % 3 === 0) held = Math.random() * 2 - 1; d[i] = held; }
    } catch (e) { ctx = null; console.warn('Audio unavailable', e); return; }
  }
  /* iOS suspends the context after calls and app switches */
  const suspended = ctx.state !== 'running';
  if (suspended) ctx.resume().catch(() => { primed = false; });
  if (gesture && (!primed || suspended)) {
    const silent = ctx.createBufferSource();
    silent.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
    silent.connect(ctx.destination); silent.start(0);
    primed = true;
  }
}

function ambience(on) {
  ambient = on;
  clearInterval(embers);
  if (wind) { wind.stop(); wind.disconnect(); wind = null; }
  if (!on || muted || document.hidden) return;
  unlock();
  if (!ctx) return;
  wind = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter(), g = ctx.createGain();
  filter.frequency.value = 380; filter.type = 'lowpass';
  g.gain.setValueAtTime(0, ctx.currentTime);
  g.gain.linearRampToValueAtTime(0.11, ctx.currentTime + 1.8);
  wind.buffer = noiseBuf; wind.loop = true;
  wind.connect(filter); filter.connect(g); g.connect(master); wind.start();
  embers = setInterval(() => {
    if (Math.random() < 0.55) noise(0, 0.03 + Math.random() * 0.06, { freq: 1000 + Math.random() * 2200, vol: 0.07, type: 'bandpass' });
  }, 280);
}
document.addEventListener('visibilitychange', () => {
  clearTimeout(recovery);
  if (document.hidden) { ambience(ambient); return; }
  if (!ctx) return;
  unlock();
  if (ambient) ambience(true);
  const previous = ctx;
  // A WebKit resume promise can hang indefinitely after a PWA app switch.
  recovery = setTimeout(() => {
    if (!previous || previous !== ctx || document.hidden || ctx.state === 'running') return;
    const restart = ambient;
    ambience(false);
    previous.close().catch(e => console.warn('Could not close interrupted audio', e));
    ctx = master = noiseBuf = null;
    unlock();
    if (restart) ambience(true);
  }, 850);
});

function tone(freq, at, dur, { type = 'square', vol = 0.3, to = 0, vib = 0 } = {}) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
  if (vib) {
    const l = ctx.createOscillator(), lg = ctx.createGain();
    l.frequency.value = 7; lg.gain.value = vib; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur);
  }
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.005);
  g.gain.setValueAtTime(vol, t + dur * 0.45);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master);
  o.start(t); o.stop(t + dur + 0.02);
}

function noise(at, dur, { vol = 0.3, freq = 1200, to = 0, q = 0.8, type = 'lowpass' } = {}) {
  const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; s.loop = true;
  f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t);
  if (to) f.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(master);
  s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}

const run = (notes, gap, dur, o) => notes.forEach((n, i) => tone(midi(n), i * gap, dur, o));

const SFX = {
  tab() { tone(520, 0, 0.045, { vol: 0.14 }); tone(780, 0.035, 0.05, { vol: 0.12 }); },
  tap() { tone(330, 0, 0.04, { vol: 0.14, to: 240 }); },
  open() { run([60, 67], 0.04, 0.07, { vol: 0.14, type: 'triangle' }); },
  chime() { run([76, 83, 88], 0.065, 0.16, { vol: 0.2 }); run([64, 71, 76], 0.065, 0.32, { type: 'triangle', vol: 0.26 }); },
  undo() { run([72, 67, 60], 0.05, 0.08, { vol: 0.16 }); },
  crit() {
    run([83, 88, 95, 100, 95, 100, 107], 0.05, 0.13, { vol: 0.2 });
    [0, 0.1, 0.18, 0.28].forEach(t => { tone(1976, t, 0.05, { vol: 0.1 }); tone(2637, t + 0.05, 0.14, { vol: 0.1 }); });
    noise(0, 0.12, { vol: 0.2, freq: 6000, type: 'highpass' });
  },
  living() { run([57, 60, 64, 69, 72, 76], 0.055, 0.2, { type: 'triangle', vol: 0.32 }); tone(midi(45), 0, 0.5, { vol: 0.09 }); },
  livingOff() { run([69, 64, 57], 0.05, 0.12, { type: 'triangle', vol: 0.25 }); },
  save() {
    for (let i = 0; i < 22; i++) noise(Math.random() * 1.5, 0.018 + Math.random() * 0.03, { vol: 0.12 + Math.random() * 0.14, freq: 1500 + Math.random() * 2800, type: 'bandpass', q: 2 });
    noise(0, 1.3, { vol: 0.09, freq: 420 });
    [[48, 0], [55, 0.12], [60, 0.24], [64, 0.36], [67, 0.48], [72, 0.6]].forEach(([n, t]) => tone(midi(n), t, 1.7 - t, { type: 'triangle', vol: 0.24, vib: 1.5 }));
    run([79, 84, 88], 0.11, 0.5, { vol: 0.07 });
  },
  hit() {
    noise(0, 0.19, { vol: 0.52, freq: 7800, to: 480, type: 'bandpass', q: 1.4 });
    tone(1740, 0.02, 0.1, { type: 'triangle', vol: 0.15, to: 390 });
    noise(0.09, 0.2, { vol: 0.48, freq: 1600, to: 90 });
    tone(170, 0.09, 0.24, { type: 'triangle', vol: 0.6, to: 42 });
    tone(110, 0.09, 0.1, { vol: 0.17, to: 55 });
  },
  bossDown() {
    noise(0, 0.7, { vol: 0.42, freq: 2400, to: 60 }); tone(220, 0, 0.6, { type: 'sawtooth', vol: 0.18, to: 30 });
    [[67, 0.5, 0.12], [67, 0.63, 0.12], [67, 0.76, 0.12], [72, 0.9, 0.35], [70, 1.26, 0.2], [72, 1.47, 0.14], [74, 1.62, 0.14], [79, 1.78, 0.75]].forEach(([n, t, d]) => { tone(midi(n), t, d, { vol: 0.2 }); tone(midi(n - 12), t, d, { type: 'triangle', vol: 0.26 }); tone(midi(n + 4), t, d, { vol: 0.07 }); });
  },
  level() {
    [36, 43, 48].forEach(n => tone(midi(n), 0, 1.25, { type: 'triangle', vol: 0.31, vib: 1.5 }));
    run([60, 64, 67, 72, 76, 79, 84, 88, 91, 96], 0.06, 0.18, { vol: 0.18 });
    [72, 76, 79].forEach(n => tone(midi(n), 0.62, 0.8, { type: 'triangle', vol: 0.2, vib: 3 }));
  },
  damage() { tone(300, 0, 0.26, { type: 'sawtooth', vol: 0.26, to: 60 }); noise(0, 0.2, { vol: 0.35, freq: 900, to: 90 }); },
  curse() {
    tone(64, 0, 2.1, { type: 'triangle', vol: 0.48, to: 42, vib: 1.2 });
    tone(128, 0.32, 1.3, { vol: 0.14, to: 88 });
    [[36, 0], [42, 0.05], [48, 0.1], [51, 0.15]].forEach(([n, t]) => tone(midi(n), t, 1.6, { type: 'sawtooth', vol: 0.12, vib: 4, to: midi(n - 2) }));
    noise(0, 1.2, { vol: 0.15, freq: 500, to: 60 });
  },
  shield() {
    noise(0, 0.09, { vol: 0.45, freq: 5200, type: 'highpass' }); noise(0.05, 0.4, { vol: 0.25, freq: 3800, to: 500, type: 'bandpass', q: 3 });
    [2400, 1900, 1500, 1100, 700].forEach((f, i) => tone(f, i * 0.045, 0.1, { vol: 0.13, to: f * 0.6 }));
  },
  defer() { tone(620, 0, 0.09, { type: 'triangle', vol: 0.3 }); tone(930, 0.07, 0.16, { type: 'triangle', vol: 0.24 }); noise(0, 0.05, { vol: 0.15, freq: 4000, type: 'highpass' }); },
  coin() { tone(988, 0, 0.07, { vol: 0.18 }); tone(1319, 0.07, 0.26, { vol: 0.18 }); },
  error() { tone(150, 0, 0.09, { vol: 0.22 }); tone(120, 0.1, 0.14, { vol: 0.22 }); },
  bingo() { [[72, 0], [76, 0.09], [79, 0.18], [84, 0.27], [79, 0.36], [84, 0.45], [88, 0.54]].forEach(([n, t]) => { tone(midi(n), t, 0.17, { vol: 0.2 }); tone(midi(n - 12), t, 0.17, { type: 'triangle', vol: 0.2 }); }); },
  timer() { [0, 0.24, 0.48].forEach(t => { tone(midi(84), t, 0.09, { vol: 0.22 }); tone(midi(91), t + 0.08, 0.13, { vol: 0.22 }); }); },
  tick() { tone(1200, 0, 0.018, { vol: 0.08 }); }
};

window.GameAudio = {
  unlock, session, ambience,
  test() {
    unlock(true);
    if (!ctx) return false;
    master.gain.cancelScheduledValues(0);
    master.gain.setValueAtTime(0.32, ctx.currentTime);
    SFX.chime();
    if (muted) master.gain.setValueAtTime(0, ctx.currentTime + 0.6);
    return true;
  },
  play(name) {
    if (muted || !SFX[name]) return;
    unlock();
    if (!ctx) return;
    try { SFX[name](); } catch (e) { /* audio is never allowed to break the game */ }
  },
  setMuted(m) {
    muted = !!m;
    if (master) { master.gain.cancelScheduledValues(0); master.gain.value = m ? 0 : 0.32; }
    if (ambient) ambience(true);
  },
  names: Object.keys(SFX)
};
['pointerdown', 'touchend', 'click', 'keydown'].forEach(ev => window.addEventListener(ev, () => unlock(true), { passive: true, capture: true }));
})();
