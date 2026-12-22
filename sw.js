// Precache only the public game shell. No ROM, BIOS or user file is cached.
const PREFIX='pocket-arcade@'+self.registration.scope+'|';
const VERSION='eed2d086f94b5247cd61';
const ASSETS=["ant-volley.html","ants/garden.js","ants/match.js","ants/ordnance.js","ants/play.js","ants/scenery.js","ants/style.css","ants/three.min.js","arcade/access.js","arcade/action.js","arcade/campaign.js","arcade/cartridges.js","arcade/device.css","arcade/disc.css","arcade/engine.js","arcade/fonts/poppins-latin-500-normal.woff2","arcade/fonts/poppins-latin-700-normal.woff2","arcade/fonts/poppins-latin-900-italic.woff2","arcade/fullscreen.js","arcade/install.js","arcade/lang.js","arcade/legends.js","arcade/nusantara.js","arcade/party.js","arcade/play.js","arcade/player.js","arcade/puzzles.js","arcade/quest.js","arcade/rules.js","arcade/sponsors.css","arcade/sponsors.js","arcade/sport.js","arcade/tactics.js","arcade/world.js","classic.html","dukung.html","feedback.html","icons/arcade-180.png","icons/arcade-192.png","icons/arcade-512.png","img/qris.jpg","index.html","manifest.webmanifest","mods.js","wildbyte.html","wildbyte/play.js","wildbyte/rules.js","wildbyte/scene.js","wildbyte/style.css"];
const CACHE=PREFIX+VERSION;
const urlFor=path=>new URL(path,self.registration.scope).href;
const shell=new Set(ASSETS.map(urlFor));
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>
  cache.addAll([...shell].map(url=>new Request(url,{cache:'reload'})))
 ).then(()=>self.skipWaiting()))
});
// Only take over after the complete offline snapshot has installed.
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
  // Use a revalidated response online. Offline fallback stays pinned to a
  // complete release, never a mixture of partially downloaded versions.
  let response;
  try{
   response=await fetch(request,{cache:'no-cache',signal:AbortSignal.timeout?.(6500)});
   if(response.ok||response.type==='opaqueredirect')return response
  }catch{}
  const cached=await (await caches.open(CACHE)).match(key);
  if(cached?.redirected)return new Response(cached.body,{status:cached.status,statusText:cached.statusText,headers:cached.headers});
  return cached||response||Response.error()
 })())
});
