// Screen 2: the vegetarian animal sanctuary + the birthday gate.
// Gate logic:
//   wrong date                         → shake + "You're lying."
//   right date, outside birthday window → locked screen with countdown
//   right date, inside window (or preview / already unlocked) → jackpot
import { CONFIG } from '../config.js';
import { sfx, buzz } from '../audio.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS_IN = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const STORE_KEY = 'riya-unlocked';

// [emoji file, left %, top %, size px, hop duration s]
const CRITTERS = [
  ['rabbit_face', 6, 20, 62, 1.3], ['cow_face', 70, 17, 74, 1.7], ['baby_chick', 40, 27, 50, 1.0],
  ['pig_face', 18, 33, 60, 1.5], ['ewe', 58, 31, 66, 1.6], ['dog_face', 82, 33, 56, 1.2],
  ['hatching_chick', 32, 41, 44, 0.9], ['goat', 2, 43, 58, 1.8], ['duck', 74, 44, 50, 1.1],
];
const SAYINGS = [
  'thank u riya 🥹', '🥬 > 🍗', 'she’s our hero', 'moo (respectfully)', 'alive & thriving',
  'riya for president', 'best human', 'we owe her everything', 'not on the menu 😌', 'happy bday mom',
];
const LIES = [
  'You’re lying.', 'Still lying.', 'The cow is disappointed in you.',
  'Riya would know this.', 'Imposter detected.', 'Lying isn’t vegetarian.',
];

let app, month = null, lies = 0, countdownTimer = null;

export function init(a) {
  app = a;
  buildMeadow();
  buildMonths();
  document.getElementById('date-back').addEventListener('click', showMonths);
}

export function enter(id) {
  if (id === 's-sanctuary') chatter();
}

function buildMeadow() {
  const meadow = document.getElementById('meadow');
  for (const [name, left, top, size, dur] of CRITTERS) {
    const c = document.createElement('div');
    c.className = 'critter';
    c.style.cssText = `left:${left}%;top:${top}%;--size:${size}px;--dur:${dur}s;--delay:${(Math.random() * -2).toFixed(2)}s`;
    c.innerHTML = `<img src="assets/emoji/${name}.webp" alt=""><span class="say"></span>`;
    c.addEventListener('pointerdown', (e) => {
      sfx.squeak(); buzz(8);
      c.classList.remove('boing'); void c.offsetWidth; c.classList.add('boing');
      say(c);
      heart(e.clientX, e.clientY);
    });
    meadow.append(c);
  }
}

function say(c, text = SAYINGS[Math.floor(Math.random() * SAYINGS.length)]) {
  c.querySelector('.say').textContent = text;
  c.classList.add('talk');
  clearTimeout(c._t);
  c._t = setTimeout(() => c.classList.remove('talk'), 1800);
}

// Random animals pipe up on their own every couple of seconds.
function chatter() {
  const all = [...document.querySelectorAll('.critter')];
  const tick = () => {
    if (!document.getElementById('s-sanctuary').classList.contains('active')) return;
    say(all[Math.floor(Math.random() * all.length)]);
    setTimeout(tick, 1600 + Math.random() * 1400);
  };
  setTimeout(tick, 1200);
}

function heart(x, y) {
  const h = document.createElement('span');
  h.className = 'heart-pop';
  h.textContent = ['💚', '💖', '✨', '🌿'][Math.floor(Math.random() * 4)];
  h.style.left = `${x - 12}px`; h.style.top = `${y - 30}px`;
  document.getElementById('s-sanctuary').append(h);
  setTimeout(() => h.remove(), 1000);
}

function chips(el, labels, onPick) {
  el.innerHTML = '';
  labels.forEach((label, i) => {
    const b = document.createElement('button');
    b.className = 'chip'; b.textContent = label; b.style.setProperty('--i', i);
    b.addEventListener('click', () => { sfx.tap(); buzz(5); onPick(i, b); });
    el.append(b);
  });
  el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter');
}

function buildMonths() {
  chips(document.getElementById('months'), MONTHS, (i) => { month = i + 1; showDays(); });
}

function showMonths() {
  document.getElementById('days').hidden = true;
  document.getElementById('months').hidden = false;
  document.getElementById('date-back').hidden = true;
  document.getElementById('date-q').textContent = 'When’s your birthday?';
  buildMonths();
}

function showDays() {
  const days = document.getElementById('days');
  document.getElementById('months').hidden = true;
  days.hidden = false;
  document.getElementById('date-back').hidden = false;
  document.getElementById('date-q').textContent = `${MONTHS[month - 1]} what?`;
  const labels = Array.from({ length: DAYS_IN[month - 1] }, (_, i) => String(i + 1));
  chips(days, labels, (i, btn) => {
    days.querySelectorAll('.on').forEach((x) => x.classList.remove('on'));
    btn.classList.add('on');
    check(month, i + 1);
  });
}

function check(m, d) {
  const card = document.getElementById('date-card');
  const msg = document.getElementById('date-msg');
  const meadow = document.getElementById('meadow');
  const { month: bm, day: bd } = CONFIG.birthday;

  if (m !== bm || d !== bd) {
    msg.className = 'date-msg';
    msg.textContent = LIES[Math.min(lies++, LIES.length - 1)];
    sfx.error(); buzz([60, 40, 60]);
    card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
    meadow.classList.add('scared');
    setTimeout(() => meadow.classList.remove('scared'), 1400);
    return;
  }

  msg.className = 'date-msg good';
  msg.textContent = 'Okay… it’s really you. 🥹';
  sfx.success(); buzz([20, 30, 20]);
  meadow.classList.add('party');
  document.querySelectorAll('.critter').forEach((c, i) => setTimeout(() => say(c, ['yay!!', 'it’s her!', '🥳', 'RIYA!!'][i % 4]), i * 80));

  const open = app.preview || localStorage.getItem(STORE_KEY) || isBirthdayWindow(new Date());
  setTimeout(() => {
    if (open) {
      try { localStorage.setItem(STORE_KEY, '1'); } catch {}
      app.go('jackpot');
    } else {
      startCountdown();
      app.go('locked');
    }
  }, 1500);
}

// ── Date helpers (use the visitor's own local time zone) ──────────
const DAY_MS = 86400000;
const midnight = (dt) => new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());

export function isBirthdayWindow(now) {
  const { month: m, day: d } = CONFIG.birthday;
  const today = midnight(now);
  // Check this year's and last year's birthday (the window can cross New Year).
  return [0, -1].some((dy) => {
    const b = new Date(today.getFullYear() + dy, m - 1, d);
    const diff = Math.round((today - b) / DAY_MS);
    return diff >= 0 && diff <= CONFIG.unlockDays;
  });
}

function nextBirthday(now) {
  const { month: m, day: d } = CONFIG.birthday;
  let b = new Date(now.getFullYear(), m - 1, d);
  if (b <= now) b = new Date(now.getFullYear() + 1, m - 1, d);
  return b;
}

function startCountdown() {
  const el = document.getElementById('countdown');
  const target = nextBirthday(new Date());
  const draw = () => {
    let s = Math.max(0, Math.floor((target - new Date()) / 1000));
    const parts = [[Math.floor(s / 86400), 'days'], [Math.floor(s / 3600) % 24, 'hrs'], [Math.floor(s / 60) % 60, 'min'], [s % 60, 'sec']];
    el.innerHTML = parts.map(([n, l]) => `<div><b>${String(n).padStart(2, '0')}</b><small>${l}</small></div>`).join('');
  };
  draw();
  clearInterval(countdownTimer);
  countdownTimer = setInterval(draw, 1000);
}
