// Screen 3: the slot-machine jackpot. Three reels spin and land on
// HAPPY · BIRTHDAY · RIYA, then lights, confetti and the fanfare.
import { create as createConfetti } from '../../vendor/confetti.js';
import { sfx, buzz } from '../audio.js';

const ICONS = ['cherries', 'gem_stone', 'money_bag', 'glowing_star', 'crown', 'red_heart', 'birthday_cake', 'four_leaf_clover', 'trophy'];
const WORDS = ['HAPPY', 'BIRTHDAY', 'RIYA'];
const ITEM_H = 86; // must match .strip > div height in CSS

let app, played = false, confetti;

export function init(a) {
  app = a;
  confetti = createConfetti(document.getElementById('jp-canvas'), { resize: true, useWorker: true });
  buildBulbs();
  document.getElementById('choose-gift').addEventListener('click', () => app.go('gifts'));
}

export function enter() {
  app.showMute();
  if (played) return;
  played = true;
  spin();
}

function buildBulbs() {
  const el = document.getElementById('bulbs');
  const n = 14;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    for (const side of ['left', 'right']) {
      const b = document.createElement('i');
      b.style.cssText = `top:${t * 100}%;${side}:0`;
      el.append(b);
    }
  }
}

async function spin() {
  const reels = [...document.querySelectorAll('#slot .strip')];
  const spins = reels.map((strip, r) => {
    const count = 14 + r * 6; // later reels spin longer
    const items = Array.from({ length: count }, () => ICONS[Math.floor(Math.random() * ICONS.length)]);
    strip.innerHTML =
      items.map((n) => `<div><img src="assets/emoji/${n}.webp" alt=""></div>`).join('') +
      `<div><span class="word">${WORDS[r]}</span></div>`;
    const anim = strip.animate(
      [{ transform: 'translateY(0)' }, { transform: `translateY(-${count * ITEM_H}px)` }],
      { duration: 1500 + r * 700, delay: 300, easing: 'cubic-bezier(.15,.6,.25,1.04)', fill: 'forwards' },
    );
    return anim.finished.then(() => { sfx.clunk(); buzz(25); });
  });

  // Ticking sound while the reels spin.
  let ticking = true;
  (async () => { while (ticking) { sfx.tick(); await new Promise((r) => setTimeout(r, 70)); } })();
  await Promise.all(spins);
  ticking = false;
  win();
}

function win() {
  const kicker = document.getElementById('jp-kicker');
  kicker.textContent = 'JACKPOT!';
  kicker.classList.add('win');
  document.getElementById('slot').classList.add('won');
  sfx.fanfare();
  buzz([80, 50, 80, 50, 200]);

  const colors = ['#ffd34d', '#ff7aa8', '#7fe0c4', '#9ad4ff', '#ffffff', '#e2231a'];
  confetti({ particleCount: 180, spread: 100, startVelocity: 55, origin: { y: 0.45 }, colors });
  const end = Date.now() + 3500;
  (function cannons() {
    confetti({ particleCount: 6, angle: 60, spread: 60, origin: { x: 0, y: 0.8 }, colors });
    confetti({ particleCount: 6, angle: 120, spread: 60, origin: { x: 1, y: 0.8 }, colors });
    if (Date.now() < end) requestAnimationFrame(cannons);
  })();
  setTimeout(() => confetti({ particleCount: 120, spread: 160, origin: { y: 0.2 }, shapes: ['star'], colors: ['#ffd34d', '#fff2a8'] }), 900);

  setTimeout(() => document.getElementById('jp-title').classList.add('show'), 400);
  setTimeout(() => document.getElementById('choose-gift').classList.add('show'), 1800);
}
