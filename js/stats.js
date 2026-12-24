import './safe.js';
import { start } from './dash.js';
import './stats-page.js';
import { code, t, translate } from './lang.js';

/**
 * The page behind a temporary link: stats.html#code, or #de-code in German. The server decides whether the link still works and starts its ten minutes
 * only when somebody taps the button. Without a working link nothing is sent, so there are no numbers in these files.
 * The page never says that the link closes (Sam, 24 December 2026). These visits are not counted (no count.js).
 */
const SERVER = 'https://oinntzmbuwhmqnyorhhy.supabase.co/functions/v1/share?forceFunctionRegion=eu-central-1';
const SAY = {
  new: 'You are invited to see our numbers.',
  closed: 'Ask for a new link to see the newest numbers.',
  failed: 'That didn’t work. Check your internet and try again.',
};
const $ = (id) => document.getElementById(id);
let state;
let end;
let closing = false;

/** When the time is over, the page is loaded again: the numbers are gone from it, and the server says that the link is closed. */
function tick() {
  if (closing || Date.now() < end) return;
  closing = true;
  $('numbers').replaceChildren();
  location.reload();
}

function show({ numbers, seconds }) {
  end = Date.now() + seconds * 1000;
  $('door').hidden = true;
  $('numbers').hidden = false;
  start(numbers);
  scrollTo(0, 0);
  tick();
  setInterval(tick, 1000);
  // A phone that slept has no running clock.
  for (const event of ['visibilitychange', 'pageshow']) addEventListener(event, tick);
}

async function ask(open) {
  $('open').disabled = true;
  let answer = { state: 'closed' };
  if (code) {
    try {
      const res = await fetch(SERVER, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code, open }) });
      answer = res.ok ? await res.json() : {};
    } catch {
      answer = {};
    }
  }
  $('open').disabled = false;
  if (answer.state === 'open') return show(answer);
  state = answer.state in SAY ? answer.state : 'failed';
  $('say').textContent = t(SAY[state]);
  $('open').textContent = t(state === 'failed' ? 'Try again' : 'Show the numbers');
  $('open').hidden = state === 'closed';
}

translate();
$('open').addEventListener('click', () => ask(state === 'new'));
addEventListener('hashchange', () => location.reload());
ask(false);
