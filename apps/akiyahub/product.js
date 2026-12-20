const film = document.querySelector('video')
const watch = document.querySelector('#watch')
function start() {
  film.play().catch(() => film.focus())
  const rect = film.getBoundingClientRect()
  if (rect.top < 0 || rect.bottom > innerHeight) film.scrollIntoView({block:'center'})
}
watch.hidden = false
watch.onclick = () => film.paused ? start() : film.pause()
function update(){
  watch.querySelector('span').textContent = film.ended ? 'Play again' : film.paused ? film.currentTime ? 'Resume film' : 'Watch the film' : 'Pause film'
  watch.querySelector('path').setAttribute('d', film.paused ? 'M1 2Q1 0 3 1L15 8Q16 9 15 10L3 17Q1 18 1 16Z' : 'M2 1h4v16H2zM10 1h4v16h-4z')
}
for (const event of ['play','pause','ended','seeked']) film.addEventListener(event,update)
