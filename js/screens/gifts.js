// Screen 4: Gift A vs Gift B. Whichever she picks, a character delivers it
// for Hrishi over a video call: Mango (cool, confident) or Bun-bun (sweet,
// a little cheeky). She's never met them, so they only talk about her and
// about who sent them.
//
// The call is a short script: a list of beats played in order.
//   { say, sound }   a line (caption + sound + bounce). Tap the video to skip ahead.
//   { flowers }      she taps "Take the flowers"; they fly into her window
//   { end }          show the end-of-call buttons
//
// Declining never works: the call keeps ringing until she answers herself.
import { sfx, buzz, animal } from '../audio.js';

const GIFTS = {
  a: {
    name: 'Mango',
    img: 'assets/img/mango.webp',
    bg: '#fdbd97',
    flowers: ['sunflower', 'rose', 'sunflower'],
    sound: (m) => animal.monkey(m),
    script: [
      { say: 'Riya! Happy birthday!', sound: 'happy' },
      { say: 'Okay, wow. The camera doesn’t do you justice.', sound: 'cool' },
      { say: 'I’m Mango. Hrishi sent me, with these.' },
      { say: 'Sunflowers, because you light up the lab. And a rose, because… well.' },
      { flowers: 'Take the flowers' },
      { say: 'Nice catch.', sound: 'happy' },
      { say: 'Between us? He’s one of the good ones. Don’t tell him I said that.', sound: 'cool' },
      { say: 'Have the best year, Riya. Mango out.', sound: 'happy' },
      { end: true },
    ],
  },
  b: {
    name: 'Bun-bun',
    img: 'assets/img/bun.webp',
    bg: '#f8b3ca',
    flowers: ['tulip', 'cherry_blossom', 'tulip'],
    sound: () => animal.giggle(),
    script: [
      { say: 'Good evening, Miss Riya. Happy birthday!', sound: true },
      { say: 'You look lovely today. Bunnies can tell.' },
      { say: 'I’m Bun-bun. Hrishi sent me, with these.' },
      { say: 'Tulips and a blossom. He said you’d like them.' },
      { flowers: 'Take the flowers' },
      { say: 'He was right.', sound: true },
      { say: 'Between us? He’s a sweetheart. Quietly. Don’t tell him I told you.' },
      { say: 'Have the best year, Riya. Hop to it.', sound: true },
      { end: true },
    ],
  },
};

// Declining just makes them more stubborn. It loops; it never answers for her.
const DECLINES = [
  '%s doesn’t take no for an answer.',
  'Still ringing.',
  '%s can do this all day.',
  'Riya. Pick up.',
  'Declining is not an option.',
  '%s is getting comfortable.',
];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let app;
const opened = new Set();
let current = null, declines = 0, ringTimer = null, clockTimer = null, run = 0, skip = null, hinted = false;

export function init(a) {
  app = a;
  document.querySelectorAll('.tile').forEach((t) => t.addEventListener('click', () => open(t.dataset.gift)));
  document.getElementById('accept').addEventListener('click', accept);
  document.getElementById('decline').addEventListener('click', decline);
  document.getElementById('other-gift').addEventListener('click', () => {
    hangUp();
    open(current === 'a' ? 'b' : 'a');
  });
  document.getElementById('thanks').addEventListener('click', () => { hangUp(); app.giftsOpened = opened.size; app.go('feed'); });
  // Tap anywhere on the video (not on a button) to skip to the next line.
  document.getElementById('video').addEventListener('click', (e) => {
    if (e.target.closest('button') || !skip) return;
    document.getElementById('skip-hint').classList.remove('show');
    skip();
  });
}

async function open(key) {
  const tile = document.querySelector(`.tile[data-gift="${key}"]`);
  if (!opened.has(key)) {
    tile.classList.remove('tempt');
    tile.classList.add('shaking');
    sfx.squeak(); buzz([20, 30, 20]);
    await wait(700);
    tile.classList.replace('shaking', 'popping');
    sfx.pop(); sfx.whoosh(); setTimeout(sfx.sparkle, 180);
    await wait(650);
    tile.classList.replace('popping', 'opened');
    opened.add(key);
  }
  incoming(key);
}

function incoming(key) {
  current = key; declines = 0;
  const g = GIFTS[key];
  const call = document.getElementById('call');
  call.style.setProperty('--tint', g.bg);
  document.getElementById('call-avatar').innerHTML = `<img src="${g.img}" alt="${g.name}">`;
  document.getElementById('call-name').textContent = g.name;
  document.getElementById('call-sub').textContent = `Gift ${key.toUpperCase()} is calling…`;
  const toast = document.getElementById('call-toast');
  toast.textContent = ''; toast.classList.remove('show');
  document.getElementById('decline').style.setProperty('--s', 1);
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
  toast.textContent = DECLINES[declines % DECLINES.length].replace('%s', g.name);
  toast.classList.remove('show'); void toast.offsetWidth; toast.classList.add('show');
  const av = document.getElementById('call-avatar');
  av.classList.remove('nope'); void av.offsetWidth; av.classList.add('nope');
  sfx.error(); buzz([200, 80, 200, 80, 400]);
  g.sound(current === 'a' ? 'cool' : undefined);
  declines++;
  // The decline button gets a little smaller every time. Accept keeps bouncing.
  document.getElementById('decline').style.setProperty('--s', Math.max(0.6, 1 - declines * 0.08));
}

