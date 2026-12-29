(() => {
  const album = document.querySelector('.album');
  const stage = album.querySelector('.photo-stage');
  const slides = Array.from(stage.querySelectorAll('img'));
  const playback = album.querySelector('.playback');
  const hero = document.querySelector('.portrait-open');
  const heroPlay = document.querySelector('.hero-play');
  const portraits = slides.map((slide,i) => {
    if (i === slides.length-1) return hero.querySelector('img');
    const portrait = slide.cloneNode(false);
    portrait.loading = 'eager';
    portrait.className = '';
    hero.append(portrait);
    return portrait;
  });
  const home = document.getElementById('invitation');
  const wrap = n => (n + slides.length) % slides.length;
  const compact = src => src.replace('assets/', 'assets/compact/');
  const limited = navigator.connection && navigator.connection.saveData;
  let pending=0, ahead=0, nearAlbum=false;
  function load(img, src) {
    if (img.getAttribute('src')===src) return;
    img.decoding='async';
    img.onerror=()=>{
      img.onerror=null;
      if(src!==img.dataset.photo) img.src=img.dataset.photo;
    };
    img.src=src;
  }
  function prepare(i) {
    const img=portraits[wrap(i)];
    const src=img.dataset.photo;
    const w=hero.clientWidth || innerWidth, h=hero.clientHeight || innerHeight;
    const landscape=src.includes('7848');
    const needed=Math.max(w,h*(landscape?1.5:2/3))*devicePixelRatio;
    const choice=landscape && window.firstPortrait ? window.firstPortrait :
      needed <= (landscape?1080:900) ? compact(src) : src;
    load(img,choice);
    return img;
  }
  function thumbnails() {
    if(!nearAlbum || home.hidden) return;
    for(const n of [index,index-1,index+1]) {
      const img=slides[wrap(n)];
      img.loading='eager';
      load(img,compact(img.dataset.photo));
    }
  }
  function route(){
    document.querySelectorAll('[data-cover]').forEach(img=>{
      if(!img.closest('[role=tabpanel]').hidden && !img.hasAttribute('src')) img.src=img.dataset.cover;
    });
    if(!program.hidden){
      program.querySelectorAll('img[data-photo]').forEach(img=>load(img,compact(img.dataset.photo)));
    }
    if(!home.hidden) { prepare(index-1); thumbnails(); }
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const film = document.querySelector('.film');
  const filmPlay = document.querySelector('.film-play');
  const program = document.getElementById('program-panel');
  let filmPlaying = true;
  let dragged = false;
  let index = 0, playing = true, timer, start;
  const markers = slides.map((slide, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', 'Photo ' + (i+1) + ' of ' + slides.length);
    button.addEventListener('click', () => show(i));
    album.querySelector('.markers').append(button);
    return button;
  });
  function schedule() {
    clearTimeout(timer);
    clearTimeout(ahead);
    [playback,heroPlay].forEach(button => {
      button.textContent = playing ? 'Ⅱ' : '▶';
      button.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
    });
    heroPlay.textContent = playing ? 'Ⅱ Pause' : '▶ Play';
    heroPlay.setAttribute('aria-label', (playing ? 'Pause slideshow' : 'Play slideshow'));
    document.getElementById('invitation').setAttribute('data-playing',String(playing));
    filmPlay.textContent = filmPlaying ? 'Ⅱ  Pause slideshow' : '▶  Play slideshow';
    if (document.hidden || document.getElementById('photo-viewer').open) return;
    if (!program.hidden && filmPlaying) {
      timer = setTimeout(() => moveFilm(1), 5000);
    } else if (playing && !document.getElementById('invitation').hidden) {
      ahead=setTimeout(()=>prepare(index),limited?2300:1300);
      timer = setTimeout(() => show(index+1), 3800);
    }
  }
  function show(n) {
    const ticket=++pending;
    clearTimeout(timer);
    if (!home.hidden && n!==index) {
      const img=prepare(n-1);
      if (!img.complete) {
        const done=()=>{
          img.removeEventListener('load',done);
          img.removeEventListener('error',done);
          if(ticket!==pending || home.hidden)return;
          if(img.naturalWidth) show(n);
          else if(playing) timer=setTimeout(()=>show(n+1),1000);
        };
        img.addEventListener('load',done);
        img.addEventListener('error',done);
        return;
      }
      if(!img.naturalWidth){
        if(playing) timer=setTimeout(()=>show(n+1),1000);
        return;
      }
    }
    index = wrap(n);
    thumbnails();
    slides.forEach((slide,i) => {
      const offset = (i-index+slides.length) % slides.length;
      const featured = offset === slides.length-1;
      portraits[i].classList.toggle('featured', featured);
      portraits[i].setAttribute('aria-hidden', String(!featured));
      slide.classList.toggle('current', offset === 0);
      slide.setAttribute('data-place', offset === 1 ? 'right' : offset === slides.length-1 ? 'left' : 'back');
      slide.setAttribute('aria-hidden', String(i !== index));
      markers[i].setAttribute('aria-current', String(i === index));
    });
    schedule();
  }
  album.querySelectorAll('[data-step]').forEach(btn =>
    btn.addEventListener('click', () => show(index + Number(btn.dataset.step))));
  [playback,heroPlay].forEach(button => button.addEventListener('click', () => { ++pending; playing = !playing; schedule(); }));
  [album,hero].forEach(panel => panel.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault(); show(index + (e.key === 'ArrowRight' ? 1 : -1));
    }
  }));
  [stage,hero].forEach(surface => {
    surface.addEventListener('pointerdown', e => {
      if (!e.isPrimary) return;
      surface.setPointerCapture?.(e.pointerId);
      dragged = false;
      start = e.clientX;
    });
    surface.addEventListener('pointercancel', () => { start=undefined; schedule(); });
    surface.addEventListener('pointerup', e => {
      if (start === undefined || !e.isPrimary) return;
      const dx = e.clientX-start;
      start = undefined;
      dragged = Math.abs(dx)>12;
      if (Math.abs(dx)>35) show(index + (dx<0 ? 1 : -1));
      else schedule();
    });
  });
  function updateMotion() {
    // Preserve the guest’s play/pause choice when motion preferences change.
    schedule();
  }
  if (motion.addEventListener) motion.addEventListener('change',updateMotion);
  else motion.addListener(updateMotion);
  window.addEventListener('pageshow',schedule);
  document.addEventListener('visibilitychange',schedule);
  route();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries=>{
      nearAlbum=entries[0].isIntersecting;
      thumbnails();
    }).observe(album);
  } else nearAlbum=true;
  window.addEventListener('resize',()=>{
    window.firstPortrait=null;
    if(!home.hidden) prepare(index-1);
  });
  show(0);
  const viewer = document.getElementById('photo-viewer');
  const full = viewer.querySelector('img');
  const count = viewer.querySelector('.viewer-controls span');
  let active=0, firstX;
  function display(n) {
    active=(n+slides.length)%slides.length;
    full.src=slides[active].dataset.photo;
    full.alt=slides[active].alt;
    count.textContent=(active+1)+' / '+slides.length;
  }
  function openPhoto(img) {
    ++pending; clearTimeout(ahead);
    clearTimeout(timer);
    display(slides.findIndex(slide => slide.dataset.photo===img.dataset.photo));
    viewer.showModal();
  }
  hero.addEventListener('click',e=>{ if(!dragged || !e.detail) openPhoto(portraits[(index+slides.length-1)%slides.length]); });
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
  window.addEventListener('hashchange',()=>{ ++pending; if(viewer.open) viewer.close(); route(); schedule(); });
  function moveFilm(direction) {
    const max = film.scrollWidth - film.clientWidth;
    const step = film.firstElementChild.offsetWidth + 12;
    if (direction > 0) film.scrollLeft = film.scrollLeft >= max - 2 ? 0 : film.scrollLeft + step;
    else film.scrollLeft = film.scrollLeft <= 2 ? max : film.scrollLeft - step;
    schedule();
  }
  filmPlay.addEventListener('click', () => {
    filmPlaying = !filmPlaying;
    schedule();
  });
  let scrolling;
  film.addEventListener('scroll', ()=>{
    clearTimeout(scrolling);
    scrolling=setTimeout(schedule,120);
  }, {passive:true});
  document.querySelectorAll('.memories > button').forEach((button,i) => {
    button.addEventListener('click', () => moveFilm(i ? 1 : -1));
  });
})();
