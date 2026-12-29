(() => {
  const home = document.getElementById('invitation');
  const button = document.getElementById('petal-control');
  const layer = home.querySelector('.petals');
  const petals = Array.from(layer.children);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let running = ios || !reduced.matches;
  let frame = 0, elapsed = 0, last = 0, height = 0;
  const constrained = (navigator.hardwareConcurrency||8)<=4 || (navigator.deviceMemory||8)<=4;
  const interval = constrained ? 32 : 15;
  function draw(now) {
    if (now-last<interval) { frame=requestAnimationFrame(draw); return; }
    if (last) elapsed += Math.min(now - last, 80);
    last = now;
    petals.forEach((p, i) => {
      const phase = (elapsed / (reduced.matches ? 1.8 : 1) / (7800 + i % 5 * 820) + (i * .618 + .1) % 1) % 1;
      const x = 17 * Math.sin(phase * Math.PI * 2 + i);
      const y = phase * (height + 56);
      const angle = phase * 340 + i * 37;
      p.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + angle + 'deg)';
      p.style.opacity = String(Math.min(.93,phase * 9,(1 - phase) * 7));
    });
    frame = requestAnimationFrame(draw);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    height = layer.clientHeight || window.innerHeight;
    button.textContent = running ? 'Pause petals' : 'Start petals';
    if (running && !document.hidden && !home.hidden) frame = requestAnimationFrame(draw);
  }
  button.addEventListener('click', () => {running = !running;sync();});
  const update = () => {if (!ios) running = !reduced.matches;sync();};
  if (reduced.addEventListener) reduced.addEventListener('change',update);
  else reduced.addListener(update);
  window.addEventListener('pageshow',sync);
  window.addEventListener('hashchange',sync);
  window.addEventListener('resize',sync);
  document.addEventListener('visibilitychange',sync);
  new MutationObserver(sync).observe(home,{attributes:true,attributeFilter:['hidden']});
  sync();
})();
