import { start } from './dash.js';
import './stats-page.js';

/**
 * The page behind a temporary link: stats.html#code. The server decides whether the link still works and starts its ten minutes
 * only when somebody taps the button. Without a working link nothing is sent, so there are no numbers in these files.
 * These visits are not counted (no count.js).
 */
const SERVER = 'https://oinntzmbuwhmqnyorhhy.supabase.co/functions/v1/share?forceFunctionRegion=eu-central-1';
const SAY = {
  new: 'You are invited to see our numbers.',
  closed: 'This link is closed. Just ask for a new one.',
  failed: 'That didn’t work. Check your internet and try again.',
};
const $ = (id) => document.getElementById(id);
const code = location.hash.slice(1);
let state;
let end;
let closing = false;

/** When the time is over, the page is loaded again: the numbers are gone from it, and the server says that the link is closed. */
function tick() {
  if (closing) return;
  const left = Math.ceil((end - Date.now()) / 1000);
  if (left <= 0) {
    closing = true;
    $('numbers').replaceChildren();
    location.reload();
    return;
  }
  $('left').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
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
  $('say').textContent = SAY[state];
  $('open').textContent = state === 'failed' ? 'Try again' : 'Show the numbers';
  $('open').hidden = state === 'closed';
  $('hint').hidden = state !== 'new';
}

$('open').addEventListener('click', () => ask(state === 'new'));
addEventListener('hashchange', () => location.reload());
ask(false);
