// Only load paid inventory on the published site. Local/portable builds never request ads.
(() => {
 if(typeof window==='undefined' || window!==top || location.origin!=='https://pocket-arcade.singdev.workers.dev')return;
 // Meta ad visitors get the page without sponsors (arcade/campaign.js).
 if(window.PAcampaign?.paid)return;
 const text=window.T || (en=>en), day=86400000, minute=60000;
 if(!window.IntersectionObserver || !window.ResizeObserver)return;
 let slot=document.getElementById('sponsorSlot');
 const offers=document.getElementById('sponsorOffers');
 const key=name=>'pocket-sponsor-'+name;
 const now=()=>Date.now();
 const until=name=>{try{return Number(localStorage.getItem(key(name)))||0}catch{return Infinity}};
 function limit(name,ms){
  try{localStorage.setItem(key(name),String(now()+ms));return true}catch{return false}
 }
 function element(tag,content,css){
  const el=document.createElement(tag);
  if(content)el.textContent=content;
  if(css)el.className=css;
  return el;
 }
 // Publisher artwork links to the supplied Smartlink. Only an explicit click opens it.
 function smartlink(theme='violet'){
  const link=element('a',null,'pa-offer pa-'+theme);
  link.href='https://araplhn.org/4/7d1eaf76958bbd7c0f13474d854eed2d';
  link.target='_blank';link.rel='sponsored noopener noreferrer';
  const copy=element('span',null,'pa-copy');
  copy.append(element('small',text('AD · ADSTERRA','IKLAN · ADSTERRA')),
   element('strong',text('Sponsor offers','Penawaran sponsor')));
  const art=element('span',null,'pa-art');art.setAttribute('aria-hidden','true');
  art.append(element('i'),element('i'),element('i'));
  link.append(art,copy,element('span',text('View ad ↗','Lihat iklan ↗'),'pa-cta'));
  return link;
 }
 const available=()=>navigator.onLine && !document.fullscreenElement &&
  !document.body.matches('.play-wide,.zoom') && !window.PAaccess?.locked;
 const extras=[];
 function place(parent,kind,theme,first=false){
  if(!parent)return;
  const block=element('div',null,'pa-placement pa-'+kind);
  block.append(smartlink(theme));
  if(first)parent.after(block);else parent.append(block);
  extras.push(block);
 }
 const cards=document.getElementById('cards');
 if(cards){
  place(document.querySelector('header'),'lead','violet',true);
  place(cards,'middle','teal');
 }else if(offers)place(document.querySelector('.classicNav'),'lead','violet',true);
 const lobby=document.getElementById('lobby');
 if(lobby)place(document.getElementById('stage'),'lobby','teal');
 const browsing=()=>available() && !window.arcadeBusy?.() && !document.getElementById('pa-gate');
 const isGame=!offers, cooldownKey=isGame?'result':'display';
 const eligible=()=>isGame ? available() && slot?.isConnected : browsing();
 let visible=false, pending, display, extra, details, options, rendered=false;
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.target===slot)visible=entry.isIntersecting;
  sync();
 });
 const sizeObserver=new ResizeObserver(sync);
 function observe(){
  observer.observe(slot);sizeObserver.observe(slot);sync();
 }
 // Only local results get a placement. Remove the entire frame before play resumes.
 let resultAnchor=null;
 function detachResult(){
  if(!isGame || !slot)return;
  observer.disconnect();sizeObserver.disconnect();removeDisplay();
  slot.remove();slot=null;visible=false;
 }
 function clearResult(){
  resultAnchor=null;
  detachResult();
 }
 function result(after,show){
  if(!isGame)return;
  clearResult();
  if(!show)return;
  resultAnchor=after;
  sync();
 }
 function restoreResult(){
  rendered=false;
  slot=element('div',null,'pa-result');
  resultAnchor.after(slot);
  observe();
 }
 // A completed cartridge can re-arm the existing catalogue row, never on a timer.
 function finished(){
  if(!isGame && until(cooldownKey)<=now())rendered=false;
  sync();
 }
 window.PAsponsors={sync,result,clearResult,finished};
 for(const event of ['offline','online','pageshow','storage','fullscreenchange','webkitfullscreenchange'])
  window.addEventListener(event,sync);
 new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class'],childList:true});
 const title=text('Advertisement','Iklan');
 function frame(format,width,height,stop){
  const el=element('iframe');
  el.setAttribute('sandbox','allow-scripts allow-popups allow-popups-to-escape-sandbox');
  el.referrerPolicy='origin';
  el.title=title+' · Adsterra';
  el.width=width;el.height=height;
  el.src='arcade/sponsor-frame.html#'+format+'/'+document.documentElement.lang;
  const timeout=setTimeout(stop,format==='banner'||format==='native'?5500:10000);
  return {el,format,timeout};
 }
 function removeDisplay(){
  clearTimeout(pending);pending=null;
  if(display)clearTimeout(display.timeout);
  display=null;
  slot?.classList.remove('pa-loading');
  slot?.replaceChildren();
 }
 function fallback(){
  if(!slot)return;
  removeDisplay();
  slot.classList.remove('pa-wait');
  if(!eligible())return;
  rendered=true;
  slot.replaceChildren(smartlink(isGame?'violet':'sunset'));
 }
 function unavailable(){
  if(!slot || !display)return;
  if(display.el.offsetWidth===0 && slot.clientWidth>0 && window.PAaccess){
   removeDisplay();window.PAaccess.block();return;
  }
  fallback();
 }
 function load(){
  pending=null;
  if(!slot || !visible || !eligible() || document.hidden || details?.open || rendered)return;
  const wide=slot.clientWidth>=728;
  if(slot.clientWidth<240 || until(cooldownKey)>now() || !limit(cooldownKey,3*minute))return fallback();
  rendered=true;slot.classList.remove('pa-wait');
  const bar=element('div',title+' · Adsterra','pa-label');
  display=frame(wide?'banner':'native',wide?'728':'100%',wide?90:145,unavailable);
  slot.classList.toggle('pa-loading',true);
  slot.replaceChildren(bar,display.el);
  if(display.el.offsetWidth===0 && slot.clientWidth>0)unavailable();
 }
 function removeExtra(){
  if(extra){clearTimeout(extra.timeout);extra.el.remove();extra=null}
 }
 function closeOptions(){
  removeExtra();details.open=false;options.replaceChildren();
 }
 function showOptions(){
  if(!details.open){closeOptions();sync();return}
  if(!browsing() || until('extra')>now()){closeOptions();return}
  removeDisplay();slot.classList.remove('pa-wait');
  // Only the clearly labelled button inside the opt-in frame can trigger a popunder.
  const inline=element('button',text('Show an ad here','Tampilkan iklan di sini'),'pa-inline');
  const failed=()=>{
   removeExtra();
   options.replaceChildren(element('p',text('Ad unavailable','Iklan tidak tersedia')));
  };
  inline.onclick=()=>{
   if(!browsing() || until('extra')>now() || !limit('extra',day))return closeOptions();
   removeExtra();
   const close=element('button',text('Close ad ×','Tutup iklan ×'));
   close.onclick=()=>{closeOptions();sync()};
   extra=frame('social','100%',260,failed);
   options.replaceChildren(close,extra.el);
  };
  extra=frame('pop','206',44,removeExtra);
  options.replaceChildren(inline,extra.el);
 }
 function sync(){
  for(const block of extras)block.hidden=!available() || (!isGame && !browsing());
  if(isGame){
   if(!resultAnchor?.isConnected){clearResult();return}
   if(!available()){detachResult();return}
   if(!slot){
    if(!document.hidden)restoreResult();
    return;
   }
   if(!slot.isConnected){clearResult();return}
  }else{
   const allowed=browsing();
   slot.hidden=offers.hidden=!allowed;
   if(!allowed){removeDisplay();rendered=false;closeOptions();return}
   details.hidden=!details.open && until('extra')>now();
  }
  if(!rendered && !details?.open && until(cooldownKey)>now())return fallback();
  const canLoad=!rendered && !details?.open && slot.clientWidth>=240;
  slot.classList.toggle('pa-wait',canLoad);
  if(display?.format==='banner' && slot.clientWidth<728)return fallback();
  if(!visible || document.hidden || !canLoad){
   clearTimeout(pending);pending=null;
  }else if(!pending)pending=setTimeout(load,450);
 }
 window.addEventListener('message',e=>{
  if(e.origin!=='null' || e.data?.channel!=='pa-sponsor')return;
  const current=[display,extra].find(item=>item && e.source && e.source===item.el.contentWindow);
  if(!current)return;
  const {event,height}=e.data;
  if(event==='failed'){
   if(current===display)unavailable();
   else if(current.format==='pop')removeExtra();
   else closeOptions();
  }else if(event==='size' && current===display && Number.isFinite(height) && height>=24){
   if(current.el.offsetWidth===0 && slot.clientWidth>0)return unavailable();
   slot.classList.remove('pa-loading');
   clearTimeout(current.timeout);
   const h=current.format==='banner'?90:Math.min(420,Math.ceil(height));
   if(Number(current.el.height)!==h)current.el.height=h;
  }else if(event==='ready' && current===extra)clearTimeout(current.timeout);
  else if(event==='used' && current===extra && current.format==='pop'){
   current.el.style.pointerEvents='none';
   limit('extra',day);
   setTimeout(()=>{if(extra===current){closeOptions();sync()}},400);
  }
 });
 document.addEventListener('visibilitychange',sync);
 if(isGame){
  sync();
  window.addEventListener('pagehide',detachResult);
  return;
 }
 details=element('details');
 options=element('div',null,'pa-options');
 details.append(element('summary',text('Optional ads','Iklan opsional')),
  element('p',text('Choose an Adsterra ad. Opening a new tab is optional.','Pilih iklan Adsterra. Membuka tab baru bersifat opsional.')),options);
 details.ontoggle=showOptions;
 offers.append(smartlink('violet'),details);
 observe();
 window.addEventListener('storage',e=>{if(e.key===key('extra')){closeOptions();sync()}});
 window.addEventListener('pagehide',()=>{removeDisplay();closeOptions()});
})();
