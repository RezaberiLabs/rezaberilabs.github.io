(() => {

  const T = ['Normal','Fire','Water','Electric','Grass','Ice','Fighting','Poison','Ground','Flying','Psychic','Bug','Rock','Ghost','Dragon','Dark','Steel','Fairy'];
  const C = {Normal:'#9a9a7c',Fire:'#e8732f',Water:'#4f86e6',Electric:'#e0b40f',Grass:'#5aa846',Ice:'#5ec2c0',Fighting:'#bf3a2b',Poison:'#9a45a0',Ground:'#c9a24e',
             Flying:'#8f7fe6',Psychic:'#ec4f7d',Bug:'#93a521',Rock:'#a8923a',Ghost:'#6a538f',Dragon:'#6a3cf0',Dark:'#6b5345',Steel:'#8f8fae',Fairy:'#e07fb0'};
  const X = { // attacking type -> defending types that aren't 1x
    Normal:{Rock:.5,Ghost:0,Steel:.5}, Fire:{Fire:.5,Water:.5,Grass:2,Ice:2,Bug:2,Rock:.5,Dragon:.5,Steel:2},
    Water:{Fire:2,Water:.5,Grass:.5,Ground:2,Rock:2,Dragon:.5}, Electric:{Water:2,Electric:.5,Grass:.5,Ground:0,Flying:2,Dragon:.5},
    Grass:{Fire:.5,Water:2,Grass:.5,Poison:.5,Ground:2,Flying:.5,Bug:.5,Rock:2,Dragon:.5,Steel:.5},
    Ice:{Fire:.5,Water:.5,Grass:2,Ice:.5,Ground:2,Flying:2,Dragon:2,Steel:.5},
    Fighting:{Normal:2,Ice:2,Poison:.5,Flying:.5,Psychic:.5,Bug:.5,Rock:2,Ghost:0,Dark:2,Steel:2,Fairy:.5},
    Poison:{Grass:2,Poison:.5,Ground:.5,Rock:.5,Ghost:.5,Steel:0,Fairy:2}, Ground:{Fire:2,Electric:2,Grass:.5,Poison:2,Flying:0,Bug:.5,Rock:2,Steel:2},
    Flying:{Electric:.5,Grass:2,Fighting:2,Bug:2,Rock:.5,Steel:.5}, Psychic:{Fighting:2,Poison:2,Psychic:.5,Dark:0,Steel:.5},
    Bug:{Fire:.5,Grass:2,Fighting:.5,Poison:.5,Flying:.5,Psychic:2,Ghost:.5,Dark:2,Steel:.5,Fairy:.5},
    Rock:{Fire:2,Ice:2,Fighting:.5,Ground:.5,Flying:2,Bug:2,Steel:.5}, Ghost:{Normal:0,Psychic:2,Ghost:2,Dark:.5},
    Dragon:{Dragon:2,Steel:.5,Fairy:0}, Dark:{Fighting:.5,Psychic:2,Ghost:2,Dark:.5,Fairy:.5},
    Steel:{Fire:.5,Water:.5,Electric:.5,Ice:2,Rock:2,Steel:.5,Fairy:2}, Fairy:{Fire:.5,Fighting:2,Poison:.5,Dragon:2,Dark:2,Steel:.5} };
  const mult = (a, d) => (X[a][d] ?? 1);
  const pools = {2:[],1:[],0.5:[],0:[]}; T.forEach(a => T.forEach(d => pools[mult(a,d)].push([a,d])));
  const LABEL = {2:'super effective (2×)',1:'neutral (1×)',0.5:'not very effective (½×)',0:'no effect (0×)'};
  const $ = id => document.getElementById(id);
  const quiz = $('quiz'), chip = $('quizChip'), board = $('qBoard'), over = $('qOver'), bar = $('qTimer');
  const timed = $('timed');
  let pending;
  let streak = 0, best = 0, cur = null, t0 = 0, raf = 0, lock = false;
  try { best = +localStorage.getItem('pokelab-typequiz-best') || 0; } catch (e) {}
  const limit = () => Math.max(2200, 5000 - streak * 150);
  const paint = (el, t) => { el.textContent = t; el.style.borderBottom = "6px solid " + C[t]; };
  function next() {
    const ks = [2,1,0.5,0], w = [3,3,3,1.2]; let r = Math.random() * w.reduce((a,b)=>a+b), k = 0;
    while ((r -= w[k]) > 0) k++;
    const pool = pools[ks[k]]; cur = pool[Math.floor(Math.random() * pool.length)];
    paint($('qAtk'), cur[0]); paint($('qDef'), cur[1]);
    document.querySelectorAll('#qAnswers button').forEach(b => b.className = '');
    $('qNote').textContent = !timed.checked ? 'Take your time.' : streak ? 'Keep going.' : 'Answer before the bar runs out.';
    lock = false; t0 = performance.now(); cancelAnimationFrame(raf);
    bar.parentElement.hidden = !timed.checked;
    if (timed.checked) tick();
  }
  function tick() {
    const p = Math.min(1, (performance.now() - t0) / limit());
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const remaining = Math.ceil((1 - p) * limit() / 1000);
      const label = remaining + ' seconds left';
      if ($('qNote').textContent !== label) $('qNote').textContent = label;
    }
    bar.style.transform = `scaleX(${1 - p})`;
    if (p >= 1) return finish(null);
    raf = requestAnimationFrame(tick);
  }
  function answer(m) {
    if (lock || !cur) return; lock = true; cancelAnimationFrame(raf);
    const right = mult(cur[0], cur[1]);
    document.querySelectorAll('#qAnswers button').forEach(b => { const v = +b.dataset.m; if (v === right) b.classList.add('right'); else if (v === m) b.classList.add('wrong'); });
    $('qNote').textContent = m === right ? 'Correct!' : 'The answer is ' + LABEL[right] + '.';
    if (m === right) { streak++; $('qStreak').textContent = streak; if (streak > best) { best = streak; $('qBest').textContent = best; try { localStorage.setItem('pokelab-typequiz-best', best); } catch (e) {} } pending = setTimeout(next, 450); }
    else pending = setTimeout(() => finish(m), 700);
  }
  function finish(m) {
    lock = true; cancelAnimationFrame(raf);
    const right = mult(cur[0], cur[1]);
    board.hidden = true; over.hidden = false;
    $('qOverTitle').textContent = `Streak ${streak}`;
    $('qOverNote').textContent = `${m === null ? 'Out of time. ' : ''}${cur[0]} on ${cur[1]} is ${LABEL[right]}. Best: ${best}.`;
    $('qAgain').focus();
  }
  function start() {
    clearTimeout(pending);
    streak = 0;
    $('qStreak').textContent = 0;
    $('qBest').textContent = best;
    over.hidden = true;
    board.hidden = false;
    next();
    board.querySelector('button').focus();
  }
  function open() {
    if (quiz.open) return;
    document.querySelectorAll('video').forEach(v => v.pause());
    quiz.showModal();
    start();
  }
  const shortcut = $('shortcut');
  shortcut.addEventListener('change', () => {
    chip.querySelector('kbd').hidden = !shortcut.checked;
  });
  chip.hidden = false;
  chip.addEventListener('click', open);
  timed.addEventListener('change', start);
  $('qQuit').addEventListener('click', () => quiz.close());
  quiz.addEventListener('close', () => {
    cancelAnimationFrame(raf);
    clearTimeout(pending);
  });
  $('qAgain').addEventListener('click', start);
  document.querySelectorAll('#qAnswers button').forEach(b => b.addEventListener('click', () => answer(+b.dataset.m)));
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    if (!quiz.open) {
      if (shortcut.checked && e.key.toLowerCase() === 't' && !document.fullscreenElement) {
        e.preventDefault();
        open();
      }
      return;
    }
    const map = {'1':2,'2':1,'3':0.5,'4':0};
    if (e.key in map && !board.hidden) {
      e.preventDefault();
      answer(map[e.key]);
    }
  });
})();