function accept() {
  clearInterval(ringTimer);
  const key = current, g = GIFTS[key], other = key === 'a' ? 'b' : 'a';
  sfx.connect(); buzz(30);

  const cam = document.getElementById('cam');
  cam.innerHTML = `<img class="caller" id="caller" src="${g.img}" alt="${g.name}">`;
  document.getElementById('hud-av').src = g.img;
  document.getElementById('hud-name').textContent = g.name;
  document.getElementById('pip-flowers').innerHTML = '';
  document.getElementById('pip').classList.remove('has-flowers');

  const otherBtn = document.getElementById('other-gift');
  otherBtn.hidden = opened.has(other);
  otherBtn.textContent = `Open Gift ${other.toUpperCase()}`;
  document.getElementById('call-done').style.gridTemplateColumns = otherBtn.hidden ? '1fr' : '';
  document.getElementById('call-done').classList.remove('show');
  document.getElementById('subtitle').innerHTML = '';
  document.getElementById('choices').innerHTML = '';

  document.getElementById('ring').hidden = true;
  document.getElementById('video').hidden = false;

  const t0 = Date.now(), timer = document.getElementById('call-timer');
  const tick = () => { const s = Math.floor((Date.now() - t0) / 1000); timer.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  tick(); clearInterval(clockTimer); clockTimer = setInterval(tick, 1000);

  const token = ++run;
  wait(700).then(() => play(g, g.script, token));
  if (!hinted) {
    hinted = true;
    const hint = document.getElementById('skip-hint');
    setTimeout(() => hint.classList.add('show'), 1400);
    setTimeout(() => hint.classList.remove('show'), 5200);
  }

  document.getElementById('gifts-hint').textContent =
    opened.size === 2 ? 'Both opened. Greedy. I like it.' : 'Aren’t you curious about the other one?';
  const otherTile = document.querySelector(`.tile[data-gift="${other}"]`);
  if (!opened.has(other)) otherTile.classList.add('tempt');
}

// Wait for `ms`, or until she taps the video.
function beat(ms) {
  return new Promise((resolve) => {
    const t = setTimeout(done, ms);
    function done() { clearTimeout(t); skip = null; resolve(); }
    skip = done;
  });
}

// Play the script. `token` stops it if she hangs up mid-call.
async function play(g, beats, token) {
  const alive = () => token === run;
  for (const b of beats) {
    if (!alive()) return;
    if (b.say) {
      say(g, b.say, b.sound);
      await beat(900 + b.say.length * 30);
    } else if (b.flowers) {
      await choose(b.flowers);
      if (!alive()) return;
      throwFlowers(g);
      await beat(1000);
    } else if (b.end) {
      sfx.chime();
      document.getElementById('call-done').classList.add('show');
    }
  }
}

function say(g, html, sound) {
  const sub = document.getElementById('subtitle');
  sub.innerHTML = `<b>${g.name}</b> ${html}`;
  sub.classList.remove('show'); void sub.offsetWidth; sub.classList.add('show');
  if (sound) g.sound(typeof sound === 'string' ? sound : undefined);
  const caller = document.getElementById('caller');
  caller.classList.remove('talk'); void caller.offsetWidth; caller.classList.add('talk');
}

// One button she has to tap; resolves when she does.
function choose(label) {
  const box = document.getElementById('choices');
  return new Promise((resolve) => {
    box.innerHTML = '';
    const b = document.createElement('button');
    b.className = 'reply-chip solo';
    b.textContent = label;
    b.addEventListener('click', () => { sfx.tap(); buzz(8); box.innerHTML = ''; resolve(); });
    box.append(b);
  });
}

// The flowers leave the caller and land in her own little window.
function throwFlowers(g) {
  sfx.swish(); buzz(15); setTimeout(sfx.sparkle, 650);
  const video = document.getElementById('video');
  const pip = document.getElementById('pip');
  const to = pip.getBoundingClientRect(), from = document.getElementById('caller').getBoundingClientRect();
  const box = video.getBoundingClientRect();
  g.flowers.forEach((f, i) => {
    const x0 = from.left - box.left + from.width * (0.3 + i * 0.15), y0 = from.top - box.top + from.height * 0.7;
    const x1 = to.left - box.left + 10 + i * 18, y1 = to.top - box.top + to.height - 44;
    const el = document.createElement('img');
    el.className = 'fly';
    el.src = `assets/emoji/${f}.webp`;
    el.style.left = `${x0}px`; el.style.top = `${y0}px`;
    el.style.setProperty('--dx', `${x1 - x0}px`);
    el.style.setProperty('--dy', `${y1 - y0}px`);
    el.style.animationDelay = `${i * 90}ms`;
    video.append(el);
    setTimeout(() => el.remove(), 1000 + i * 90);
  });
  setTimeout(() => {
    document.getElementById('pip-flowers').innerHTML =
      g.flowers.map((f, i) => `<img src="assets/emoji/${f}.webp" alt="" style="--r:${(i - 1) * 22}deg">`).join('');
    pip.classList.add('has-flowers');
    sfx.pop();
    if (g.name === 'Mango') animal.monkey('happy'); else animal.giggle();
  }, 950);
}

function hangUp() {
  run++; skip = null;
  clearInterval(ringTimer); clearInterval(clockTimer);
  sfx.hangup();
  document.getElementById('call').hidden = true;
}
