// Precache only the public game shell. No ROM, BIOS or user file is cached.
const PREFIX='pocket-arcade@'+self.registration.scope+'|';
const VERSION='01d563653f60d27fd2fd';
const ASSETS=["arcade/action.js","arcade/cartridges.js","arcade/device.css","arcade/engine.js","arcade/fonts/poppins-latin-500-normal.woff2","arcade/fonts/poppins-latin-700-normal.woff2","arcade/fonts/poppins-latin-900-italic.woff2","arcade/install.js","arcade/legends.js","arcade/nusantara.js","arcade/party.js","arcade/play.js","arcade/puzzles.js","arcade/quest.js","arcade/rules.js","arcade/sport.js","arcade/tactics.js","arcade/world.js","classic.html","icons/arcade-180.png","icons/arcade-192.png","icons/arcade-512.png","index.html","manifest.webmanifest","mods.js"];
const CACHE=PREFIX+VERSION;
const urlFor=path=>new URL(path,self.registration.scope).href;
const shell=new Set(ASSETS.map(urlFor));
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>
  cache.addAll([...shell].map(url=>new Request(url,{cache:'reload'})))
 ))
});
// Let an update wait until all old tabs have closed to avoid mixed releases.
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const key of await caches.keys()){
   if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key)
  }
  await self.clients.claim()
 })())
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||request.headers.has('range'))return;
 const url=new URL(request.url);url.search='';url.hash='';
 let key=url.href;
 if(key===self.registration.scope)key=urlFor('index.html');
 if(!shell.has(key))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  return (await cache.match(key))||fetch(request)
 })())
});
