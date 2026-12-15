const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const lens = document.querySelector('#lens');
const leds = document.querySelector('#leds');
const preview = document.querySelector('.stage video');
const team = document.querySelector('.stage img');
const toggle = document.querySelector('#toggle');
const story = document.querySelector('#storyVideo');
const chapters = [...document.querySelectorAll('#chapters li')];

document.addEventListener('pointermove', event => {
  if (!motion.matches || event.pointerType !== 'mouse' || scrollY > 100) return;
  const bounds = lens.getBoundingClientRect();
  const x = event.clientX - bounds.left - bounds.width / 2;
  const y = event.clientY - bounds.top - bounds.height / 2;
  const scale = 7 / Math.max(240, Math.hypot(x,y));
  lens.style.setProperty('--lx', x * scale + 'px');
  lens.style.setProperty('--ly', y * scale + 'px');
});
if ('IntersectionObserver' in window) {
  const arrival = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      leds.classList.remove('blink');
      requestAnimationFrame(() => requestAnimationFrame(() => leds.classList.add('blink')));
    }
  });
  document.querySelectorAll('section, nav').forEach(el => arrival.observe(el));
}

function showTeam() {
  preview.pause();
  preview.hidden = true;
  team.hidden = false;
  toggle.textContent = 'Play battle preview';
}
toggle.hidden = false;
toggle.addEventListener('click', () => {
  if (!preview.hidden) return showTeam();
  story.pause();
  team.hidden = true;
  preview.hidden = false;
  toggle.textContent = 'Stop battle preview';
  preview.play().catch(showTeam);
});
preview.addEventListener('pause', showTeam);
preview.addEventListener('error', () => {
  showTeam();
  toggle.hidden = true;
});

// The transcript is plain HTML until video controls are available.
function highlight(current) {
  for (const item of chapters) {
    const active = item === current;
    item.classList.toggle('active', active);
    const button = item.querySelector('button');
    if (active) button?.setAttribute('aria-current', 'step');
    else button?.removeAttribute('aria-current');
  }
}
let manual = false;
let lastChapter = chapters[0];
function jump(item) {
  lastChapter = item;
  story.currentTime = Number(item.dataset.start);
  highlight(item);
}
for (const item of chapters) {
  const heading = item.querySelector('h3');
  const button = document.createElement('button');
  button.textContent = heading.textContent;
  button.dataset.time = '0:' + String(Math.floor(item.dataset.start)).padStart(2, '0');
  const turn = item.dataset.start < 13 ? 1 : item.dataset.start < 19 ? 2 : 3;
  button.dataset.time += "  ·  Turn " + turn;
  button.addEventListener('click', () => {
    manual = true;
    jump(item);
    const frame = story.getBoundingClientRect();
    if (frame.bottom < 80 || frame.top >= innerHeight) story.scrollIntoView({block:'center'});
    story.play().catch(() => {});
  });
  heading.replaceChildren(button);
}
story.addEventListener('timeupdate', () => {
  highlight(chapters.filter(el => Number(el.dataset.start) <= story.currentTime).pop());
});
function showTranscript() {
  chapters.forEach(item => {
    const heading = item.querySelector('h3');
    const button = heading.querySelector('button');
    if (button) button.replaceWith(button.textContent);
  });
  story.closest('.player').hidden = true;
  document.querySelector('.story').style.display = 'block';
}
story.querySelector('source').addEventListener('error', showTranscript);
story.addEventListener('error', showTranscript);
story.addEventListener('ended', () => {
  if (!manual && motion.matches && !document.querySelector('dialog').open) {
    jump(lastChapter);
    story.play().catch(() => {});
  }
});
for (const event of ['pointerdown','keydown']) {
  story.addEventListener(event, () => { manual = true; });
}
motion.addEventListener('change', () => {
  if (!motion.matches) {
    showTeam();
    story.pause();
  }
});
if ('IntersectionObserver' in window) {
  // Never restart after a viewer has taken control or opted out of motion.
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) entry.target.pause();
      else if (entry.target === story && motion.matches && !manual && !document.querySelector('dialog').open) {
        story.play().catch(() => {});
      }
    }
  });
  visibility.observe(preview);
  visibility.observe(story);
  // Read at the centre of the text column, or below the sticky mobile player.
  function followScroll() {
    if (manual || !motion.matches || story.paused) return;
    const frame = story.getBoundingClientRect();
    if (frame.bottom <= 0 || frame.top >= innerHeight) return;
    const guide = innerHeight * (innerWidth <= 650 ? .74 : .47);
    const current = chapters.find(el => {
      const rect = el.getBoundingClientRect();
      return rect.top <= guide && rect.bottom > guide;
    });
    if (current && current !== lastChapter) jump(current);
  }
  addEventListener('scroll', followScroll, {passive: true});
}
