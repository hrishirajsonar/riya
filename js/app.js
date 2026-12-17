// The app is a stack of full-screen <section class="screen"> elements.
// Only one is `.active` at a time; CSS handles the transition between them.
// Each screen module exports `init(app)` (run once) and optionally `enter()`.

import { unlock, setMuted, isMuted, sfx } from './audio.js';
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

  showMute() { document.getElementById('mute').hidden = false; },
};

// Sound unlock: the first tap anywhere wakes the audio engine.
addEventListener('pointerdown', unlock, { once: true });

// Mute toggle (shown from the jackpot onwards).
const muteBtn = document.getElementById('mute');
muteBtn.addEventListener('click', () => {
  setMuted(!isMuted());
  muteBtn.textContent = isMuted() ? '🔇' : '🔊';
  muteBtn.setAttribute('aria-label', isMuted() ? 'Unmute' : 'Mute');
});

// Every element with data-tap gets a click blip.
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-tap]')) sfx.tap();
});

Object.values(modules).forEach((m) => m.init(app));

if (preview) document.body.classList.add('is-preview');
const jump = params.get('jump');
app.go(preview && jump ? jump : 'verify');
if (preview && jump) app.showMute();
