// Screen 5: "Okay I lied, there are unlimited gifts."
// An endless feed built procedurally from a small bundled art set:
//   ~48 animals × ~46 gifts × ~37 names × ~26 caption templates
// → millions of combinations, zero network requests after load.
//
// Performance: cards are appended 8 at a time when a sentinel near the
// bottom becomes visible (IntersectionObserver), and `content-visibility:auto`
// in CSS lets the browser skip rendering cards that are off-screen.
import confetti from '../../vendor/confetti.js';
import { MILESTONES, TICKET } from '../config.js';
import { sfx, buzz } from '../audio.js';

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
const BGS = ['#ffe3ec', '#e3f4ff', '#e6fbe8', '#fff3d6', '#efe6ff', '#ffe9dc', '#dff8f3', '#fdf0ff', '#f1f7d8', '#ffeef0'];

const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const cap = (s) => s[0].toUpperCase() + s.slice(1);

// Caption templates: (name, animal, gift, card number) → HTML
const T = [
  (n, a, g) => `<b>${n}</b> the ${a} brought you ${g}.`,
  (n, a, g) => `<b>${n}</b> the ${a} walked ${r(3, 900)} km to bring you ${g}.`,
  (n, a, g) => `This ${a} sold its favourite rock to afford ${g}.`,
  (n, a, g) => `<b>${n}</b> says ${g} is “from all of us”. It is only from ${n}.`,
  (n, a, g) => `A ${a} named <b>${n}</b> rehearsed handing you ${g} for ${r(2, 40)} hours.`,
  (n, a) => `<b>${n}</b> the ${a} says happy birthday and also that you look great today.`,
  (n, a, g) => `Delivery for Riya: ${g}. Courier: one (1) ${a}.`,
  (n, a, g) => `<b>${n}</b> heard you don’t eat ${a}s. ${cap(g)} is the thank-you.`,
  (n, a, g) => `${cap(g)}, hand-picked by a very nervous ${a}.`,
  (n, a, g) => `<b>${n}</b> tried to wrap ${g}. ${n} does not have thumbs.`,
  (n, a, g) => `The ${a} union voted unanimously: Riya gets ${g}.`,
  (n, a, g) => `<b>${n}</b> the ${a} is not leaving until you accept ${g}.`,
  (n, a, g) => `${cap(g)} from a ${a} who’s been waiting since ${pick(MONTHS)}.`,
  (n, a, g) => `<b>${n}</b> heard it was your birthday and panic-bought ${g}.`,
  (n, a, g) => `${cap(g)}. No reason. Okay, one reason: it’s your birthday.`,
  (n, a) => `This ${a} would fight for you. It has never fought before.`,
  (n, a) => `<b>${n}</b> the ${a} is ${r(97, 100)}% sure you’re the best person in the building.`,
  (n, a, g, i) => `Gift #${i}: ${g}. Gift #${i + 1} is already on its way.`,
  (n, a, g) => `<b>${n}</b> brought ${g} and a speech. You were spared the speech.`,
  (n, a, g) => `A ${a} carried ${g} up ${r(4, 60)} flights of stairs for you.`,
  (n, a) => `<b>${n}</b> the ${a} rates your birthday ${r(11, 15)}/10.`,
  (n, a, g) => `${cap(g)} from <b>${n}</b>, who is still recovering from meeting you.`,
  (n, a, g) => `Legally, this ${a} has to give you ${g}. Emotionally, it wanted to.`,
  (n, a, g) => `<b>${n}</b> heard you love to fight, so ${n} brought ${g} as a peace offering.`,
  (n, a, g, i) => `Riya fact #${i}: ${a}s think you’re iconic. Evidence: ${g}.`,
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
const nextAnimal = bag(ANIMALS), nextGift = bag(GIFTS), nextName = bag(NAMES), nextT = bag(T), nextBg = bag(BGS);

let screen, feedEl, count = 0, claimed = 0, seenObs, moreObs;
const milestones = new Map(MILESTONES.map((m) => [m.at, m]));

export function init() {
  screen = document.getElementById('s-feed');
  feedEl = document.getElementById('feed');

  // Fade cards in + count them as "claimed" when half-visible.
  seenObs = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('seen');
      seenObs.unobserve(e.target);
      bumpCounter();
      if (e.target.classList.contains('golden') || e.target.classList.contains('legendary')) {
        sfx.success(); buzz([20, 40, 20]);
      } else if (e.target.classList.contains('rare')) sfx.coin();
    }
  }, { root: screen, threshold: 0.45 });

  // Load more when the sentinel comes within ~1.5 screens of view.
  moreObs = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) addCards(8);
  }, { root: screen, rootMargin: '0px 0px 1200px 0px' });

  feedEl.addEventListener('click', onCardTap);
}

