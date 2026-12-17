// Screen 1: "Are you Riya?" → Face ID-style identity check, plus the
// "Access denied" screen for anyone who taps No.
import { sfx, buzz } from '../audio.js';

// Each check: label, result, how long it "thinks" (ms).
const CHECKS = [
  { k: 'Face match', v: '99.9%', ms: 800 },
  { k: 'Appearance', v: 'Above calibration range', ms: 1700 }, // too high to measure; the long pause sets it up
  { k: 'Lab skills', v: 'Knows where everything is', ms: 700 },
  { k: 'Logbooks', v: 'Signed, dated, reviewed', ms: 700 },
  { k: 'Fighting spirit', v: 'Fully intact', ms: 700 },
];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let app, busy = false;

export function init(a) {
  app = a;
  const screen = document.getElementById('s-verify');
  document.getElementById('yes').addEventListener('click', () => runScan(screen));
  document.getElementById('no').addEventListener('click', () => { sfx.error(); buzz([30, 40, 30]); app.go('getout'); });
  document.getElementById('back-in').addEventListener('click', () => { sfx.chime(); app.go('verify'); });
}

async function runScan(screen) {
  if (busy) return;
  busy = true;
  const badge = document.getElementById('badge');
  const rows = document.getElementById('scan-rows');
  const bar = document.getElementById('scan-bar');
  const pct = document.getElementById('scan-pct');
  const title = document.getElementById('scan-title');

  rows.innerHTML = CHECKS.map((c) =>
    `<li><span class="dot"></span><span class="k">${c.k}</span><span class="v">${c.v}</span></li>`).join('');
  screen.classList.add('is-scanning');
  badge.classList.add('scanning');
  sfx.whoosh();

  const items = [...rows.children];
  for (let i = 0; i < CHECKS.length; i++) {
    const li = items[i];
    li.classList.add('busy');
    const start = i / CHECKS.length, end = (i + 1) / CHECKS.length;
    const steps = Math.round(CHECKS[i].ms / 120);
    for (let s = 1; s <= steps; s++) {
      const p = start + (end - start) * (s / steps);
      bar.style.width = `${p * 100}%`;
      pct.textContent = `${Math.round(p * 100)}%`;
      sfx.tick();
      await wait(120);
    }
    li.classList.replace('busy', 'ok');
    sfx.pop(); buzz(6);
    await wait(160);
  }

  badge.classList.replace('scanning', 'verified');
  title.textContent = 'Identity confirmed';
  screen.classList.add('is-verified');
  sfx.success(); setTimeout(sfx.sparkle, 250); buzz([20, 30, 20]);
  await wait(500);
  title.textContent = 'Welcome, Riya.';
  await wait(1100);
  app.go('sanctuary');
}
