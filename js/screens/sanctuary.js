// Screen 2: the TRO West Lab birthday huddle + the birthday gate.
// Her colleagues stand behind a lab bench (3D scientist emoji, by skin tone)
// and post warm, lab-flavoured wishes as chat messages. Tap anyone to hear
// from them; William (the manager) talks back. The birthday question is
// framed as signing the birthday logbook. The birthday song plays softly.
// Gate logic:
//   wrong date                         → shake, groan, "Ok-ok… no."
//   right date, outside birthday window → locked screen with countdown
//   right date, inside window (or preview / already unlocked) → jackpot
import { CONFIG } from '../config.js';
import { sfx, buzz, loopSong } from '../audio.js';
import confetti from '../../vendor/confetti.js';

function confettiBurst() {
  const colors = ['#e2231a', '#e7a52f', '#ffb3d9', '#8fc9ff', '#7fd6a8'];
  confetti({ particleCount: 90, spread: 80, origin: { y: 0.45 }, colors, disableForReducedMotion: true });
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS_IN = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const STORE_KEY = 'riya-unlocked';

// The huddle. [name, role, skin tone of the 3D scientist, row, lines]
// Colleagues only ever say warm, lab-flavoured birthday wishes; the flirting
// is left to Mango, Bun-bun and the scan.
const CREW = [
  ['Ayube', 'Management', 'medium', 'back', ['Happy birthday, Riya! Best wishes from management.', 'Logbooks can wait. Today, cake.']],
  ['Tochi', 'Chemist', 'dark', 'back', ['Happy birthday, Riya! Sorry about the Brady labels.', 'Ex-assistant. Forever fan.']],
  ['Charles', 'Chemist', 'light', 'back', ['Happy birthday! Assistant days were the best days.', 'Your 5S sticker today: birthday girl, top shelf.']],
  ['Krishna', 'Lab assistant', 'medium_dark', 'back', ['Happy birthday! Helium’s off. I checked twice.', 'Have a calm shift and a great year!']],
  ['Ramesh', 'North Lab', 'medium', 'front', ['Happy birthday from North Lab!', 'Only person who knows where everything is.']],
  ['Abhay', 'Lab assistant', 'medium', 'front', ['Happy birthday! I signed in today. You can check.', 'Cake first. Checklist after.']],
  ['William', 'Manager', 'light', 'front', null],
  ['Yubraj', 'Lab assistant', 'medium', 'front', ['Happy birthday, Riya! Checklist done. Mostly.', 'HPLC waste jug: checked and signed. For you.']],
  ['Ashish', 'Lab assistant', 'medium', 'front', ['Happy birthday! Vial caps restocked, just for you.', 'West Lab wouldn’t run without you. Don’t tell William.']],
];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WILLIAM = CREW.findIndex((c) => c[0] === 'William');
const WILLIAM_SAYS = ['Ok-ok, thank you.', 'Ok-ok, cool.', 'Hey Riya, how are you?'];

const LIES = [
  'Logbook rejected. Wrong date.', 'That entry needs a correction.',
  'Riya would never sign the wrong date.', 'Initial and date it properly.',
  'Wrong again. The whole huddle saw that.', 'Still wrong. The logbook remembers.',
];

let app, month = null, lies = 0, countdownTimer = null;

export function init(a) {
  app = a;
  buildCrew();
  buildMonths();
  document.getElementById('date-back').addEventListener('click', showMonths);
}

export function enter(id) {
  if (id !== 's-sanctuary') return;
  app.showMute(); // the huddle is the first screen with music
  const on = () => document.getElementById('s-sanctuary').classList.contains('active');
  setTimeout(() => on() && loopSong(on, { vol: 0.08, gap: 1.5, styles: ['party'] }), 600);
  vibe(on);
}

let people = [];
function buildCrew() {
  const crew = document.getElementById('crew');
  CREW.forEach(([name, role, tone, row, lines], i) => {
    const p = document.createElement('button');
    p.className = `person ${row}${i === WILLIAM ? ' boss' : ''}`;
    p.setAttribute('aria-label', `${name}, ${role}`);
    p.style.setProperty('--d', `${(i * 0.17) % 1.26}s`);
    p.innerHTML = `<img src="assets/emoji/sci_${tone}.webp" alt="">${i === WILLIAM ? '<span class="tap-me">Tap</span>' : ''}`;
    p.addEventListener('pointerdown', (e) => {
      sfx.pop(); buzz(8);
      hop(p);
      burst(e.clientX, e.clientY);
      if (i === WILLIAM) return william();
      p._n = ((p._n ?? Math.floor(Math.random() * lines.length)) + 1) % lines.length;
      post(i, lines[p._n]);
    });
    crew.append(p);
  });
  people = [...crew.children];
}

function hop(p) { p.classList.remove('hop'); void p.offsetWidth; p.classList.add('hop'); }

// A chat-style message from someone in the huddle. Keeps the latest two.
function post(i, text, replies) {
  const chat = document.getElementById('chat');
  const [name, , tone] = CREW[i];
  const m = document.createElement('div');
  m.className = 'msg';
  m.innerHTML = `<img src="assets/emoji/sci_${tone}.webp" alt=""><div><b>${name}</b><span>${text}</span></div>`;
  if (replies) {
    const row = document.createElement('div');
    row.className = 'msg-replies';
    replies.forEach(([label, then]) => {
      const b = document.createElement('button');
      b.textContent = label;
      b.addEventListener('click', () => { sfx.tap(); buzz(5); row.remove(); then(); });
      row.append(b);
    });
    m.querySelector('div').append(row);
  }
  chat.append(m);
  while (chat.children.length > 2) chat.firstElementChild.remove();
  hop(people[i]);
  sfx.squeak();
}

// William: the one you can actually talk to.
let williamStep = 0;
function william() {
  people[WILLIAM].classList.add('met');
  if (williamStep++ === 0) {
    post(WILLIAM, 'Hey Riya, how are you?', [
      ['Good!', () => post(WILLIAM, 'Ok-ok, cool.')],
      ['Busy', () => post(WILLIAM, 'Ok-ok, thank you. Not today. Today is cake.')],
    ]);
  } else {
    post(WILLIAM, WILLIAM_SAYS[(williamStep - 2) % WILLIAM_SAYS.length]);
  }
}

// The vibe: someone pipes up every few seconds, nobody in particular.
let vibeOn = false, paused = false;
function vibe(on) {
  if (vibeOn) return;
  vibeOn = true;
  const order = CREW.map((_, i) => i).filter((i) => i !== WILLIAM).sort(() => Math.random() - 0.5);
  let k = 0;
  const tick = () => {
    if (!on()) { vibeOn = false; return; }
    if (!paused && !document.querySelector('.msg-replies')) {
      const i = order[k++ % order.length];
      post(i, CREW[i][4][Math.floor(k / order.length) % 2]);
    }
    setTimeout(tick, 3200);
  };
  setTimeout(() => post(WILLIAM, 'Ok-ok. Everyone here? Good. It’s Riya’s birthday.'), 900);
  setTimeout(tick, 3600);
}

function burst(x, y) {
  const h = document.createElement('img');
  h.className = 'pop';
  h.src = `assets/emoji/${['party_popper', 'sparkles', 'red_heart'][Math.floor(Math.random() * 3)]}.webp`;
  h.style.left = `${x - 14}px`; h.style.top = `${y - 34}px`;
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
  document.getElementById('date-q').textContent = `${MONTH_NAMES[month - 1]}, and the day?`;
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
  const lab = document.getElementById('lab');
  const { month: bm, day: bd } = CONFIG.birthday;

  if (m !== bm || d !== bd) {
    msg.className = 'date-msg';
    msg.textContent = LIES[Math.min(lies++, LIES.length - 1)];
    // Rejected: un-pick the day so it doesn't look accepted.
    setTimeout(() => document.querySelectorAll('#days .on').forEach((x) => x.classList.remove('on')), 500);
    sfx.error(); buzz([60, 40, 60]);
    card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
    // The room groans; William has the last word.
    lab.classList.remove('groan'); void lab.offsetWidth; lab.classList.add('groan');
    post(WILLIAM, ['Ok-ok… no.', 'Ok-ok. Try again.', 'Hmm. Ok-ok… no.'][Math.min(lies - 1, 2)]);
    return;
  }

  msg.className = 'date-msg good';
  msg.textContent = 'Signed. Dated. Happy birthday.';
  sfx.success(); sfx.horn(); sfx.cheer(); buzz([20, 30, 20]);
  paused = true;
  lab.classList.add('party');
  // Everyone at once.
  const cheers = ['Happy birthday!', 'HBD Riya!', 'Cake time!', 'Happy birthday, Riya!'];
  people.forEach((p, i) => setTimeout(() => { hop(p); if (i % 3 === 0) sfx.horn(); }, i * 90));
  [4, 1, 7, 2].forEach((i, k) => setTimeout(() => post(i, cheers[k]), 200 + k * 380));
  setTimeout(() => post(WILLIAM, 'Ok-ok, cool. Thank you. Happy birthday, Riya.'), 1900);
  confettiBurst();

  const open = app.preview || localStorage.getItem(STORE_KEY) || isBirthdayWindow(new Date());
  setTimeout(() => {
    if (open) {
      try { localStorage.setItem(STORE_KEY, '1'); } catch {}
      app.go('jackpot');
    } else {
      startCountdown();
      app.go('locked');
    }
  }, 3400);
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
