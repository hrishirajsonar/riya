// Screen 4: Option A vs Option B. Each box opens to an animal pushing a
// bouquet toward the screen. She can open both; "Thank you" moves on to the twist.
import { sfx, buzz } from '../audio.js';

const GIFTS = {
  a: {
    who: 'monkey_face',
    flowers: ['sunflower', 'rose', 'sunflower'],
    caption: '<b>Mango</b> the monkey picked these himself. Sunflowers because you’re sunshine. Roses because… well.',
  },
  b: {
    who: 'rabbit_face',
    flowers: ['tulip', 'blossom', 'tulip'],
    caption: '<b>Bun-bun</b> brought tulips and blossoms. She won’t say who sent her. <span style="opacity:.6">(It was Hrishi.)</span>',
  },
};
// left %, top %, width %, rotation: three stems fanned out in front of the animal
const STEMS = [[6, 46, 40, -22], [31, 52, 42, 0], [56, 46, 40, 22]];

let app;
const opened = new Set();

export function init(a) {
  app = a;
  document.querySelectorAll('.gift').forEach((btn) =>
    btn.addEventListener('click', () => open(btn.dataset.gift)));
  document.getElementById('other-gift').addEventListener('click', () => {
    document.getElementById('reveal').hidden = true;
    open(opened.has('a') ? 'b' : 'a');
  });
  document.getElementById('thanks').addEventListener('click', () => app.go('feed'));
}

async function open(key) {
  const box = document.querySelector(`.gift-${key}`);
  if (!opened.has(key)) {
    box.classList.add('shaking');
    sfx.squeak(); buzz([20, 30, 20]);
    await new Promise((r) => setTimeout(r, 900));
    box.classList.remove('shaking');
    box.classList.add('opened');
    sfx.pop(); sfx.whoosh();
    opened.add(key);
    await new Promise((r) => setTimeout(r, 350));
  }
  showReveal(key);
}

function showReveal(key) {
  const g = GIFTS[key];
  const giver = document.getElementById('giver');
  giver.innerHTML =
    `<img class="who" src="assets/emoji/${g.who}.webp" alt="">` +
    g.flowers.map((f, i) => {
      const [l, t, w, r] = STEMS[i];
      return `<img class="flower" src="assets/emoji/${f}.webp" alt="" style="left:${l}%;top:${t}%;width:${w}%;--r:${r}deg;--i:${i}">`;
    }).join('');
  document.getElementById('reveal-cap').innerHTML = g.caption;
  document.getElementById('other-gift').hidden = opened.size === 2;
  document.getElementById('gifts-hint').textContent = opened.size === 2 ? 'Both opened. Greedy. I like it.' : '…aren’t you curious about the other one?';

  const reveal = document.getElementById('reveal');
  reveal.hidden = false;
  reveal.style.animation = 'none'; void reveal.offsetWidth; reveal.style.animation = '';
  setTimeout(() => { sfx.chime(); buzz(30); }, 500);

  // After the first reveal, the unopened box starts rattling to tempt her.
  const other = document.querySelector(`.gift-${key === 'a' ? 'b' : 'a'}`);
  if (!other.classList.contains('opened')) other.style.animationDuration = '1s';
}
