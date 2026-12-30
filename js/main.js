import { count, ownerSwitch } from './count.js';
import { showScene } from './scene.js';
import { speak } from './words.js';

/**
 * Addresses in the stores. While one is empty, its button says that the app is coming soon.
 * The official badges ("Download on the App Store", "Get it on Google Play") are only allowed once the app is in the store.
 * Until then the buttons have the usual look without Apple's or Google's artwork. Replace them with the official files at launch.
 */
const STORES = {
  app_ios: '',
  // Google counts these downloads as coming from the website (Play Console, acquisition). The address holds nothing about the visitor.
  app_android: 'https://play.google.com/store/apps/details?id=com.playiqzoo.app&referrer=utm_source%3Dplayiqzoo.com%26utm_medium%3Dwebsite',
};

const $ = (id) => document.getElementById(id);
const ua = navigator.userAgent;
const device = /Android/i.test(ua) ? 'android'
  : /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios' : 'computer';
document.documentElement.dataset.device = device;

const measure = { now: () => {} };
speak($('language'), () => {
  count('language');
  measure.now();
});
measure.now = showScene($('room'), $('air'), $('stage'), $('name'), $('stores'));
count('visit');

/** The golden line that opens around everything that is touched in the game. */
function lightUp(el) {
  const line = document.createElement('i');
  line.className = 'light';
  el.append(line);
  line.addEventListener('animationend', () => line.remove());
}

const soon = $('soon');
/** Old in-app browsers have no real dialogs: there it is shown as an ordinary layer. */
function show(on) {
  document.body.classList.toggle('asking', on);
  if (!soon.showModal) soon.toggleAttribute('open', on);
  else if (on) soon.showModal();
  else soon.close();
}
soon.addEventListener('close', () => document.body.classList.remove('asking'));
for (const el of document.querySelectorAll('[data-ev]')) {
  const event = el.dataset.ev;
  const store = event in STORES;
  if (STORES[event]) el.href = STORES[event];
  el.addEventListener('click', (e) => {
    count(event);
    lightUp(el);
    if (!store || STORES[event]) return;
    e.preventDefault();
    setTimeout(() => show(true), 260);
  });
}
soon.addEventListener('click', (e) => {
  if (!e.target.closest('a')) show(false);
});

ownerSwitch($('name'), (text) => {
  const note = $('note');
  note.textContent = text;
  note.hidden = false;
  setTimeout(() => { note.hidden = true; }, 2500);
});
