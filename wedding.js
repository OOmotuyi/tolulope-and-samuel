(() => {
  const ready = document.getElementById('offline-state');
  function status(){
    ready.textContent = navigator.onLine ? 'Saved for offline use on this device' : 'Offline · Showing your saved copy';
  }
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(()=>{
      status();
      window.addEventListener('online',status);
      window.addEventListener('offline',status);
    }).catch(()=>{ready.textContent='Connect to the internet to see the latest version.'});
  }
  if (!document.getElementById('invitation')) return;
  const menu = document.getElementById('more-menu');
  if (menu) {
    document.getElementById('more-open').addEventListener('click',()=>menu.showModal());
    menu.addEventListener('click',e=>{
      const link=e.target.closest('a');
      if (link || e.target===menu) menu.close();
      if(link && link.pathname===location.pathname && link.hash===location.hash){
        e.preventDefault();
        if(link.hash==='#party')document.getElementById('party').scrollIntoView();
        else window.scrollTo({top:0,behavior:'instant'});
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
    first.href='thank-you.html';
    first.textContent='Our Thank You';
    second.href='thank-you.html#guestbook';
    second.textContent='Sign the Guestbook';
    const extras=document.querySelectorAll('.welcome-extras a');
    extras[0].href='#program';extras[0].textContent='Our Program';
    extras[1].href='thank-you.html#memories';extras[1].textContent='Share Photos';
    document.querySelector('.letter p').textContent='Some of you have known us since we were little. Others joined us along the way. Seeing you together on our wedding day was a gift we’ll always treasure.';
  }
  refresh();
  window.addEventListener('pageshow',refresh);
  document.addEventListener('visibilitychange',refresh);
})();
