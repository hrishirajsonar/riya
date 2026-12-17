// Screen 5: "One gift was never enough. There are so many more."
//
// Design: gifts are quiet, compact, light rows (the texture). Notes from
// Hrishi break every pattern at once: full size, dark, a different typeface,
// a red seal, extra space around them. The eye finds the odd one out before
// it has to look (the isolation effect). Nothing announces a note in
// advance: no countdown, no rising sound. Finding one is the reward.
// A feed of 1,000 cards that ends on the moon note, built procedurally from a small bundled art set:
//   ~48 animals × ~46 gifts × ~37 names × ~26 caption templates
// → millions of combinations, zero network requests after load.
//
// Performance: cards are appended 8 at a time when a sentinel near the
// bottom becomes visible (IntersectionObserver), and `content-visibility:auto`
// in CSS lets the browser skip rendering cards that are off-screen.
import confetti from '../../vendor/confetti.js';
import { MILESTONES } from '../config.js';
import { sfx, buzz, loopSong, feedSfx } from '../audio.js';

const ANIMALS = Object.entries({
  rabbit_face: 'bunny', cow_face: 'cow', baby_chick: 'chick', dog_face: 'puppy', cat_face: 'kitten',
  panda: 'panda', monkey_face: 'monkey', pig_face: 'piglet', hamster: 'hamster', fox: 'fox', bear: 'bear',
  koala: 'koala', tiger_face: 'tiger', lion: 'lion', frog: 'frog', penguin: 'penguin', owl: 'owl', duck: 'duck',
  unicorn: 'unicorn', hedgehog: 'hedgehog', otter: 'otter', sloth: 'sloth', llama: 'llama', elephant: 'elephant',
  mouse_face: 'mouse', turtle: 'turtle', dolphin: 'dolphin', hippopotamus: 'hippo', giraffe: 'giraffe',
  goat: 'goat', ewe: 'sheep', raccoon: 'raccoon', seal: 'seal', polar_bear: 'polar bear', beaver: 'beaver',
  chipmunk: 'chipmunk', deer: 'deer', kangaroo: 'kangaroo', parrot: 'parrot', flamingo: 'flamingo',
  peacock: 'peacock', swan: 'swan', octopus: 'octopus', snail: 'snail', honeybee: 'bee', lady_beetle: 'ladybug',
  butterfly: 'butterfly', hatching_chick: 'baby chick', dove: 'dove',
});
const GIFTS = Object.entries({
  sunflower: 'sunflowers', rose: 'a rose', tulip: 'tulips', blossom: 'a blossom', cherry_blossom: 'cherry blossoms',
  hibiscus: 'a hibiscus', bouquet: 'a whole bouquet', hyacinth: 'hyacinths', lotus: 'a lotus',
  wrapped_gift: 'a mystery present', birthday_cake: 'cake', balloon: 'a balloon', teddy_bear: 'a teddy',
  shortcake: 'strawberry shortcake', doughnut: 'a donut', cookie: 'cookies', chocolate_bar: 'chocolate',
  lollipop: 'a lollipop', soft_ice_cream: 'ice cream', cupcake: 'a cupcake', bubble_tea: 'bubble tea',
  hot_beverage: 'coffee', love_letter: 'a letter', strawberry: 'strawberries', cherries: 'cherries',
  croissant: 'a croissant', pizza: 'paneer pizza', fortune_cookie: 'a fortune cookie', waffle: 'waffles',
  candy: 'candy', mango: 'a mango', peach: 'a peach', popcorn: 'popcorn', ribbon: 'a bow', kite: 'a kite',
  rainbow: 'a rainbow', four_leaf_clover: 'good luck', musical_notes: 'a song', magic_wand: 'a magic wand',
  crystal_ball: 'a great year (foreseen)', mirror_ball: 'a disco ball', party_popper: 'confetti',
  heart_with_ribbon: 'a heart', bento_box: 'a veg bento box', ice_cream: 'more ice cream',
});
const LEGENDARY = Object.entries({
  crown: 'a crown', gem_stone: 'a diamond', trophy: 'a trophy', money_bag: 'the lottery money', admission_tickets: 'two tickets to anywhere',
});
const NAMES = ['Mochi', 'Biscuit', 'Pickle', 'Noodle', 'Waffles', 'Peanut', 'Momo', 'Bubbles', 'Sir Fluffington',
  'Chutney', 'Paneer', 'Ladoo', 'Jalebi', 'Pudding', 'Toffee', 'Pebble', 'Tofu', 'Kaju', 'Muffin', 'Sprout',
  'Dumpling', 'Gulab', 'Barfi', 'Cupcake', 'Pistachio', 'Marshmallow', 'Professor Snuggles', 'Captain Wiggles',
  'Lady Fluff', 'Coco', 'Bean', 'Pancake', 'Butterscotch', 'Rasmalai', 'Samosa', 'Jellybean', 'Kulfi'];
