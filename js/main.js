import { count, ownerSwitch } from './count.js';
import { showScene } from './scene.js';
import { speak } from './words.js';

/** Addresses in the stores. While one is empty, its button says that the app is coming soon. */
const STORES = { app_ios: '', app_android: '' };

const $ = (id) => document.getElementById(id);
const ua = navigator.userAgent;
const device = /Android/i.test(ua) ? 'android'
  : /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios' : 'computer';
document.documentElement.dataset.device = device;

const measure = { now: () => {} };
speak($('language'), () => measure.now());
measure.now = showScene($('room'), $('stage'), $('name'), $('stores'));
count('visit');

/** The golden line that opens around everything that is touched in the game. */
function lightUp(el) {
  const line = document.createElement('i');
  line.className = 'light';
  el.append(line);
  line.addEventListener('animationend', () => line.remove());
}

const soon = $('soon');
for (const el of document.querySelectorAll('[data-ev]')) {
  const event = el.dataset.ev;
  const store = event in STORES;
  if (STORES[event]) el.href = STORES[event];
  el.addEventListener('click', (e) => {
    count(event);
    lightUp(el);
    if (!store || STORES[event]) return;
    e.preventDefault();
    setTimeout(() => soon.showModal(), 260);
  });
}
soon.addEventListener('click', (e) => {
  if (!e.target.closest('a')) soon.close();
});

ownerSwitch($('name'), (text) => {
  const note = $('note');
  note.textContent = text;
  note.hidden = false;
  setTimeout(() => { note.hidden = true; }, 2500);
});
