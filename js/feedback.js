import './page.js';
import { send } from './count.js';

const $ = (id) => document.getElementById(id);
const form = $('form');
const button = form.querySelector('button');

/** Every star up to the chosen one shines. */
form.addEventListener('change', () => {
  const chosen = Number(new FormData(form).get('stars'));
  form.querySelectorAll('.stars label').forEach((star, i) => star.classList.toggle('on', i < chosen));
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (button.disabled) return;
  button.disabled = true;
  for (const id of ['limit', 'failed']) $(id).hidden = true;
  const answer = await send(new FormData(form));
  button.disabled = false;
  $(answer).hidden = false;
  if (answer === 'ok') form.hidden = true;
});
