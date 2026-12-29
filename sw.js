const prefix='ts-wedding-';
const version=prefix+'20261229-v18';
const url=path=>new URL(path,self.registration.scope).href;
const pages=['index.html','thank-you.html','wedding-party.html'];
const photos=[7848,8051,7812,7949,7802,8079,7975,8083].map(n=>'tee-'+n+'.webp');
const small=photos.map(name=>'assets/compact/'+name);
const assets=['assets/fonts/regular.woff','assets/fonts/italic.woff','assets/monogram.svg',
  'assets/sprig.svg','assets/place-setting.webp','assets/program-booklet.webp','assets/wedding-party.webp'];
const allowed=new Set([...pages,...assets,...small,...photos.map(name=>'assets/'+name),
  'style.css','wedding.css','memories.css','app.js','config.js','core.js','gallery.js',
  'petals.js','wedding.js','memories.js','snapshot.js'].map(url));

async function install(){
  const cache=await caches.open(version);
  const files=new Set(assets);
  for(const path of pages){
    const res=await fetch(url(path),{cache:'no-cache'});
    if(!res.ok) throw Error(path);
    const html=await res.clone().text();
    for(const match of html.matchAll(/(?:src|href)="([\w.-]+\.(?:css|js)(?:\?[^"]*)?)"/g))files.add(match[1]);
    await cache.put(url(path),res);
  }
  // Reuse versioned scripts and images from the HTTP cache. Only two requests at a time.
  async function save(path){
    const key=url(path);
    const res=await fetch(key,{cache:path.startsWith('snapshot.js')?'no-cache':'force-cache',priority:'low'});
    if(!res.ok) throw Error(path);
    await cache.put(key,res);
  }
  const queue=[...files];
  async function drain(){while(queue.length) await save(queue.shift())}
  await Promise.all([drain(),drain()]);
  // One compact copy per photo supports offline browsing without fetching the full album.
  for(const path of small) await save(path);
  await self.skipWaiting();
}
self.addEventListener('install',event=>event.waitUntil(install()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys()) if(key.startsWith(prefix)&&key!==version) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const u=new URL(req.url);
  u.hash='';u.search='';
  const base=u.href===self.registration.scope?url('index.html'):u.href;
  if(!allowed.has(base))return;
  const page=pages.some(p=>url(p)===base);
  const key=page?base:req.url;
  event.respondWith((async()=>{
    const cache=await caches.open(version);
    const saved=await cache.match(key);
    const live=page || base===url('snapshot.js') || base===url('config.js');
    if(saved&&!live)return saved;
    const fallback=saved || (base.startsWith(url('assets/tee-')) ?
      await cache.match(base.replace('/assets/tee-','/assets/compact/tee-')) : null);
    const control=new AbortController();
    const timer=live&&fallback?setTimeout(()=>control.abort(),1400):null;
    try{
      const res=await fetch(req,{signal:control.signal,cache:live?'no-cache':'default'});
      if(!res.ok&&fallback)return fallback;
      if(res.status===200&&!res.redirected)await cache.put(key,res.clone()).catch(()=>{});
      return res;
    }catch(err){
      if(fallback)return fallback;
      const previous=await cache.match(base,{ignoreSearch:true});
      if(previous)return previous;
      throw err;
    }finally{clearTimeout(timer)}
  })());
});
