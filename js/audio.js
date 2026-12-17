// All sound is synthesised with the Web Audio API: no audio files to
// load, license, or break. Browsers only allow sound after a user tap,
// so `unlock()` is called from the first button press.

let ctx = null;
let master = null;
let muted = false;

export function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.6;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
}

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

export function buzz(pattern = 15) {
  if (navigator.vibrate) navigator.vibrate(pattern); // Android only; iOS ignores it
}
