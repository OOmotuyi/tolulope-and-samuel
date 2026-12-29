(() => {
  const ready = document.getElementById('offline-state');
  function status(){
    ready.textContent = navigator.onLine ? 'Saved for offline use on this device' : 'Offline · Showing your saved copy';
  }
  if ('serviceWorker' in navigator) window.addEventListener('load',()=>{
    setTimeout(()=>{
    navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(()=>{
      status();
      window.addEventListener('online',status);
      window.addEventListener('offline',status);
    }).catch(()=>{ready.textContent='Connect to the internet to see the latest version.'});
    },1200);
  },{once:true});
  if (!document.getElementById('invitation')) return;
  const replay = document.querySelector('.ring-replay');
  replay.addEventListener('click', () => {
    replay.classList.remove('replaying');
    replay.classList.add('reset-rings');
    void replay.offsetWidth;
    replay.classList.remove('reset-rings');
    replay.classList.add('replaying');
  });
  const menu = document.getElementById('more-menu');
  if (menu) {
    document.getElementById('more-open').addEventListener('click',()=>menu.showModal());
    menu.addEventListener('click',e=>{
      const link=e.target.closest('a');
      if (link || e.target===menu) menu.close();
      if(link && link.pathname===location.pathname && link.hash===location.hash){
        e.preventDefault();
        window.scrollTo({top:0,behavior:'instant'});
      }
    });
    window.addEventListener('hashchange',()=>{if(menu.open)menu.close()});
  }
  // Webster, Texas is on Central Standard Time in December.
  const end = Date.parse('2026-12-29T20:00:00-06:00');
  let timer;
  function refresh(){
    clearTimeout(timer);
    const wait=end-Date.now();
    if(wait>0){timer=setTimeout(refresh,Math.min(wait,86400000));return}
    document.querySelector('.greeting .salutation').textContent='With love and gratitude';
    document.querySelector('.greeting .gather').textContent='Thank you for celebrating with us. We’ll remember your prayers, your laughter and the joy of having you beside us.';
    const [first,second]=document.querySelectorAll('.invitation-links a');
    first.href='thank-you.html#guestbook';
    first.textContent='Sign the Guestbook';
    second.href='thank-you.html#memories';
    second.textContent='Share Photos';
    document.getElementById('invitation').setAttribute('data-celebrated','true');
    document.querySelector('.letter p').textContent='Some of you have known us since we were little. Others joined us along the way. Seeing you together on our wedding day was a gift we’ll always treasure.';
  }
  refresh();
  window.addEventListener('pageshow',refresh);
  document.addEventListener('visibilitychange',refresh);
})();
