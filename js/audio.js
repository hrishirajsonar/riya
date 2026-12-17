// All sound is synthesised with the Web Audio API: no audio files to
// load, license, or break.
//
// Mobile browsers are strict about sound:
//  1. Nothing may play until the visitor taps. We try to start the audio
//     engine on EVERY tap until it is actually running (one failed attempt
//     used to leave the site silent for good).
//  2. iPhones (Safari, Chrome, Instagram, WhatsApp all use the same engine)
//     treat Web Audio as "ambient" sound, which the silent switch mutes.
//     We ask for "playback" sound instead, like a video, which plays
//     regardless of the switch: via navigator.audioSession where available,
//     otherwise by briefly playing a silent <audio> element.

let ctx = null;
let master = null;
let muted = false;
let primed = false;

const GESTURES = ['pointerdown', 'touchend', 'click', 'keydown'];

export function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.6;
    master.connect(ctx.destination);
  }
  if (!primed) primeIOS();
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  // A one-sample silent buffer started inside the tap "wakes" older WebKit.
  const src = ctx.createBufferSource();
  src.buffer = ctx.createBuffer(1, 1, 22050);
  src.connect(ctx.destination);
  src.start(0);
}

function primeIOS() {
  primed = true;
  try {
    if (navigator.audioSession) { navigator.audioSession.type = 'playback'; return; }
  } catch {}
  // Fallback: a short silent clip in an <audio> element switches the page to
  // media playback on older iOS, so the silent switch no longer mutes us.
  const el = new Audio(silentWav());
  el.setAttribute('playsinline', '');
  el.volume = 0.01;
  el.play().catch(() => {});
}

// 0.1 s of silence as a WAV data URI (built here, so no extra file to ship).
function silentWav() {
  const n = 2205, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  const w = (o, str) => [...str].forEach((c, k) => v.setUint8(o + k, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 22050, true); v.setUint32(28, 44100, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  w(36, 'data'); v.setUint32(40, n * 2, true);
  let bin = ''; new Uint8Array(buf).forEach((b) => { bin += String.fromCharCode(b); });
  return 'data:audio/wav;base64,' + btoa(bin);
}

// Keep trying on every tap until the engine is running, then stop listening.
function onGesture() {
  unlock();
  if (ctx && ctx.state === 'running') GESTURES.forEach((e) => removeEventListener(e, onGesture, true));
}
GESTURES.forEach((e) => addEventListener(e, onGesture, true));

// Phones suspend audio when the app is backgrounded (e.g. switching to
// WhatsApp and back); pick it up again on return.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && ctx && ctx.state !== 'running') {
    ctx.resume().catch(() => {});
    GESTURES.forEach((e) => addEventListener(e, onGesture, true));
  }
});

export function setMuted(m) {
  muted = m;
  if (master) master.gain.setTargetAtTime(m ? 0 : 0.6, ctx.currentTime, 0.05);
}
export const isMuted = () => muted;

