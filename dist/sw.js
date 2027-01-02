/* Offline support. Bump SHELL together with the ?v= numbers in index.html.
   Bump PHOTOS only when an existing picture is replaced under the same name. */
const SHELL='memory-jar-shell-100',PHOTOS='memory-jar-photos-1';
const FIRST_PHOTOS=['photos/jar-365-empty-5x3.webp','photos/jar/glass.webp','photos/jar/twine.webp','photos/jar/roll.webp','photos/jar/roll-mint.webp','photos/jar/roll-lilac.webp','photos/jar/roll-gold.webp','photos/jar/roll-mint-gold.webp','photos/jar/roll-lilac-gold.webp','photos/jar/in-001-gold.webp','photos/jar/in-002-gold.webp','photos/jar/in-003-gold.webp','photos/jar/in-001.webp','photos/jar/in-002.webp','photos/jar/in-003.webp','photos/jar/full.webp','photos/mandala-lotus-sections.bin','bucket.jpg','crate.jpg'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const page=await fetch('./',{cache:'reload'});if(!page.ok)throw Error('page');
  // The page itself lists the scripts and styles it needs.
  const html=await page.clone().text(),files=[...html.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css)\?v=\d+)"/g)].map(m=>m[1]);
  const shell=await caches.open(SHELL);
  await shell.put('./',page);
  await shell.addAll([...files,'manifest.json','icons/gift-192.png','icons/gift-512.png','icons/gift-touch.png'].map(u=>new Request(u,{cache:'reload'})));
  await (await caches.open(PHOTOS)).addAll(FIRST_PHOTOS);
  await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('memory-jar-')&&k!==SHELL&&k!==PHOTOS)await caches.delete(k);
  await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),scope=new URL(self.registration.scope);
  if(e.request.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
  const path=u.pathname.slice(scope.pathname.length);
  if(e.request.mode==='navigate'){e.respondWith(openPage(e.request,path));return}
  if(/^photos\/|\.jpg$/.test(path))e.respondWith(cacheFirst(e.request,PHOTOS));
  else if(u.search.startsWith('?v=')||/^icons\/|^manifest\.json$/.test(path))e.respondWith(cacheFirst(e.request,SHELL))
});
async function openPage(request,path){
  const home=path===''||path==='index.html';
  try{
    // Prefer the newest page, but do not make a weak connection hold up the diary.
    const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),4000);
    const r=await fetch(request.url,{signal:stop.signal,cache:'no-cache'});clearTimeout(timer);
    if(r.ok&&home)await (await caches.open(SHELL)).put('./',r.clone());
    return r
  }catch(err){const saved=await caches.match('./',{cacheName:SHELL});if(saved)return saved;throw err}
}
async function cacheFirst(request,name){
  const cache=await caches.open(name),saved=await cache.match(request);if(saved)return saved;
  const r=await fetch(request);if(r.status===200)await cache.put(request,r.clone());return r
}
