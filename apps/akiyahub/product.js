const film = document.querySelector('video')
const watch = document.querySelector('#watch')
const chapters = document.querySelector('nav')
const buttons = [...chapters.querySelectorAll('button')]
function start(time) {
  if (time !== undefined) film.currentTime = time
  film.play().catch(() => film.focus())
  const rect = film.getBoundingClientRect()
  if (rect.top < 0 || rect.bottom > innerHeight) film.scrollIntoView({block:'center'})
}
watch.hidden = chapters.hidden = false
watch.onclick = () => film.paused ? start() : film.pause()
buttons.forEach(button => button.onclick = () => start(Number(button.dataset.time)))
function update(){
  watch.querySelector('span').textContent = film.ended ? 'Play again' : film.paused ? film.currentTime ? 'Resume film' : 'Watch the film' : 'Pause film'
  watch.querySelector('path').setAttribute('d', film.paused ? 'M1 2Q1 0 3 1L15 8Q16 9 15 10L3 17Q1 18 1 16Z' : 'M2 1h4v16H2zM10 1h4v16h-4z')
  buttons.forEach((button,i) => {
    if (!film.ended && film.currentTime >= +button.dataset.time && film.currentTime < (Number(buttons[i+1]?.dataset.time) || Infinity)) button.setAttribute('aria-current','time')
    else button.removeAttribute('aria-current')
  })
}
for (const event of ['play','pause','ended','timeupdate']) film.addEventListener(event,update)
