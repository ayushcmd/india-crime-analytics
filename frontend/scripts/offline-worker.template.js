/* Replaced at build time. Cache only integrity-checked, versioned public assets. */
const VERSION=__BUILD_VERSION__;
const ASSETS=__BUILD_ASSETS__;
const PREFIX='india-crime-public-v1-';
const CACHE=PREFIX+VERSION;
const paths=new Set(ASSETS.map(a=>new URL(a.path,self.location.origin).href));
const shell=new URL('/index.html',self.location.origin).href;
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  try{
   // No API calls, dynamic response caching, or chat content.
   for(const asset of ASSETS){
    const request=new Request(new URL(asset.path,self.location.origin),{cache:'reload',credentials:'omit',integrity:asset.integrity,redirect:'error'});
    const response=await fetch(request);
    if(!response.ok||response.type==='opaque')throw Error('Public asset unavailable');
    await cache.put(asset.path,response);
   }
  }catch(error){await caches.delete(CACHE);throw error}
 })());
 // Do not skipWaiting; open tabs keep their coherent prior build.
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==self.location.origin||r.headers.has('Authorization')||r.headers.has('Range'))return;
 if(r.mode==='navigate'&&(u.pathname==='/'||u.pathname==='/index.html')){
  event.respondWith((async()=>{
   // Serve the controlled build's shell, not a newer deployment's index.
   // The browser checks sw.js independently; the new build activates after old tabs close.
   const saved=await (await caches.open(CACHE)).match(shell);
   if(saved)return saved;
   try{return await fetch(r)}catch{return new Response('Offline application shell unavailable. Reconnect to load the dashboard.',{status:503,headers:{'Content-Type':'text/plain'}});}
  })());return;
 }
 if(paths.has(u.href)){
  event.respondWith((async()=>{
   const saved=await (await caches.open(CACHE)).match(r.url);
   return saved||fetch(r);
  })());
 }
});
