(() => {
  const album = document.querySelector('.album');
  const stage = album.querySelector('.photo-stage');
  const slides = Array.from(stage.querySelectorAll('img'));
  const playback = album.querySelector('.playback');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, playing = !motion.matches, timer, start;
  const markers = slides.map((slide, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', 'Photo ' + (i+1) + ' of ' + slides.length);
    button.addEventListener('click', () => show(i, true));
    album.querySelector('.markers').append(button);
    return button;
  });
  function schedule() {
    clearTimeout(timer);
    playback.textContent = playing ? 'Ⅱ' : '▶';
    playback.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
    if (playing && !document.hidden && !document.getElementById('invitation').hidden) {
      timer = setTimeout(() => show(index+1), 5500);
    }
  }
  function show(n, manual=false) {
    if (manual) playing = false;
    index = (n + slides.length) % slides.length;
    slides.forEach((slide,i) => {
      const offset = (i-index+slides.length) % slides.length;
      slide.classList.toggle('current', offset === 0);
      slide.setAttribute('data-place', offset === 1 ? 'right' : offset === slides.length-1 ? 'left' : 'back');
      slide.setAttribute('aria-hidden', String(i !== index));
      markers[i].setAttribute('aria-current', String(i === index));
    });
    schedule();
  }
  album.querySelectorAll('[data-step]').forEach(btn =>
    btn.addEventListener('click', () => show(index + Number(btn.dataset.step), true)));
  playback.addEventListener('click', () => { playing = !playing; schedule(); });
  album.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault(); show(index + (e.key === 'ArrowRight' ? 1 : -1), true);
    }
  });
  stage.addEventListener('pointerdown', e => {
    if (!e.isPrimary) return;
    stage.setPointerCapture(e.pointerId);
    start = e.clientX;
    clearTimeout(timer);
  });
  stage.addEventListener('pointercancel', () => { start=undefined; schedule(); });
  stage.addEventListener('pointerup', e => {
    if (start === undefined || !e.isPrimary) return;
    const dx = e.clientX-start;
    start = undefined;
    if (Math.abs(dx)>35) show(index + (dx<0 ? 1 : -1),true);
    else schedule();
  });
  motion.addEventListener('change', () => { if (motion.matches) playing=false; schedule(); });
  window.addEventListener('hashchange',schedule);
  document.addEventListener('visibilitychange',schedule);
  show(0);
  const film=document.querySelector('.film');
  document.querySelectorAll('.memories button').forEach((button,i) => {
    button.addEventListener('click', () => {
      const max=film.scrollWidth-film.clientWidth;
      const step=film.firstElementChild.offsetWidth+12;
      film.scrollLeft=i ? (film.scrollLeft>=max-2 ? 0 : film.scrollLeft+step) :
        (film.scrollLeft<=2 ? max : film.scrollLeft-step);
    });
  });
})();
