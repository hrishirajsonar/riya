// Screen 4: Gift A vs Gift B. Each opens a sheet where a named character
// offers a hand-tied bunch of flowers toward the viewer. She can open both.
import { sfx, buzz } from '../audio.js';

const GIFTS = {
  a: {
    name: 'Mango',
    face: 'monkey_face',
    tint: '#ffe7b8',
    stems: ['sunflower', 'rose', 'sunflower'],
    caption: '<b>Mango</b> picked these himself. Sunflowers because you’re sunshine. Roses because… well.',
  },
  b: {
    name: 'Bun-bun',
    face: 'rabbit_face',
    tint: '#ffd9e6',
    stems: ['tulip', 'cherry_blossom', 'tulip'],
    caption: '<b>Bun-bun</b> brought tulips and blossoms. She won’t say who sent her. <span class="muted">(It was Hrishi.)</span>',
  },
};
// Three stems fanned from one point, so they read as a single tied bunch.
const FAN = [-24, 0, 24];

let app;
const opened = new Set();

export function init(a) {
  app = a;
  document.querySelectorAll('.tile').forEach((t) =>
    t.addEventListener('click', () => open(t.dataset.gift)));
  document.getElementById('other-gift').addEventListener('click', () => {
    const next = opened.has('a') ? 'b' : 'a';
    document.getElementById('reveal').hidden = true;
    open(next);
  });
  document.getElementById('thanks').addEventListener('click', () => app.go('feed'));
}

async function open(key) {
  const tile = document.querySelector(`.tile[data-gift="${key}"]`);
  if (!opened.has(key)) {
    tile.classList.remove('tempt');
    tile.classList.add('shaking');
    sfx.squeak(); buzz([20, 30, 20]);
    await new Promise((r) => setTimeout(r, 900));
    tile.classList.remove('shaking');
    tile.classList.add('opened');
    sfx.pop(); sfx.whoosh();
    opened.add(key);
  }
  showReveal(key);
}

function showReveal(key) {
  const g = GIFTS[key];
  const other = key === 'a' ? 'b' : 'a';

  document.getElementById('reveal-label').textContent = `Gift ${key.toUpperCase()}`;
  const giver = document.getElementById('giver');
  giver.style.setProperty('--tint', g.tint);
  giver.innerHTML = `
    <div class="disc"></div>
    <img class="face" src="assets/emoji/${g.face}.webp" alt="${g.name}">
    <div class="bunch">
      ${g.stems.map((f, i) => `<img class="stem" src="assets/emoji/${f}.webp" alt="" style="--r:${FAN[i]}deg">`).join('')}
      <img class="tie" src="assets/emoji/ribbon.webp" alt="">
    </div>
    <span class="name">${g.name}</span>`;
  document.getElementById('reveal-cap').innerHTML = g.caption;

  const otherBtn = document.getElementById('other-gift');
  otherBtn.hidden = opened.has(other);
  otherBtn.textContent = `Open Gift ${other.toUpperCase()}`;
  document.querySelector('#reveal .btn-row').style.gridTemplateColumns = otherBtn.hidden ? '1fr' : '';

  const reveal = document.getElementById('reveal');
  reveal.hidden = false;
  reveal.style.animation = 'none'; void reveal.offsetWidth; reveal.style.animation = '';
  setTimeout(() => { sfx.chime(); buzz(30); }, 700);

  // Back on the tiles, the unopened gift rattles to tempt her.
  document.getElementById('gifts-hint').textContent =
    opened.size === 2 ? 'Both opened. Greedy. I like it.' : 'Aren’t you curious about the other one?';
  const otherTile = document.querySelector(`.tile[data-gift="${other}"]`);
  if (!opened.has(other)) otherTile.classList.add('tempt');
}