export function enter() {
  if (count === 0) {
    addCards(8);
    moreObs.observe(document.getElementById('sentinel'));
  }
}

function bumpCounter() {
  claimed++;
  const box = document.getElementById('claimed');
  document.getElementById('claimed-n').textContent = claimed;
  box.classList.remove('bump'); void box.offsetWidth; box.classList.add('bump');
}

function addCards(n) {
  const frag = document.createDocumentFragment();
  for (let k = 0; k < n; k++) {
    count++;
    const m = milestones.get(count);
    const el = m ? milestoneCard(m) : giftCard(count);
    seenObs.observe(el);
    frag.append(el);
  }
  feedEl.append(frag);
}

function giftCard(i) {
  const roll = Math.random();
  const tier = i > 3 && roll < 1 / 60 ? 'legendary' : i > 3 && roll < 1 / 10 ? 'rare' : 'common';
  const [aFile, aName] = nextAnimal();
  const [gFile, gName] = tier === 'legendary' ? pick(LEGENDARY) : nextGift();
  const second = Math.random() < 0.55 ? nextGift()[0] : null;
  const name = nextName();
  let caption = nextT()(name, aName, gName, i);
  if (tier === 'legendary') caption = `🏆 LEGENDARY DROP. <b>${name}</b> the ${aName} brought ${gName}. This happens to 1 in 60 people. Well, 1 person.`;

  const el = document.createElement('article');
  el.className = `card ${tier}`;
  el.style.setProperty('--bg', nextBg());
  el.innerHTML = `
    <div class="card-top"><span>Gift #${String(i).padStart(3, '0')}</span><span>${tier === 'common' ? 'for Riya' : tier === 'rare' ? '✨ rare' : '🌈 legendary'}</span></div>
    <div class="card-art">
      <img class="a" src="assets/emoji/${aFile}.webp" alt="${aName}" loading="lazy">
      <img class="g g1" src="assets/emoji/${gFile}.webp" alt="" loading="lazy">
      ${second ? `<img class="g g2" src="assets/emoji/${second}.webp" alt="" loading="lazy">` : ''}
    </div>
    <p class="card-cap">${caption}</p>`;
  return el;
}

function milestoneCard(m) {
  const el = document.createElement('article');
  if (m.style === 'ticket') return ticketCard(el);
  el.className = `card ${m.style}`;
  el.innerHTML = `
    <div class="card-top"><span>${m.style === 'golden' ? '★ golden card ★' : 'a note'}</span></div>
    <img src="assets/emoji/${m.emoji}.webp" alt="">
    <h3>${m.title}</h3>
    <p>${m.body}</p>
    ${m.small ? `<small>${m.small}</small>` : ''}`;
  return el;
}

function ticketCard(el) {
  el.className = 'card ticket';
  el.innerHTML = `
    <div class="ticket-body">
      <p class="ticket-head">${TICKET.headline}</p>
      <p class="ticket-label">Prize</p>
      <p class="ticket-prize">${TICKET.prize}</p>
      <div class="ticket-perf"></div>
      <ul class="ticket-fine">${TICKET.fineprint.map((f) => `<li>${f}</li>`).join('')}</ul>
      <button class="btn btn-primary ticket-btn" data-claim>Claim prize</button>
      <div class="ticket-stamp">CLAIMED</div>
    </div>
    <p class="ticket-after">${TICKET.claimed}</p>`;
  return el;
}

function onCardTap(e) {
  const claim = e.target.closest('[data-claim]');
  if (claim) {
    const card = claim.closest('.card');
    if (card.classList.contains('claimed-ticket')) return;
    card.classList.add('claimed-ticket');
    claim.textContent = 'Claimed ✓';
    sfx.stamp(); sfx.success(); buzz([60, 40, 200]);
    confetti({ particleCount: 200, spread: 120, origin: { y: 0.6 }, colors: ['#ffd34d', '#ff7aa8', '#e2231a', '#ffffff'] });
    return;
  }
  const card = e.target.closest('.card');
  if (!card || card.classList.contains('ticket')) return;
  card.classList.remove('loved'); void card.offsetWidth; card.classList.add('loved');
  sfx.pop(); buzz(10);
}
