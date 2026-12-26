import './safe.js';
import { country } from './zones.js';

/** Counts visits and taps without cookies. The server turns the IP address into a one-way code that is only valid for one day. */
const COUNTER = 'https://oinntzmbuwhmqnyorhhy.supabase.co/functions/v1/site?forceFunctionRegion=eu-central-1';
const ME = 'iqzoo_owner';

/** The owner opens playiqzoo.com/?me, and this browser is no longer counted, not even for this visit. */
if (new URLSearchParams(location.search).has('me')) {
  try { localStorage.setItem(ME, '1'); } catch {}
}

const isMe = () => {
  if (new URLSearchParams(location.search).has('me')) return true;
  try { return localStorage.getItem(ME) === '1'; } catch { return false; }
};

/** A red bar on the owner's own devices only. Nobody else ever sees it. */
function showBar() {
  const on = isMe();
  document.documentElement.classList.toggle('mine', on);
  document.getElementById('mine')?.remove();
  if (!on) return;
  const bar = document.createElement('p');
  bar.id = 'mine';
  bar.lang = 'en';
  bar.dir = 'ltr';
  bar.textContent = 'This device is not counted';
  document.body.prepend(bar);
}
showBar();

/** Which app did the visitor come from? Read from the name of the in-app browser, which also works through Linktree. */
function source() {
  const ua = navigator.userAgent || '';
  const from = document.referrer || '';
  if (/Instagram/i.test(ua)) return 'ig';
  if (/musical_ly|Bytedance|TikTok/i.test(ua)) return 'tt';
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return 'fb';
  if (/youtube/i.test(from)) return 'yt';
  if (/linktr\.ee/i.test(from)) return 'linktree';
  return 'other';
}

export function count(event, seconds) {
  if (isMe()) return;
  const url = `${COUNTER}&e=${event}&src=${source()}&c=${country()}${seconds ? `&s=${seconds}` : ''}`;
  try { if (navigator.sendBeacon?.(url)) return; } catch {}
  fetch(url, { method: 'POST', mode: 'no-cors', keepalive: true }).catch(() => {});
}

/** How long this page is really seen. Sent whenever it goes out of sight, because the end of a visit cannot be noticed otherwise. */
let since = document.visibilityState === 'visible' ? performance.now() : null;
function look(visible) {
  if (visible) {
    since ??= performance.now();
    return;
  }
  const seconds = since === null ? 0 : Math.round((performance.now() - since) / 1000);
  since = null;
  if (seconds) count('time', seconds);
}
document.addEventListener('visibilitychange', () => look(document.visibilityState === 'visible'));
addEventListener('pagehide', () => look(false));
addEventListener('pageshow', () => look(document.visibilityState === 'visible'));

/** Sends the stars and the message. The answer is ok, limit (enough for today) or failed. */
export async function send(form) {
  const body = new URLSearchParams(form);
  body.set('src', source());
  body.set('c', country());
  body.set('lang', document.documentElement.lang);
  try {
    const word = await (await fetch(`${COUNTER}&feedback=1`, { method: 'POST', body })).text();
    return word === 'ok' || word === 'limit' ? word : 'failed';
  } catch {
    return 'failed';
  }
}

/** For the owner: five quick taps on the name and this browser is no longer counted. Five more undo it. */
export function ownerSwitch(name, say) {
  let taps = 0;
  let timer;
  name.addEventListener('click', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { taps = 0; }, 1500);
    if (++taps < 5) return;
    taps = 0;
    const on = !isMe();
    try { on ? localStorage.setItem(ME, '1') : localStorage.removeItem(ME); } catch {}
    showBar();
    dispatchEvent(new Event('resize'));
    say(on ? 'This device is no longer counted.' : 'This device is counted again.');
  });
}
