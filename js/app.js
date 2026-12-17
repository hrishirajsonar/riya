// The app is a stack of full-screen <section class="screen"> elements.
// Only one is `.active` at a time; CSS handles the transition between them.
// Each screen module exports `init(app)` (run once) and optionally `enter()`.

import { setMuted, isMuted, sfx } from './audio.js';
import { CONFIG } from './config.js';
import * as verify from './screens/verify.js';
import * as sanctuary from './screens/sanctuary.js';
import * as jackpot from './screens/jackpot.js';
import * as gifts from './screens/gifts.js';
import * as feed from './screens/feed.js';

const params = new URLSearchParams(location.search);
const preview = CONFIG.allowPreview && params.has('preview');

const modules = { verify, sanctuary, jackpot, gifts, feed };
let current = null;

export const app = {
  preview,

  go(name) {
    const next = document.getElementById(`s-${name}`);
    if (!next || next === current) return;
    if (current) {
      current.classList.remove('active');
      current.classList.add('leaving');
      const old = current;
      setTimeout(() => old.classList.remove('leaving'), 600);
    }
    next.classList.add('active');
    next.scrollTop = 0;
    current = next;
    const mod = modules[next.dataset.module];
    mod?.enter?.(next.id);
  },

  showMute() { document.getElementById('mute').hidden = false; document.body.classList.add('has-mute'); },
};

// Sound unlock lives in audio.js: it retries on every tap until sound is running.

// Mute toggle (shown from the jackpot onwards).
const muteBtn = document.getElementById('mute');
muteBtn.addEventListener('click', () => {
  setMuted(!isMuted());
  muteBtn.classList.toggle('off', isMuted());
  muteBtn.setAttribute('aria-label', isMuted() ? 'Unmute' : 'Mute');
});

// Every element with data-tap gets a click blip.
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-tap]')) sfx.tap();
});

Object.values(modules).forEach((m) => m.init(app));

// "Session expired" (a joke). Only if she left the site for 10+ minutes and
// came back mid-journey: never on the start page, the locked page, or while
// a call is ringing or live. "Still me" puts her back exactly where she was.
const AWAY_MS = (preview && +params.get('idle') ? +params.get('idle') : 600) * 1000;
let leftAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { leftAt = Date.now(); return; }
  const away = leftAt ? Date.now() - leftAt : 0;
  leftAt = 0;
  if (away < AWAY_MS || !current) return;
  if (['s-verify', 's-getout', 's-locked'].includes(current.id)) return;
  const inCall = ['ring', 'video'].some((id) => { const el = document.getElementById(id); return el && !el.hidden && el.offsetParent; });
  if (inCall) return;
  document.getElementById('expired').hidden = false;
});
document.getElementById('still-me').addEventListener('click', () => {
  sfx.success(); setTimeout(sfx.sparkle, 160);
  const box = document.getElementById('expired');
  box.classList.add('bye');
  setTimeout(() => { box.hidden = true; box.classList.remove('bye'); }, 300);
});

if (preview) document.body.classList.add('is-preview');
const jump = params.get('jump');
app.go(preview && jump ? jump : 'verify');
if (preview && jump) app.showMute();
