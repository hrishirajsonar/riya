// Screen 4: Gift A vs Gift B. Each gift "calls" her on video: Mango (cool,
// thinks he's charming) or Bun-bun (sweet, secretly cheeky, a bit possessive).
//
// The call is a tiny screenplay: a list of beats played in order.
//   { say, sound }          the character says a line (caption + sound + bounce)
//   { flowers }             she taps "Take the flowers"; they fly into her window
//   { ask: [[label, beats], …] }  she picks a reply; that branch plays
//   { end }                 show the end-of-call buttons
// Some lines depend on whether the other gift has already called.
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
    script: (otherCalled) => [
      { say: 'Riya. It’s Mango. …Yeah. <i>That</i> Mango.', sound: 'cool' },
      otherCalled
        ? { say: 'The bunny called first? Cute. Now meet the upgrade.', sound: 'cool' }
        : { say: 'Heard it’s your birthday. Figured you’d want to see this face.', sound: 'happy' },
      { say: 'Sunflowers, ’cause you’re sunshine. The rose is just a rose. Don’t read into it.' },
      { flowers: 'Take the flowers' },
      { say: 'Smooth, right? I practised.', sound: 'happy' },
      { say: 'Real question. Who’s your favourite: me, or the bunny?' },
      { ask: [
        ['You, obviously', [{ say: 'Knew it. Don’t tell the bunny.', sound: 'happy' }]],
        ['The bunny', [
          { say: 'Wow. Okay. I’m gonna need a minute.', sound: 'sad' },
          { say: '…Still happy birthday though.' },
        ]],
      ] },
      { say: 'Hrishi wanted to call himself. I said, “Bro. Let a professional handle this.”', sound: 'cool' },
      { say: 'Happy birthday, Riya. Mango out.', sound: 'happy' },
      { end: true },
    ],
  },
  b: {
    name: 'Bun-bun',
    img: 'assets/img/bun.webp',
    bg: '#f8b3ca',
    flowers: ['tulip', 'cherry_blossom', 'tulip'],
    sound: () => animal.giggle(),
    script: (otherCalled) => [
      { say: 'Good evening, Miss Riya. Bun-bun speaking.', sound: true },
      { say: 'Tulips and a blossom. Picked them myself. Well… supervised.' },
      otherCalled
        ? { say: 'I see the monkey called first. Sunglasses indoors. Tacky.' }
        : { say: 'If a monkey in sunglasses calls you later… don’t pick up.' },
      { flowers: 'Take the flowers' },
      { say: 'Careful. They’re delicate. Like me.', sound: true },
      { say: '<i>(whispers)</i> I’m not supposed to say who sent these… it was Hrishi.' },
      { say: 'Did that make you smile? Be honest.' },
      { ask: [
        ['A little', [{ say: 'I’ll tell him. Actually, no. He’ll get a big head.', sound: true }]],
        ['No', [{ say: 'Your cheeks say otherwise. Bunnies notice things.', sound: true }]],
      ] },
      { say: 'Happy birthday, Riya. Remember who called with a hat on.' },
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
let current = null, declines = 0, ringTimer = null, clockTimer = null, run = 0;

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

async function open(key) {
  const tile = document.querySelector(`.tile[data-gift="${key}"]`);
  if (!opened.has(key)) {
    tile.classList.remove('tempt');
    tile.classList.add('shaking');
    sfx.squeak(); buzz([20, 30, 20]);
    await wait(700);
    tile.classList.replace('shaking', 'popping');
    sfx.pop(); sfx.whoosh();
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

  // Whether the other character already called changes a line or two.
  const otherCalled = opened.has(other);
  const token = ++run;
  wait(900).then(() => play(g, g.script(otherCalled), token));

  document.getElementById('gifts-hint').textContent =
    opened.size === 2 ? 'Both opened. Greedy. I like it.' : 'Aren’t you curious about the other one?';
  const otherTile = document.querySelector(`.tile[data-gift="${other}"]`);
  if (!opened.has(other)) otherTile.classList.add('tempt');
}

// Play a list of beats. `token` stops it if she hangs up mid-call.
async function play(g, beats, token) {
  const alive = () => token === run;
  for (const beat of beats) {
    if (!alive()) return;
    if (beat.say) {
      say(g, beat.say, beat.sound);
      await wait(1300 + beat.say.replace(/<[^>]+>/g, '').length * 38);
    } else if (beat.flowers) {
      await choose([beat.flowers], alive);
      if (!alive()) return;
      throwFlowers(g);
      await wait(1100);
    } else if (beat.ask) {
      const i = await choose(beat.ask.map(([label]) => label), alive);
      if (!alive()) return;
      await play(g, beat.ask[i][1], token);
    } else if (beat.end) {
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

// Show reply chips; resolve with the index she taps. Her reply shows as a caption.
function choose(labels, alive) {
  const box = document.getElementById('choices');
  return new Promise((resolve) => {
    box.innerHTML = '';
    labels.forEach((label, i) => {
      const b = document.createElement('button');
      b.className = `reply-chip${labels.length === 1 ? ' solo' : ''}`;
      b.textContent = label;
      b.style.setProperty('--i', i);
      b.addEventListener('click', () => {
        sfx.tap(); buzz(8);
        box.innerHTML = '';
        if (alive() && labels.length > 1) {
          const me = document.getElementById('subtitle');
          me.innerHTML = `<b class="me">You</b> ${label}`;
          me.classList.remove('show'); void me.offsetWidth; me.classList.add('show');
          setTimeout(() => resolve(i), 900);
        } else resolve(i);
      });
      box.append(b);
    });
  });
}

// The flowers leave the caller and land in her own little window.
function throwFlowers(g) {
  sfx.swish(); buzz(15);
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
  run++;
  clearInterval(ringTimer); clearInterval(clockTimer);
  sfx.hangup();
  document.getElementById('call').hidden = true;
}
