const form = document.querySelector('section form');
const submit = form.querySelector('button');
const error = form.querySelector('[role=alert]');
const success = document.querySelector('#success');

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  submit.disabled = true;
  submit.firstChild.textContent = 'Sending…';
  error.hidden = true;
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      body: new URLSearchParams(new FormData(form)),
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok || !(await response.json()).accepted) throw new Error();
    form.reset();
    form.hidden = true;
    success.hidden = false;
    success.focus();
  } catch {
    error.hidden = false;
  } finally {
    submit.disabled = false;
    submit.firstChild.textContent = 'Request invite';
  }
});
submit.disabled = false;

document.querySelector('#again').onclick = () => {
  success.hidden = true;
  form.hidden = false;
  form.elements.email.focus();
};
document.querySelector('#help').onclick = () => document.querySelector('dialog').showModal();

const screenshots = [
  ['team', 'Team builder', 'Rain Team with suggestions to cover an Electric weakness'],
  ['set', 'Set editor', 'Moves and stat points for Pelipper'],
  ['test', 'Team testing', 'The team testing screen'],
  ['dex', 'Pokédex', 'Garchomp base stats and type matchups'],
];
let current = 0;
const screenImage = document.querySelector('.phone img');
document.querySelectorAll('figcaption button').forEach((button, index) => {
  button.onclick = () => {
    current = (current + (index ? 1 : -1) + screenshots.length) % screenshots.length;
    const [file, title, description] = screenshots[current];
    screenImage.src = file + '.jpg';
    screenImage.alt = description;
    document.querySelector('figcaption span').textContent = title;
  };
});
