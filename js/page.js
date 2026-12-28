import { count } from './count.js';
import { speak } from './words.js';

const elements = [...document.querySelectorAll('[data-s]')];
/** The words of the page as they stand in the file, with {0} where a link is. */
const english = elements.map((el) => {
  let link = 0;
  return [...el.childNodes].map((node) => (node.nodeType === 3 ? node.data : `{${link++}}`)).join('');
});
const links = elements.map((el) => [...el.children]);

/** Loads the texts of the language and puts them in place. Links stay the same elements. */
async function translate() {
  const lang = document.documentElement.lang;
  let words = english;
  if (lang !== 'en' && elements.length) {
    try { words = (await import(`./text/${lang}.js`)).default[document.body.dataset.page] ?? english; } catch {}
  }
  if (lang !== document.documentElement.lang) return;
  elements.forEach((el, i) => {
    el.replaceChildren(...words[i].split(/\{(\d)\}/).map((part, n) => (n % 2 ? links[i][part] : part)));
  });
  const name = [...document.querySelectorAll('h1')].find((h) => h.offsetParent).textContent;
  document.title = `${name} · IQ Zoo`;
  document.documentElement.classList.remove('early');
}

speak(document.getElementById('language'), () => {
  count('language');
  translate();
});
translate();
/** The pages count themselves, so that the owner sees what visitors of the Impressum did besides. */
const opened = location.pathname.match(/(imprint|help|feedback|privacy)(\.html)?$/);
if (opened) count(opened[1]);
for (const el of document.querySelectorAll('[href^="mailto:"]')) el.addEventListener('click', () => count('email'));
for (const el of document.querySelectorAll('[href^="tel:"]')) el.addEventListener('click', () => count('phone'));
for (const el of document.querySelectorAll('[data-ev]')) el.addEventListener('click', () => count(el.dataset.ev));
