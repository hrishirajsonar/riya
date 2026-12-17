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
    // The mix: everything goes through a gentle compressor (glue, and no
    // clipping on phone speakers) plus a soft room reverb send.
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 3.5;
    comp.attack.value = 0.005; comp.release.value = 0.25;
    master.connect(comp).connect(ctx.destination);
    const room = ctx.createConvolver(), wet = ctx.createGain();
    room.buffer = roomImpulse(2.2, 3);
    wet.gain.value = 0.2;
    master.connect(room).connect(wet).connect(comp);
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

// A reverb "room" made from decaying noise: no impulse file to download.
function roomImpulse(secs, decay) {
  const len = Math.floor(ctx.sampleRate * secs), buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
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
function note(freq, start, dur, { type = 'triangle', vol = 0.3, attack = 0.01, glideTo = null, out = master } = {}) {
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
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

const N = (semitonesFromA4) => 440 * Math.pow(2, semitonesFromA4 / 12);

// Filtered noise: claps, shakers, cymbals, cheers, poppers.
let noiseBuf = null;
function noise({ start = 0, dur = 0.1, vol = 0.1, freq = 1500, q = 1, type = 'bandpass', attack = 0.002, sweepTo = null, out = master } = {}) {
  if (!ctx) return;
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = ctx.currentTime + start;
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = noiseBuf; src.loop = true;
  f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(out);
  src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
}

const drum = {
  kick(t, out, vol = 0.45) { note(140, t, 0.28, { type: 'sine', vol, glideTo: 42, out }); },
  clap(t, out, vol = 0.1) { noise({ start: t, dur: 0.12, vol, freq: 1400, q: 0.9, out }); noise({ start: t + 0.014, dur: 0.1, vol: vol * 0.7, freq: 1050, q: 1.2, out }); },
  shaker(t, out, vol = 0.035) { noise({ start: t, dur: 0.05, vol, freq: 6500, q: 0.7, type: 'highpass', out }); },
  cymbal(t, out, vol = 0.07, dur = 1.8) { noise({ start: t, dur, vol, freq: 7000, q: 0.4, type: 'highpass', attack: 0.004, out }); },
};

export const sfx = {
  tap()     { note(880, 0, 0.08, { type: 'sine', vol: 0.15 }); },
  pop()     { note(500, 0, 0.12, { type: 'sine', vol: 0.25, glideTo: 1200 }); },
  squeak()  { const f = 900 + Math.random() * 500; note(f, 0, 0.15, { type: 'square', vol: 0.06, glideTo: f * 1.8 }); },
  // "Nope": two falling wood-block notes and a soft thud. Wrong, but friendly.
  error()   { note(N(-2), 0, 0.12, { type: 'triangle', vol: 0.2 }); note(N(-9), 0.13, 0.22, { type: 'triangle', vol: 0.2 }); note(110, 0.13, 0.18, { type: 'sine', vol: 0.25, glideTo: 60 }); },
  // A little glitter: a fast run up the pentatonic scale.
  sparkle() { [15, 17, 19, 22, 24, 27, 29, 31].forEach((s, i) => note(N(s), i * 0.035, 0.35, { type: 'sine', vol: 0.07 })); },
  // The huddle cheers: a crowd swell and a whistle.
  cheer() {
    [700, 1100, 1700].forEach((f, i) => noise({ start: i * 0.03, dur: 1.1, vol: 0.16, freq: f, q: 0.8, attack: 0.18, sweepTo: f * 1.3 }));
    note(1300, 0.15, 0.45, { type: 'sine', vol: 0.09, glideTo: 2100 });
  },
  // Party popper: a crack, then paper raining down.
  popper() { noise({ dur: 0.08, vol: 0.6, freq: 2500, q: 0.6 }); noise({ start: 0.06, dur: 1.2, vol: 0.12, freq: 5000, q: 0.5, type: 'highpass', attack: 0.05 }); },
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

  // Party horn: a reedy blow that rises then flutters.
  horn() { voice({ f0: 330, f1: 520, dur: 0.5, type: 'sawtooth', cutoff: 1800, vib: 20, vibRate: 22, vol: 0.12 }); },
  // Flowers flying across the screen.
  swish() { note(700, 0, 0.35, { type: 'sine', vol: 0.08, glideTo: 2200 }); note(N(19), 0.28, 0.4, { type: 'sine', vol: 0.1 }); },

  // Jackpot: brass, then the birthday song.
  fanfare() { sfx.brass(); drum.cymbal(2.1, master, 0.06, 2.4); birthdaySong({ start: 2.3, style: 'grand' }); },
};

// "Happy Birthday" (public-domain melody), arranged by mood. Returns its length in seconds.
//   musicbox: a music box with a soft bass and a warm pad (the gift feed)
//   lullaby:  even softer, bells instead of bass (alternate feed verses)
//   party:    a waltz for the lab huddle: kick on 1, claps on 2 and 3, chord stabs
//   grand:    the jackpot: brass lead, pads, bells, kick and a closing cymbal
const TUNE = [ // [semitones from A4, beats], C major
  [-2, .75], [-2, .25], [0, 1], [-2, 1], [3, 1], [2, 2],
  [-2, .75], [-2, .25], [0, 1], [-2, 1], [5, 1], [3, 2],
  [-2, .75], [-2, .25], [10, 1], [7, 1], [3, 1], [2, 1], [0, 1],
  [8, .75], [8, .25], [7, 1], [3, 1], [5, 1], [3, 2],
];
const BASS = [-21, -14, -14, -21, -21, -16, -14, -21]; // C G G C C F G C, one chord root per bar
const TRIAD = [0, 4, 7];
export function birthdaySong({ start = 0, beat = 0.36, vol = 0.22, out = master, style = 'musicbox' } = {}) {
  if (!ctx) return 0;
  let t = start;
  for (const [s, b] of TUNE) {
    const d = b * beat;
    if (style === 'grand') {
      voice({ f0: N(s), start: t, dur: d * 1.3, type: 'sawtooth', cutoff: 2200, vib: 3, vibRate: 5, vol: vol * 0.55, out });
      note(N(s + 12), t, d, { type: 'triangle', vol: vol / 3, out });
    } else if (style === 'lullaby') {
      note(N(s), t, d * 2, { type: 'sine', vol: vol * 0.9, attack: 0.02, out });
      note(N(s + 24), t, d * 0.6, { type: 'sine', vol: vol / 8, out });
    } else {
      note(N(s), t, d * 1.6, { type: 'triangle', vol, out });
      note(N(s + 12), t, d, { type: 'sine', vol: vol / 4, out });
    }
    t += d;
  }
  // 3/4 time after a one-beat pickup, so bar n starts at beat 1 + 3n (24 beats in all).
  BASS.forEach((root, bar) => {
    const b0 = start + (1 + bar * 3) * beat;
    const chord = TRIAD.map((iv) => root + 24 + iv);
    if (style !== 'lullaby') note(N(root), b0, beat * 2.5, { type: 'sine', vol: vol * 0.6, out });
    if (style === 'musicbox' || style === 'lullaby' || style === 'grand') {     // warm pad under the tune
      chord.forEach((c) => note(N(c), b0, beat * 3.2, { type: 'sine', vol: vol * (style === 'grand' ? 0.16 : 0.1), attack: 0.25, out }));
    }
    if (style === 'lullaby' || style === 'grand') note(N(root + 36), b0, beat * 2, { type: 'sine', vol: vol * 0.18, out }); // bell
    if (style === 'party') {                                                  // oom-pah-pah
      drum.kick(b0, out, vol * 2.2);
      [1, 2].forEach((k) => {
        drum.clap(b0 + k * beat, out, vol * 0.55);
        chord.forEach((c) => note(N(c), b0 + k * beat, beat * 0.35, { type: 'triangle', vol: vol * 0.22, out }));
      });
      [0.5, 1.5, 2.5].forEach((k) => drum.shaker(b0 + k * beat, out, vol * 0.25));
    }
    if (style === 'grand') drum.kick(b0, out, vol * 1.6);
  });
  if (style === 'grand') drum.cymbal(t - beat, out, vol * 0.3, 2.5);
  return t - start;
}

// Loop the song quietly while `isOn()` stays true (the lab huddle, the gift feed).
// It plays through its own volume bus, so it fades out the moment `isOn()`
// turns false instead of finishing the verse over the next screen.
// Returns a small mixer handle: duck(seconds) dips the song under a sound
// cue (like a radio host talking over music), stop() fades it out for good.
export function loopSong(isOn, { gap = 2.5, vol = 0.13, styles = ['musicbox', 'lullaby'] } = {}) {
  const handle = { duck() {}, stop() {} };
  if (!ctx) return handle;
  const bus = ctx.createGain();
  bus.connect(master);
  let next = null, stopped = false, verse = 0;
  const on = () => !stopped && isOn();
  const play = () => {
    if (!on()) return;
    if (document.hidden) { next = setTimeout(play, 1000); return; }
    if (ctx.state === 'suspended') ctx.resume();
    const dur = birthdaySong({ beat: 0.42, vol, out: bus, style: styles[verse++ % styles.length] });
    next = setTimeout(play, (dur + gap) * 1000);
  };
  const watch = setInterval(() => {
    if (on()) return;
    clearInterval(watch); clearTimeout(next);
    bus.gain.cancelScheduledValues(ctx.currentTime);
    bus.gain.setTargetAtTime(0.0001, ctx.currentTime, stopped ? 0.6 : 0.15);
    setTimeout(() => bus.disconnect(), 4000);
  }, 250);
  handle.duck = (secs = 1.6) => {
    const t = ctx.currentTime, g = bus.gain;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(0.25, t, 0.05);        // about -12 dB, fast
    g.setTargetAtTime(1, t + secs, 0.4);     // and a slow, unnoticed return
  };
  handle.stop = () => { stopped = true; };
  play();
  return handle;
}

// ── Feed cues ────────────────────────────────────────────────
// Every gift gets a tiny pluck on the C major pentatonic (the song's key, so
// it never clashes). The pitch wanders a step up or down, like wind chimes:
// pleasant, and it gives nothing away about where the notes are.
// Rapid scrolling is thinned out so it stays a sparkle, not a machine gun.
const PENTA = [3, 5, 7, 10, 12, 15, 17, 19, 22, 24, 27];
let lastStep = 0, pos = 4;
export const feedSfx = {
  step() {
    if (!ctx || ctx.currentTime - lastStep < 0.09) return;
    lastStep = ctx.currentTime;
    pos = Math.max(0, Math.min(PENTA.length - 1, pos + [-2, -1, 1, 2][Math.floor(Math.random() * 4)]));
    const s = PENTA[pos];
    note(N(s), 0, 0.18, { type: 'sine', vol: 0.05 });
    note(N(s + 12), 0, 0.06, { type: 'triangle', vol: 0.015 });
  },
  // A note from Hrishi: a music-box spread of Cmaj9, distinct from everything else.
  note() {
    [[3, 0], [10, .07], [14, .14], [17, .21], [22, .3]].forEach(([s, t]) => {
      note(N(s), t, 1.2, { type: 'sine', vol: 0.12 });
      note(N(s + 12), t, 0.25, { type: 'triangle', vol: 0.03 });
    });
  },
  // Gift 150, "…Still here? Naughty.": a sly two-note "ooh" that bends up.
  sly() { note(N(7), 0, 0.16, { type: 'triangle', vol: 0.13 }); note(N(10), 0.14, 0.4, { type: 'triangle', vol: 0.13, glideTo: N(12) }); },
  // Gift 200, "Are you crazy?": a slide-whistle double take.
  huh() { note(N(15), 0, 0.22, { type: 'sine', vol: 0.12, glideTo: N(3) }); note(N(3), 0.26, 0.28, { type: 'sine', vol: 0.12, glideTo: N(15) }); },
  // Gift 500, "Seriously?": two flat, unimpressed notes.
  deadpan() { note(N(-2), 0, 0.22, { type: 'triangle', vol: 0.16 }); note(N(-9), 0.3, 0.5, { type: 'triangle', vol: 0.16 }); },
  // Gift 1000: the music has already stopped. A slow, bare phrase alone in the silence.
  last() {
    [[10, 0, 1], [12, .5, 1], [15, 1, 1.4], [22, 1.9, 2.6]].forEach(([s, t, d]) => {
      note(N(s), t, d, { type: 'sine', vol: 0.13 });
      note(N(s - 24), t, d, { type: 'sine', vol: 0.04 });
    });
  },
};

// ── Character voices (Mango, Bun-bun) and the party horn ─────
// One synth voice: oscillator → low-pass filter → envelope, with an optional
// pitch glide and vibrato. Each animal is a few of these, tuned by ear.
function voice({ f0, f1 = f0, start = 0, dur = 0.3, type = 'sawtooth', vol = 0.25, cutoff = 1400, vib = 0, vibRate = 7, out = master }) {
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
  osc.connect(filt).connect(g).connect(out);
  osc.start(t); osc.stop(t + dur + 0.05);
}

export const animal = {
  // Mango: "ooh-ooh-AAH-AAH" (happy), a smug "hoo-hoo" (cool), or a deflated "ooo…" (sad).
  monkey(mood = 'happy') {
    const ooh = (t, a, b, d = 0.16) => voice({ f0: a, f1: b, start: t, dur: d, type: 'triangle', cutoff: 1300, vol: 0.32 });
    const aah = (t, a, b) => voice({ f0: a, f1: b, start: t, dur: 0.2, type: 'sawtooth', cutoff: 2300, vib: 14, vibRate: 18, vol: 0.2 });
    if (mood === 'cool') { ooh(0, 260, 340, 0.18); ooh(0.22, 300, 420, 0.24); return; }
    if (mood === 'sad') { ooh(0, 420, 240, 0.6); return; }
    ooh(0, 330, 470); ooh(0.18, 360, 520); aah(0.38, 760, 640); aah(0.62, 820, 660);
  },
  // Bun-bun: a little three-step giggle.
  giggle() { [0, 0.11, 0.22].forEach((s, i) => voice({ f0: 1500 - i * 140, f1: 1250 - i * 140, start: s, dur: 0.08, type: 'triangle', cutoff: 4000, vol: 0.14 })); },
};

export function buzz(pattern = 15) {
  if (navigator.vibrate) navigator.vibrate(pattern); // Android only; iOS ignores it
}
