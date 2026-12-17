// Screen 1: "Are you Riya?" + fake biometric scan, and the "Get out." screen.
import { sfx, buzz } from '../audio.js';

const LINE = 'I’m so beautiful and I love to fight';
const SCAN = [
  { label: 'Scanning face', result: 'match' },
  { label: 'Beauty levels', result: 'off the charts' },
  { label: 'Aggression levels', result: 'also off the charts' },
  { label: 'Vegetarian status', result: 'confirmed' },
];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let app, typed = false;

export function init(a) {
  app = a;
  const screen = document.getElementById('s-verify');
  document.getElementById('yes').addEventListener('click', () => runScan(screen));
  document.getElementById('no').addEventListener('click', () => { buzz([30, 40, 30]); app.go('getout'); });
  document.getElementById('back-in').addEventListener('click', () => app.go('verify'));
}

export async function enter(id) {
  if (id !== 's-verify' || typed) return;
  typed = true;
  // Typewriter speech bubble after the badge drops in.
  const bubble = document.getElementById('bubble');
  const text = bubble.querySelector('span');
  await wait(900);
  bubble.classList.add('show');
  for (let i = 1; i <= LINE.length; i++) {
    text.textContent = `“${LINE.slice(0, i)}”`;
    await wait(38);
  }
}

async function runScan(screen) {
  const badge = document.getElementById('badge');
  const log = document.getElementById('scan-log');
  log.innerHTML = '';
  screen.classList.add('is-scanning');
  badge.classList.add('scanning');

  for (const step of SCAN) {
    const li = document.createElement('li');
    li.innerHTML = `<span class="k">${step.label}</span><span class="bar"><i></i></span>`;
    log.append(li);
    await wait(30);
    li.querySelector('i').style.width = '100%';
    for (let k = 0; k < 6; k++) { sfx.tick(); await wait(110); }
    li.lastElementChild.outerHTML = `<span class="v">${step.result}</span>`;
    sfx.pop();
    await wait(250);
  }

  badge.classList.remove('scanning');
  badge.classList.add('stamped');
  sfx.stamp(); buzz(40);
  const done = document.createElement('li');
  done.innerHTML = '<span class="done">Identity confirmed. Hi, Riya.</span>';
  log.append(done);
  sfx.chime();
  await wait(1300);
  app.go('sanctuary');
}