const MONTHS = ['January', 'March', 'June', 'last Tuesday', 'the Jurassic period', 'breakfast', 'forever'];
// Soft tints for the disc behind each animal: variety without breaking the white-card system.
const TINTS = ['#fde2e4', '#e2ecfb', '#e3f3e6', '#fcefd3', '#ebe5fb', '#fbe6d9', '#dcf2ee', '#f6e4f3'];

// The last gift number: the feed ends on the note after it.
const LAST_GIFT = Math.max(...MILESTONES.map((m) => m.at));
const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const cap = (s) => s[0].toUpperCase() + s.slice(1);
// "an owl", "a puppy"; "butterflies", "mice", "sheep"
const an = (w) => (/^(?!uni)[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
const IRREGULAR = { mouse: 'mice', sheep: 'sheep', deer: 'deer', octopus: 'octopuses', fox: 'foxes', 'baby chick': 'baby chicks' };
const plural = (w) => IRREGULAR[w] || (/[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's');

// Caption templates: (name, animal, gift, card number) → HTML
const T = [
  (n, a, g) => `<b>${n}</b> the ${a} brought you ${g}.`,
  (n, a, g) => `<b>${n}</b> the ${a} walked ${r(3, 900)} km to bring you ${g}.`,
  (n, a, g) => `This ${a} sold its favourite rock to afford ${g}.`,
  (n, a, g) => `<b>${n}</b> says ${g} is “from all of us”. It is only from ${n}.`,
  (n, a, g) => `${cap(g)}. Signed, dated and reviewed by <b>${n}</b> the ${a}.`,
  (n, a, g) => `<b>${n}</b> the ${a} put on goggles to deliver ${g}. Did not look as good as you do in them.`,
  (n, a, g) => `${cap(g)} from <b>${n}</b>, who just wants you to have a calm shift for once.`,
  (n, a, g) => `${cap(an(a))} named <b>${n}</b> rehearsed handing you ${g} for ${r(2, 40)} hours.`,
  (n, a) => `<b>${n}</b> the ${a} says happy birthday and also that you look great today.`,
  (n, a, g) => `Delivery for Riya: ${g}. Courier: one (1) ${a}.`,
  (n, a, g) => `<b>${n}</b> searched the whole lab for ${g}, then remembered only Riya knows where everything is.`,
  (n, a, g) => `${cap(g)}, hand-picked by a very nervous ${a}.`,
  (n, a, g) => `<b>${n}</b> tried to wrap ${g}. ${n} does not have thumbs.`,
  (n, a, g) => `The ${a} union voted unanimously: Riya gets ${g}.`,
  (n, a, g) => `<b>${n}</b> the ${a} is not leaving until you accept ${g}.`,
  (n, a, g) => `${cap(g)} from ${an(a)} who’s been waiting since ${pick(MONTHS)}.`,
  (n, a, g) => `<b>${n}</b> heard it was your birthday and panic-bought ${g}.`,
  (n, a, g) => `${cap(g)}. No reason. Okay, one reason: it’s your birthday.`,
  (n, a) => `This ${a} would fight for you. It has never fought before.`,
  (n, a) => `<b>${n}</b> the ${a} is ${r(97, 100)}% sure you’re the best person in the building.`,
  (n, a, g, i) => `Gift #${i}: ${g}.${i < LAST_GIFT ? ` Gift #${i + 1} is already on its way.` : ''}`,
  (n, a, g) => `<b>${n}</b> brought ${g} and a speech. You were spared the speech.`,
  (n, a, g) => `${cap(an(a))} carried ${g} up ${r(4, 60)} flights of stairs for you.`,
  (n, a) => `<b>${n}</b> the ${a} rates your birthday ${r(11, 15)}/10.`,
  (n, a, g) => `${cap(g)} from <b>${n}</b>, who is still recovering from meeting you.`,
  (n, a, g) => `Legally, this ${a} has to give you ${g}. Emotionally, it wanted to.`,
  (n, a, g) => `<b>${n}</b> heard you love to fight, so ${n} brought ${g} as a peace offering.`,
  (n, a, g, i) => `Riya fact #${i}: ${plural(a)} think you’re iconic. Evidence: ${g}.`,
  (n, a, g) => `<b>${n}</b> the ${a} misses you already, and you haven’t even left. Here’s ${g}.`,
];

// A "bag" deals items in shuffled order and refills when empty, so
// variety is even and the same animal never appears twice in a row.
function bag(items) {
  let pool = [];
  return () => {
    if (!pool.length) pool = [...items].sort(() => Math.random() - 0.5);
    return pool.pop();
  };
}
const nextAnimal = bag(ANIMALS), nextGift = bag(GIFTS), nextName = bag(NAMES), nextT = bag(T), nextTint = bag(TINTS);

let app, screen, feedEl, count = 0, shown = 0, raf = 0, settle = 0, seenObs, moreObs, song = null;
// Notes that follow each gift number (gift 100 has two).
const notesAfter = new Map();
MILESTONES.forEach((m) => notesAfter.set(m.at, [...(notesAfter.get(m.at) || []), m]));
const HOME_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 10.5 12 3.5l8.5 7M6 9v10.5h4.5V14h3v5.5H18V9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// Back to the very start (the clearance portal), fresh.
function goHome() {
  sfx.whoosh();
  setTimeout(() => { location.href = location.pathname + (app.preview ? '?preview=1' : ''); }, 250);
}

export function init(a) {
  app = a;
  screen = document.getElementById('s-feed');
  feedEl = document.getElementById('feed');

  // Cards come alive (sound, animation) when half-visible.
  seenObs = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target;
      el.classList.add('seen');
      seenObs.unobserve(el);
      clearTimeout(settle); settle = setTimeout(schedule, 650);
      cue(el);
    }
  }, { root: screen, threshold: 0.45 });

  // Load more when the sentinel comes within ~1.5 screens of view.
  moreObs = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting || ended) return;
    addCards(10);
    // Gift rows are short: if the end is still in range, look again.
    const end = entries[0].target;
    moreObs.unobserve(end); requestAnimationFrame(() => moreObs.observe(end));
  }, { root: screen, rootMargin: '0px 0px 1200px 0px' });

  feedEl.addEventListener('click', onCardTap);

  // The counter pill doubles as the way home: tap it and it asks "Go home?"
  // in place. A second, deliberate tap is needed, so a stray touch never
  // throws away her place at gift 600. It closes by itself after 4 seconds.
  const pill = document.getElementById('claimed');
  let closeAsk = 0;
  const ask = (on) => {
    pill.classList.toggle('asking', on);
    document.getElementById('count-btn').setAttribute('aria-expanded', on);
    clearTimeout(closeAsk);
    if (on) closeAsk = setTimeout(() => ask(false), 4000);
  };
  document.getElementById('count-btn').addEventListener('click', () => { sfx.tap(); ask(true); });
  document.getElementById('home-no').addEventListener('click', () => { sfx.tap(); ask(false); });
  document.getElementById('home-yes').addEventListener('click', goHome);
  // Re-check while scrolling, when scrolling stops, and once arriving cards have slid into place.
  screen.addEventListener('scroll', schedule, { passive: true });
  screen.addEventListener('scrollend', schedule);
}

