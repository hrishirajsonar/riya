// Screen 2: the Riya Fan Club meeting + the birthday gate.
// Every animal is a member (they're alive because she's vegetarian). Tap one
// and it answers in its own voice with its own line.
// Gate logic:
//   wrong date                         → shake + "You're lying."
//   right date, outside birthday window → locked screen with countdown
//   right date, inside window (or preview / already unlocked) → jackpot
import { CONFIG } from '../config.js';
import { sfx, buzz, animal } from '../audio.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS_IN = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const STORE_KEY = 'riya-unlocked';

// The board, left → right: [emoji, role on the name plate, voice, lines when tapped]
const BOARD = [
  ['dog_face', 'Security', 'dog', ['Security confirms: it’s her.', 'Out of everyone’s league. Woof.']],
  ['owl', 'Minutes', 'owl', ['Noted: she’s stunning.', 'Minutes say she’s a ten.']],
  ['cow_face', 'Chair', 'cow', ['Order. She’s here.', 'Motion to adore her. Moo.']],
  ['pig_face', 'Design', 'pig', ['Prettier in person.', 'I made the banner. For her.']],
  ['frog', 'Treasurer', 'frog', ['Birthday budget: unlimited.', 'Ribbit. Approved.']],
];
// Who does what. Index into BOARD.
const DOG = 0, OWL = 1, COW = 2, PIG = 3, FROG = 4;

// The meeting, on loop: [speaker, line, action]. speaker -1 = everyone.
const SCRIPT = [
  [COW, 'Order, order.', 'gavel'],
  [OWL, 'Minutes are open.', 'type'],
  [PIG, 'Item two: her birthday.'],
  [DOG, 'Scanning the room…', 'look'],
  [FROG, 'Budget: unlimited.', 'stamp'],
  [COW, 'All in favour?', 'gavel'],
  [-1, 'Aye!'],
  [COW, '*sips coffee*', 'sip'],
  [OWL, 'Noting: she’s here.', 'type'],
  [PIG, 'She looks great today.'],
  [FROG, 'Seconded.', 'stamp'],
  [DOG, 'Area secure. Mostly.', 'look'],
];
const LIES = [
  'Objection. That’s not it.', 'The board is not convinced.',
  'Minutes say Riya would know this.', 'The chair is disappointed.',
  'Security is watching. Fondly.', 'Motion denied. Try again.',
];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

let app, month = null, lies = 0, countdownTimer = null;

export function init(a) {
  app = a;
  buildBoard();
  buildMonths();
  document.getElementById('date-back').addEventListener('click', showMonths);
}

export function enter(id) {
  if (id === 's-sanctuary') runMeeting();
}

let members = [];
function buildBoard() {
  const seats = document.getElementById('seats');
  const plates = document.getElementById('plates');
  BOARD.forEach(([file, role, sound, lines], i) => {
    const m = document.createElement('button');
    m.className = 'member';
    m.setAttribute('aria-label', role);
    m.style.setProperty('--delay', `${(i * -0.7).toFixed(1)}s`);
    m.innerHTML = `<span class="say"></span><img src="assets/emoji/${file}.webp" alt="">`;
    m.addEventListener('pointerdown', (e) => {
      animal[sound](); buzz(8);
      m._n = ((m._n ?? -1) + 1) % lines.length;
      say(m, lines[m._n], 2200);
      heart(e.clientX, e.clientY);
    });
    seats.append(m);
    const plate = document.createElement('span');
    plate.className = 'plate'; plate.textContent = role;
    plates.append(plate);
  });
  members = [...seats.children];
}

// A member stands up, says something, sits back down.
function say(m, text, ms = 1700) {
  m.querySelector('.say').textContent = text;
  m.classList.add('talk');
  clearTimeout(m._t);
  m._t = setTimeout(() => m.classList.remove('talk'), ms);
}

// Small actions that make it read as a meeting, not a zoo.
function act(action) {
  const room = document.getElementById('boardroom');
  const map = { gavel: 'act-gavel', type: 'act-type', look: 'act-look', stamp: 'act-stamp', sip: 'act-sip' };
  if (!map[action]) return;
  room.classList.remove(map[action]); void room.offsetWidth; room.classList.add(map[action]);
  if (action === 'gavel') sfx.tick();
  setTimeout(() => room.classList.remove(map[action]), 1600);
}

let meetingOn = false, line = 0, paused = false;
function runMeeting() {
  if (meetingOn) return;
  meetingOn = true;
  const tick = () => {
    if (!document.getElementById('s-sanctuary').classList.contains('active')) { meetingOn = false; return; }
    if (!paused) {
      const [who, text, action] = SCRIPT[line++ % SCRIPT.length];
      if (who < 0) members.forEach((m, i) => setTimeout(() => say(m, text, 1300), i * 90));
      else say(members[who], text);
      act(action);
    }
    setTimeout(tick, 2100);
  };
  setTimeout(tick, 700);
}

function heart(x, y) {
  const h = document.createElement('img');
  h.className = 'pop';
  h.src = `assets/emoji/${Math.random() < 0.6 ? 'red_heart' : 'sparkles'}.webp`;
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
  const room = document.getElementById('boardroom');
  const { month: bm, day: bd } = CONFIG.birthday;

  if (m !== bm || d !== bd) {
    msg.className = 'date-msg';
    msg.textContent = LIES[Math.min(lies++, LIES.length - 1)];
    sfx.error(); buzz([60, 40, 60]);
    setTimeout(() => animal.cow(), 250); // the cow is disappointed
    card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
    // The whole board objects, shaking their heads.
    paused = true;
    room.classList.remove('objection'); void room.offsetWidth; room.classList.add('objection');
    members.forEach((m, i) => setTimeout(() => say(m, i === COW ? 'Objection!' : ['No.', 'Nope.', '', 'Hmm.', 'Denied.'][i], 1400), i * 70));
    clearTimeout(room._t);
    room._t = setTimeout(() => { room.classList.remove('objection'); paused = false; }, 1600);
    return;
  }

  msg.className = 'date-msg good';
  msg.textContent = 'Motion carried. It’s you.';
  sfx.success(); buzz([20, 30, 20]);
  paused = true;
  const agenda = document.querySelectorAll('#agenda li');
  agenda[1].className = 'done'; agenda[2].className = 'now';
  room.classList.add('party');
  // The whole board stands and cheers, each in its own voice.
  members.forEach((m, i) => setTimeout(() => {
    say(m, ['Aye!', 'Yay!', 'Carried!', 'Aye!', 'Aye!'][i], 1600);
    animal[BOARD[i][2]]();
  }, i * 120));

  const open = app.preview || localStorage.getItem(STORE_KEY) || isBirthdayWindow(new Date());
  setTimeout(() => {
    if (open) {
      try { localStorage.setItem(STORE_KEY, '1'); } catch {}
      app.go('jackpot');
    } else {
      startCountdown();
      app.go('locked');
    }
  }, 2000);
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
