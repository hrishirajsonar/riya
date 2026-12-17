// Screen 4: Gift A vs Gift B. Each gift "calls" her: an incoming video call
// from Mango (sunglasses) or Bun-bun (top hat). She answers, and they offer a
// hand-tied bunch of flowers to the camera while subtitles play.
// Declining doesn't work: the first time they refuse, the second time they
// answer for her.
import { sfx, buzz } from '../audio.js';

const GIFTS = {
  a: {
    name: 'Mango',
    face: 'monkey_face',
    acc: 'sunglasses',
    tint: '#ffe7b8',
    stems: ['sunflower', 'rose', 'sunflower'],
    lines: [
      'Oh hey. Is this Riya? Happy birthday!',
      'Sunflowers, because you’re sunshine.',
      'Roses because… well. You know.',
      'Okay, gotta go. The cow needs the phone.',
    ],
  },
  b: {
    name: 'Bun-bun',
    face: 'rabbit_face',
    acc: 'top_hat',
    tint: '#ffd9e6',
    stems: ['tulip', 'cherry_blossom', 'tulip'],
    lines: [
      'Good evening. Bun-bun speaking.',
      'I have been asked to deliver tulips and blossoms.',
      'I shall not say who sent them.',
      '(It was Hrishi.)',
    ],
  },
};
const FAN = [-24, 0, 24]; // three stems fanned from one point: one tied bunch
const DECLINES = ['%s doesn’t take no for an answer.', 'Fine. %s answered for you.'];

let app;
const opened = new Set();
let current = null, declines = 0, ringTimer = null, clockTimer = null, lineTimers = [];

export function init(a) {
  app = a;
  document.querySelectorAll('.tile').forEach((t) => t.addEventListener('click', () => open(t.dataset.gift)));
  document.getElementById('accept').addEventListener('click', accept);
  document.getElementById('decline').addEventListener('click', decline);
  document.getElementById('other-gift').addEventListener('click', () => {
    hangUp();
    open(current === 'a' ? 'b' : 'a');
  });
  document.getElementById('thanks').addEventListener('click', () => { hangUp(); app.go('feed'); });
}

// The character's face with its accessory, as one reusable unit.
const mug = (g) => `<div class="mug"><img class="face" src="assets/emoji/${g.face}.webp" alt="${g.name}"><img class="acc acc-${g.acc}" src="assets/emoji/${g.acc}.webp" alt=""></div>`;

async function open(key) {
  const tile = document.querySelector(`.tile[data-gift="${key}"]`);
  if (!opened.has(key)) {
    tile.classList.remove('tempt');
    tile.classList.add('shaking');
    sfx.squeak(); buzz([20, 30, 20]);
    await new Promise((r) => setTimeout(r, 900));
    tile.classList.remove('shaking');
    tile.classList.add('opened');
    opened.add(key);
  }
  incoming(key);
}

function incoming(key) {
  current = key; declines = 0;
  const g = GIFTS[key];
  const call = document.getElementById('call');
  call.style.setProperty('--tint', g.tint);
  document.getElementById('call-avatar').innerHTML = mug(g);
  document.getElementById('call-name').textContent = g.name;
  document.getElementById('call-sub').textContent = `Gift ${key.toUpperCase()} is calling…`;
  document.getElementById('call-toast').textContent = '';
  document.getElementById('ring').hidden = false;
  document.getElementById('video').hidden = true;
  call.hidden = false;
  call.style.animation = 'none'; void call.offsetWidth; call.style.animation = '';

  const ring = () => { sfx.ring(); buzz([400, 200, 400]); };
  ring();
  clearInterval(ringTimer);
  ringTimer = setInterval(ring, 2200);
}

function decline() {
  const g = GIFTS[current];
  const toast = document.getElementById('call-toast');
  toast.textContent = DECLINES[Math.min(declines, 1)].replace('%s', g.name);
  toast.classList.remove('show'); void toast.offsetWidth; toast.classList.add('show');
  const av = document.getElementById('call-avatar');
  av.classList.remove('nope'); void av.offsetWidth; av.classList.add('nope');
  sfx.error();
  if (++declines >= 2) setTimeout(accept, 1200);
}

function accept() {
  clearInterval(ringTimer);
  const g = GIFTS[current];
  sfx.connect(); buzz(30);

  document.getElementById('cam').innerHTML = `
    <div class="giver">
      <div class="disc"></div>
      ${mug(g)}
      <div class="bunch">
        ${g.stems.map((f, i) => `<img class="stem" src="assets/emoji/${f}.webp" alt="" style="--r:${FAN[i]}deg">`).join('')}
        <img class="tie" src="assets/emoji/ribbon.webp" alt="">
      </div>
    </div>`;
  const other = current === 'a' ? 'b' : 'a';
  const otherBtn = document.getElementById('other-gift');
  otherBtn.hidden = opened.has(other);
  otherBtn.textContent = `Open Gift ${other.toUpperCase()}`;
  document.getElementById('call-done').style.gridTemplateColumns = otherBtn.hidden ? '1fr' : '';
  document.getElementById('call-done').classList.remove('show');

  document.getElementById('ring').hidden = true;
  document.getElementById('video').hidden = false;

  // Call timer.
  const t0 = Date.now(), timer = document.getElementById('call-timer');
  const tick = () => { const s = Math.floor((Date.now() - t0) / 1000); timer.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  tick(); clearInterval(clockTimer); clockTimer = setInterval(tick, 1000);

  // Subtitles, one line at a time; the buttons appear after the second line.
  const sub = document.getElementById('subtitle');
  lineTimers.forEach(clearTimeout); lineTimers = [];
  sub.textContent = '';
  g.lines.forEach((line, i) => lineTimers.push(setTimeout(() => {
    sub.innerHTML = `<b>${g.name}</b> ${line}`;
    sub.classList.remove('show'); void sub.offsetWidth; sub.classList.add('show');
    if (i === 1) { sfx.chime(); document.getElementById('call-done').classList.add('show'); }
  }, 900 + i * 2600)));

  document.getElementById('gifts-hint').textContent =
    opened.size === 2 ? 'Both opened. Greedy. I like it.' : 'Aren’t you curious about the other one?';
  const otherTile = document.querySelector(`.tile[data-gift="${other}"]`);
  if (!opened.has(other)) otherTile.classList.add('tempt');
}

function hangUp() {
  clearInterval(ringTimer); clearInterval(clockTimer);
  lineTimers.forEach(clearTimeout);
  sfx.hangup();
  document.getElementById('call').hidden = true;
}
