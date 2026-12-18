// Precache only the public game shell. No ROM, BIOS or user file is cached.
const PREFIX='pocket-arcade@'+self.registration.scope+'|';
const VERSION='135a66789604c5343b96';
const ASSETS=["ant-volley.html","ants/garden.js","ants/match.js","ants/play.js","ants/style.css","ants/three.min.js","arcade/action.js","arcade/cartridges.js","arcade/device.css","arcade/disc.css","arcade/engine.js","arcade/fonts/poppins-latin-500-normal.woff2","arcade/fonts/poppins-latin-700-normal.woff2","arcade/fonts/poppins-latin-900-italic.woff2","arcade/install.js","arcade/lang.js","arcade/legends.js","arcade/nusantara.js","arcade/party.js","arcade/play.js","arcade/player.js","arcade/puzzles.js","arcade/quest.js","arcade/rules.js","arcade/sport.js","arcade/tactics.js","arcade/world.js","classic.html","dukung.html","feedback.html","icons/arcade-180.png","icons/arcade-192.png","icons/arcade-512.png","img/qris.jpg","index.html","manifest.webmanifest","mods.js"];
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
 // Cloudflare serves classic.html at /classic and dukung.html at /dukung.
 if(!shell.has(key)&&shell.has(key+'.html'))key+='.html';
 if(!shell.has(key))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  let response=await cache.match(key);
  // Hosts such as Cloudflare Pages redirect index.html to the folder URL. A page load may not be
  // answered with a redirected response, so serve a plain copy of the cached one.
  if(response&&response.redirected)response=new Response(response.body,{status:response.status,statusText:response.statusText,headers:response.headers});
  return response||fetch(request)
 })())
});