export function enter() {
  // The opener depends on what she did: opened one gift, or both.
  const both = app.giftsOpened === 2;
  document.getElementById('twist-1').innerHTML = both ? 'Two gifts were never&nbsp;enough.' : 'One gift was never&nbsp;enough.';
  if (count === 0) {
    // Preview only: &at=995 starts the feed near gift 995, to check the deep notes.
    const at = app.preview && +new URLSearchParams(location.search).get('at');
    if (at > 1) count = at - 1; // the next gift is number `at`
    addCards(10);
    moreObs.observe(document.getElementById('sentinel'));
    // Happy Birthday plays softly on repeat, starting after the opener.
    setTimeout(() => { song = loopSong(() => screen.classList.contains('active')); }, 2600);
  }
}

// Sound and touch for each card as it arrives: a mix, not a pile-up.
function cue(el) {
  const c = el.classList;
  if (c.contains('last')) { song?.stop(); setTimeout(feedSfx.last, 900); buzz([30, 80, 30]); return; }
  if (c.contains('finale')) { song?.duck(3.5); celebrate(); return; }
  if (c.contains('aside')) { song?.duck(1.4); ({ 150: feedSfx.sly, 500: feedSfx.deadpan }[el.dataset.note] || feedSfx.huh)(); buzz(40); return; }
  if (c.contains('note') || c.contains('golden')) { song?.duck(2); feedSfx.note(); buzz([20, 40, 20]); return; }
  if (c.contains('legendary')) { song?.duck(1.2); sfx.success(); buzz([20, 40, 20]); return; }
  if (c.contains('rare')) { sfx.coin(); return; }
  feedSfx.step();
}

