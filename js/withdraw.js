import './page.js';

/** Withdrawing from a purchase (Austrian law, FAGG § 13a). The server saves it, answers with the time it came and confirms it by email. */
const STORE = 'https://oinntzmbuwhmqnyorhhy.supabase.co/functions/v1/store';

const $ = (id) => document.getElementById(id);
const form = $('form');
const button = form.querySelector('button');

async function send() {
  const { name, email, contract } = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
  try {
    const res = await fetch(STORE, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ do: 'withdraw', name, email, contract, lang: document.documentElement.lang }),
      signal: AbortSignal.timeout(20_000),
    });
    const answer = await res.json();
    return answer.at ? { ...answer, contract } : null;
  } catch {
    return null;
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (button.disabled) return;
  button.disabled = true;
  $('failed').hidden = true;
  const done = await send();
  button.disabled = false;
  if (!done) {
    $('failed').hidden = false;
    return;
  }
  /** `#words` holds the sentence in the language of the page, and changes with it. */
  const write = () => {
    const date = new Date(done.at).toLocaleString(document.documentElement.lang, { dateStyle: 'long', timeStyle: 'medium' });
    $('when').textContent = $('words').textContent.replace('{date}', date);
  };
  write();
  new MutationObserver(write).observe($('words'), { childList: true });
  $('contract').textContent = done.contract;
  $('mail').hidden = !done.mail;
  form.hidden = true;
  $('done').hidden = false;
});
