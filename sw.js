const prefix = 'ts-wedding-';
const version = prefix + '20261229-v11';
const scope = self.registration.scope;
const paths = [
  'index.html','wedding-party.html','thank-you.html','style.css','memories.css','app.js','core.js',
  'snapshot.js','config.js','gallery.js','petals.js','memories.js','wedding.js','wedding.css',
  'assets/fonts/regular.woff','assets/fonts/italic.woff','assets/monogram.svg',
  'assets/program-booklet.webp','assets/place-setting.webp','assets/sprig.svg','assets/wedding-party.webp', ...[7802,7812,7848,7949,7975,8051,8079,8083].map(n=>'assets/tee-'+n+'.webp')
];
const pdf = 'Tolulope_Samuel_Seating_Chart_24x36.pdf';
const urlFor = name => new URL(name,scope).href;
const allowed = new Set([...paths,pdf].map(urlFor));
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(version);
  await cache.addAll(paths.map(name=>new Request(urlFor(name),{cache:'reload'})));
  await cache.add(urlFor(pdf)).catch(()=>{});
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  url.search=''; url.hash='';
  const key=url.href===scope?urlFor('index.html'):url.href;
  if(!allowed.has(key))return;
  e.respondWith((async()=>{
    const cache=await caches.open(version);
    const saved=await cache.match(key);
    if(saved && key.includes('/assets/'))return saved;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),4500);
    try{
      const response=await fetch(req,{signal:controller.signal,cache:'no-cache'});
      if(!response.ok && saved)return saved;
      if(response.status===200 && !response.redirected)await cache.put(key,response.clone()).catch(()=>{});
      return response;
    }catch(err){
      if(saved)return saved;
      throw err;
    }finally{clearTimeout(timer)}
  })());
});