// One note: oscillator → gain envelope → master.
function note(freq, start, dur, { type = 'triangle', vol = 0.3, attack = 0.01, glideTo = null } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

const N = (semitonesFromA4) => 440 * Math.pow(2, semitonesFromA4 / 12);

export const sfx = {
  tap()     { note(880, 0, 0.08, { type: 'sine', vol: 0.15 }); },
  pop()     { note(500, 0, 0.12, { type: 'sine', vol: 0.25, glideTo: 1200 }); },
  squeak()  { const f = 900 + Math.random() * 500; note(f, 0, 0.15, { type: 'square', vol: 0.06, glideTo: f * 1.8 }); },
  error()   { note(140, 0, 0.18, { type: 'sawtooth', vol: 0.12 }); note(110, 0.12, 0.25, { type: 'sawtooth', vol: 0.12 }); },
  chime()   { [0, 4, 7, 12].forEach((s, i) => note(N(s + 3), i * 0.07, 0.5, { vol: 0.18 })); },
  success() { [0, 4, 7, 12, 16].forEach((s, i) => note(N(s + 3), i * 0.06, 0.6, { vol: 0.2 })); },
  tick()    { note(1500, 0, 0.03, { type: 'square', vol: 0.04 }); },
  clunk()   { note(180, 0, 0.12, { type: 'square', vol: 0.15, glideTo: 80 }); note(1200, 0, 0.05, { type: 'sine', vol: 0.1 }); },
  stamp()   { note(90, 0, 0.25, { type: 'sine', vol: 0.5, glideTo: 40 }); },
  coin()    { note(N(14), 0, 0.08, { type: 'square', vol: 0.08 }); note(N(19), 0.08, 0.3, { type: 'square', vol: 0.08 }); },
  whoosh()  { note(300, 0, 0.3, { type: 'sine', vol: 0.1, glideTo: 1400 }); },

  // Short brass "ta-ta-ta-taaa".
  brass() {
    const b = { type: 'sawtooth', vol: 0.09, attack: 0.02 };
    [[3, 0, .15], [3, .15, .15], [3, .3, .15], [8, .45, .6], [7, .9, .15], [8, 1.05, .9]]
      .forEach(([s, t, d]) => { note(N(s), t, d, b); note(N(s - 12), t, d, { ...b, vol: 0.06 }); });
  },

  // Incoming-call ringtone: one bright marimba-like phrase (call it on a loop).
  ring() { [[15, 0], [19, .13], [22, .26], [19, .39], [15, .52], [22, .65]].forEach(([n, t]) => { note(N(n), t, 0.25, { type: 'triangle', vol: 0.2 }); note(N(n + 12), t, 0.12, { type: 'sine', vol: 0.05 }); }); },
  connect() { note(N(10), 0, 0.15, { type: 'sine', vol: 0.2 }); note(N(15), 0.12, 0.3, { type: 'sine', vol: 0.2 }); },
  hangup()  { note(N(3), 0, 0.18, { type: 'sine', vol: 0.18 }); note(N(-2), 0.2, 0.3, { type: 'sine', vol: 0.18 }); },

  // Jackpot: brass, then the birthday song.
  fanfare() { sfx.brass(); birthdaySong({ start: 2.3 }); },
};

// "Happy Birthday" (public-domain melody) as a music box with a soft bass line.
// Returns how long it lasts in seconds.
const TUNE = [ // [semitones from A4, beats], C major
  [-2, .75], [-2, .25], [0, 1], [-2, 1], [3, 1], [2, 2],
  [-2, .75], [-2, .25], [0, 1], [-2, 1], [5, 1], [3, 2],
  [-2, .75], [-2, .25], [10, 1], [7, 1], [3, 1], [2, 1], [0, 1],
  [8, .75], [8, .25], [7, 1], [3, 1], [5, 1], [3, 2],
];
const BASS = [-21, -14, -14, -21, -21, -16, -14, -21]; // C G G C C F G C, one chord root per bar
export function birthdaySong({ start = 0, beat = 0.36, vol = 0.22 } = {}) {
  let t = start;
  for (const [s, b] of TUNE) {
    note(N(s), t, b * beat * 1.6, { type: 'triangle', vol });
    note(N(s + 12), t, b * beat, { type: 'sine', vol: vol / 4 });
    t += b * beat;
  }
  // 3/4 time after a one-beat pickup, so bar n starts at beat 1 + 3n (24 beats in all).
  BASS.forEach((s, bar) => note(N(s), start + (1 + bar * 3) * beat, beat * 2.5, { type: 'sine', vol: vol * 0.6 }));
  return t - start;
}

// Loop the song quietly while `isOn()` stays true (used on the gift feed).
export function loopSong(isOn, gap = 2.5) {
  if (!ctx) return;
  const play = () => {
    if (!isOn()) return;
    if (document.hidden) { setTimeout(play, 1000); return; }
    if (ctx.state === 'suspended') ctx.resume();
    const dur = birthdaySong({ beat: 0.42, vol: 0.13 });
    setTimeout(play, (dur + gap) * 1000);
  };
  play();
}

// ── Animal voices for the fan club ────────────────────────────
// One synth voice: oscillator → low-pass filter → envelope, with an optional
// pitch glide and vibrato. Each animal is a few of these, tuned by ear.
function voice({ f0, f1 = f0, start = 0, dur = 0.3, type = 'sawtooth', vol = 0.25, cutoff = 1400, vib = 0, vibRate = 7 }) {
  if (!ctx) return;
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator(), filt = ctx.createBiquadFilter(), g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f0, t);
  osc.frequency.exponentialRampToValueAtTime(f1, t + dur);
  if (vib) {
    const lfo = ctx.createOscillator(), depth = ctx.createGain();
    lfo.frequency.value = vibRate; depth.gain.value = vib;
    lfo.connect(depth).connect(osc.frequency);
    lfo.start(t); lfo.stop(t + dur + 0.05);
  }
  filt.type = 'lowpass'; filt.frequency.value = cutoff;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.03);
  g.gain.setValueAtTime(vol, t + dur * 0.7);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(filt).connect(g).connect(master);
  osc.start(t); osc.stop(t + dur + 0.05);
}

export const animal = {
  cow()   { voice({ f0: 140, f1: 105, dur: 0.9, cutoff: 700, vib: 3, vol: 0.32 }); },
  ewe()   { voice({ f0: 420, f1: 380, dur: 0.6, cutoff: 1800, vib: 28, vibRate: 11, vol: 0.2 }); },
  goat()  { voice({ f0: 520, f1: 470, dur: 0.5, cutoff: 2000, vib: 40, vibRate: 13, vol: 0.18 }); },
  duck()  { [0, 0.16].forEach((s) => voice({ f0: 520, f1: 380, start: s, dur: 0.12, type: 'square', cutoff: 1600, vol: 0.15 })); },
  pig()   { [0, 0.13, 0.26].forEach((s) => voice({ f0: 180, f1: 120, start: s, dur: 0.1, cutoff: 900, vol: 0.28 })); },
  dog()   { [0, 0.22].forEach((s) => voice({ f0: 420, f1: 260, start: s, dur: 0.13, cutoff: 1500, vol: 0.25 })); },
  chick() { [0, 0.12, 0.24].forEach((s) => voice({ f0: 2600, f1: 3400, start: s, dur: 0.08, type: 'sine', vol: 0.12 })); },
  owl()   { [0, 0.42].forEach((s, i) => voice({ f0: 400 - i * 30, f1: 340 - i * 30, start: s, dur: 0.32, type: 'sine', cutoff: 900, vol: 0.3 })); },
  frog()  { [0, 0.09].forEach((s) => voice({ f0: 160, f1: 240, start: s, dur: 0.08, type: 'square', cutoff: 1100, vol: 0.2 })); },
  bunny() { voice({ f0: 1700, f1: 2300, dur: 0.12, type: 'triangle', vol: 0.12 }); voice({ f0: 1900, f1: 2600, start: 0.14, dur: 0.1, type: 'triangle', vol: 0.1 }); },
};

export function buzz(pattern = 15) {
  if (navigator.vibrate) navigator.vibrate(pattern); // Android only; iOS ignores it
}