// The counter shows the gift number of the card in the middle of the screen
// (a note shows the gift just before it), so it always matches the
// "Gift 237" tag she is looking at. It is read at most
// once per frame while scrolling, and only touches the page when it changes.
const schedule = () => { if (!raf) raf = requestAnimationFrame(syncCounter); };
function syncCounter() {
  raf = 0;
  const el = document.elementFromPoint(innerWidth / 2, innerHeight * 0.55)?.closest('#feed .card');
  let n = el ? +el.dataset.i : shown;
  if (!el && feedEl.getBoundingClientRect().top > innerHeight * 0.55) n = 0; // still on the opener
  if (n === shown) return;
  const up = n > shown;
  shown = n;
  document.getElementById('claimed').classList.toggle('waiting', n === 0); // no "0 gifts" on the opener
  document.getElementById('claimed-n').textContent = n;
  document.getElementById('claimed-word').textContent = n === 1 ? 'gift' : 'gifts';
  if (up) { const box = document.getElementById('claimed'); box.classList.remove('bump'); void box.offsetWidth; box.classList.add('bump'); }
}

// The feed ends with the last note (the moon, after gift 1000): nothing after it.
const END = LAST_GIFT;
let ended = false;

// Gifts are numbered 1, 2, 3…; notes slot in after their gift without taking a number.
function addCards(n) {
  const frag = document.createDocumentFragment();
  const add = (el) => { el.dataset.i = count; seenObs.observe(el); frag.append(el); };
  for (let k = 0; k < n && !ended; k++) {
    count++;
    add(giftCard(count));
    (notesAfter.get(count) || []).forEach((m) => { const el = noteCard(m); el.dataset.note = m.at; add(el); });
    if (count >= END) ended = true;
  }
  feedEl.append(frag);
  if (ended) { moreObs.disconnect(); feedEl.classList.add('ended'); }
}

function giftCard(i) {
  const roll = Math.random();
  const tier = i > 3 && roll < 1 / 60 ? 'legendary' : i > 3 && roll < 1 / 10 ? 'rare' : 'common';
  const [aFile, aName] = nextAnimal();
  const [gFile, gName] = tier === 'legendary' ? pick(LEGENDARY) : nextGift();
  const name = nextName();
  let caption = nextT()(name, aName, gName, i);
  if (tier === 'legendary') caption = `Legendary drop. <b>${name}</b> the ${aName} brought ${gName}. This happens to 1 in 60 people. Well, 1 person.`;

  const el = document.createElement('article');
  el.className = `card gift ${tier}`;
  el.style.setProperty('--tint', nextTint());
  el.innerHTML = `
    <div class="card-art">
      <img class="a" src="assets/emoji/${aFile}.webp" alt="${aName}" loading="lazy">
      <img class="g" src="assets/emoji/${gFile}.webp" alt="" loading="lazy">
    </div>
    <div class="card-body">
      <span class="tag">Gift ${i}${tier === 'common' ? '' : tier === 'rare' ? ' · Rare' : ' · Legendary'}</span>
      <p class="card-cap">${caption}</p>
    </div>`;
  return el;
}

function noteCard(m) {
  const el = document.createElement('article');
  el.className = `card ${m.style}${m.finale ? ' finale' : ''}`;
  el.innerHTML = `
    <span class="seal">${m.label || (m.style === 'golden' ? 'Golden card' : 'A note from Hrishi')}</span>
    <img src="assets/emoji/${m.emoji}.webp" alt="">
    <h3>${m.title}</h3>
    ${m.body ? `<p>${m.body}</p>` : ''}
    ${m.small ? `<small>${m.small}</small>` : ''}
    <button class="note-home" data-home>${HOME_ICON}<span>${m.home || 'Go home'}</span></button>`;
  return el;
}

function onCardTap(e) {
  if (e.target.closest('[data-home]')) { goHome(); return; }
  const card = e.target.closest('.card');
  if (!card) return;
  card.querySelector('.love')?.remove();
  const heart = document.createElement('img');
  heart.className = 'love'; heart.src = 'assets/emoji/red_heart.webp'; heart.alt = '';
  card.append(heart);
  setTimeout(() => heart.remove(), 800);
  sfx.pop(); buzz(10);
}

// Gift 100: the fanfare and a confetti burst.
function celebrate() {
  sfx.popper(); sfx.brass(); buzz([80, 50, 200]);
  const colors = ['#e2231a', '#e7a52f', '#ffb3d9', '#8fc9ff', '#7fd6a8'];
  confetti({ particleCount: 200, spread: 120, origin: { y: 0.6 }, colors });
  setTimeout(() => confetti({ particleCount: 100, spread: 160, origin: { y: 0.3 }, shapes: ['star'], colors: ['#e7a52f', '#f5c86a'] }), 600);
}
