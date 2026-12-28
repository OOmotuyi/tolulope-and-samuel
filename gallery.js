(() => {
  const album = document.querySelector('.album');
  const stage = album.querySelector('.photo-stage');
  const slides = Array.from(stage.querySelectorAll('img'));
  const playback = album.querySelector('.playback');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let dragged = false;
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
    if (playing && !document.getElementById('photo-viewer').open && !document.hidden && !document.getElementById('invitation').hidden) {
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
    dragged = false;
    start = e.clientX;
    clearTimeout(timer);
  });
  stage.addEventListener('pointercancel', () => { start=undefined; schedule(); });
  stage.addEventListener('pointerup', e => {
    if (start === undefined || !e.isPrimary) return;
    const dx = e.clientX-start;
    start = undefined;
    dragged = Math.abs(dx)>12;
    if (Math.abs(dx)>35) show(index + (dx<0 ? 1 : -1),true);
    else schedule();
  });
  motion.addEventListener('change', () => { if (motion.matches) playing=false; schedule(); });
  document.addEventListener('visibilitychange',schedule);
  show(0);
  const viewer = document.getElementById('photo-viewer');
  const full = viewer.querySelector('img');
  const count = viewer.querySelector('.viewer-controls span');
  let active=0, firstX;
  function display(n) {
    active=(n+slides.length)%slides.length;
    full.src=slides[active].src;
    full.alt=slides[active].alt;
    count.textContent=(active+1)+' / '+slides.length;
  }
  function openPhoto(img) {
    clearTimeout(timer);
    display(slides.findIndex(slide => slide.src===img.src));
    viewer.showModal();
  }
  document.querySelector('.portrait-open').addEventListener('click',e=>openPhoto(e.currentTarget.querySelector('img')));
  stage.addEventListener('click',e=>{ if(!dragged || !e.detail) openPhoto(slides[index]); });
  document.querySelectorAll('.film-photo').forEach(btn=>btn.addEventListener('click',()=>openPhoto(btn.querySelector('img'))));
  viewer.querySelector('.viewer-close').addEventListener('click',()=>viewer.close());
  viewer.addEventListener('close',schedule);
  viewer.addEventListener('click',e=>{ if(e.target===viewer) viewer.close(); });
  viewer.querySelectorAll('.viewer-controls button').forEach((btn,i)=>btn.addEventListener('click',()=>display(active+(i?1:-1))));
  viewer.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();display(active+(e.key==='ArrowRight'?1:-1));}
  });
  full.addEventListener('touchstart',e=>{firstX=e.touches.length===1?e.touches[0].clientX:undefined;},{passive:true});
  full.addEventListener('touchend',e=>{
    if(firstX===undefined || e.touches.length) return;
    const dx=e.changedTouches[0].clientX-firstX;
    if(Math.abs(dx)>40) display(active+(dx<0?1:-1));
    firstX=undefined;
  });
  window.addEventListener('hashchange',()=>{ if(viewer.open) viewer.close(); schedule(); });
  const film=document.querySelector('.film');
  document.querySelectorAll('.memories > button').forEach((button,i) => {
    button.addEventListener('click', () => {
      const max=film.scrollWidth-film.clientWidth;
      const step=film.firstElementChild.offsetWidth+12;
      film.scrollLeft=i ? (film.scrollLeft>=max-2 ? 0 : film.scrollLeft+step) :
        (film.scrollLeft<=2 ? max : film.scrollLeft-step);
    });
  });
})();
