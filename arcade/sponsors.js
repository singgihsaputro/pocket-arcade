// Only load paid inventory on the published site. Local/portable builds never request ads.
(() => {
 if(typeof window==='undefined' || window!==top || location.origin!=='https://pocket-arcade.singdev.workers.dev')return;
 const text=window.T || (en=>en), day=86400000, minute=60000;
 const slot=window.IntersectionObserver && window.ResizeObserver && document.getElementById('sponsorSlot');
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
 function smartlink(){
  const link=element('a',text('Ad · View sponsor offer ↗','Iklan · Lihat penawaran sponsor ↗'),'pa-offer');
  link.href='https://araplhn.org/4/7d1eaf76958bbd7c0f13474d854eed2d';
  link.target='_blank';link.rel='sponsored noopener noreferrer';
  return link;
 }
 const available=()=>navigator.onLine && !document.fullscreenElement &&
  !document.body.matches('.play-wide,.zoom') && until('quiet')<=now();
 const browsing=()=>available() && !window.arcadeBusy?.() && !document.getElementById('pa-gate');
 let resultLink;
 // Used only at the end of a local match, never for login, team, pause or online rooms.
 function result(after,eligible){
  resultLink?.remove();resultLink=null;
  if(!eligible || !available() || document.hidden || until('result')>now())return;
  if(!limit('result',5*minute))return;
  resultLink=smartlink();after.after(resultLink);
 }
 window.PAsponsors={sync,result};
 for(const event of ['offline','online','pageshow','storage','fullscreenchange','webkitfullscreenchange'])
  window.addEventListener(event,sync);
 new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class'],childList:true});
 if(!slot)return;

 let visible=false, pending, display, extra, details, options, rendered=false;
 const title=text('Advertisement','Iklan');
 function frame(format,width,height,stop){
  const el=element('iframe');
  el.setAttribute('sandbox','allow-scripts allow-popups allow-popups-to-escape-sandbox');
  el.referrerPolicy='origin';
  el.title=title+' · Adsterra';
  el.width=width;el.height=height;
  el.src='arcade/sponsor-frame.html#'+format+'/'+document.documentElement.lang;
  const timeout=setTimeout(stop,10000);
  return {el,format,timeout};
 }
 function removeDisplay(){
  clearTimeout(pending);pending=null;
  if(!display)return;
  clearTimeout(display.timeout);display=null;
  slot.replaceChildren();
 }
 function load(){
  pending=null;
  if(!visible || !browsing() || document.hidden || rendered || details.open || until('display')>now())return;
  const wide=slot.clientWidth>=728;
  if(slot.clientWidth<260 || !limit('display',3*minute))return;
  // At most one automatic placement per page, no interval-based refresh.
  rendered=true;slot.classList.remove('pa-wait');
  const bar=element('div',title,'pa-label');
  const close=element('button',text('Hide ads for 24 h ×','Sembunyikan iklan 24 jam ×'));
  close.onclick=()=>{limit('quiet',day);removeDisplay();sync()};
  bar.append(close);
  display=frame(wide?'banner':'native',wide?'728':'100%',wide?90:145,removeDisplay);
  slot.replaceChildren(bar,display.el);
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
  if(resultLink && !available()){resultLink.remove();resultLink=null}
  if(!slot || !details)return;
  const allowed=browsing();
  slot.hidden=offers.hidden=!allowed;
  if(!allowed){removeDisplay();closeOptions();return}
  details.hidden=!details.open && until('extra')>now();
  // Reserve space before the user reaches the row so the catalogue stays still.
  slot.classList.toggle('pa-wait',!rendered && !details.open && until('display')<=now() && slot.clientWidth>=260);
  if(display?.format==='banner' && slot.clientWidth<728)removeDisplay();
  if(!visible || document.hidden || details.open){
   clearTimeout(pending);pending=null;
  }else if(!pending && !rendered && until('display')<=now())pending=setTimeout(load,450);
 }
 window.addEventListener('message',e=>{
  if(e.origin!=='null' || e.data?.channel!=='pa-sponsor')return;
  const current=[display,extra].find(item=>item && e.source && e.source===item.el.contentWindow);
  if(!current)return;
  const {event,height}=e.data;
  if(event==='failed'){
   if(current===display)removeDisplay();
   else if(current.format==='pop')removeExtra();
   else closeOptions();
  }else if(event==='size' && current===display && Number.isFinite(height) && height>=24){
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
 details=element('details');
 options=element('div',null,'pa-options');
 details.append(element('summary',text('Optional ads','Iklan opsional')),
  element('p',text('Choose an Adsterra ad. Opening a new tab is optional.','Pilih iklan Adsterra. Membuka tab baru bersifat opsional.')),options);
 details.ontoggle=showOptions;
 offers.append(smartlink(),details);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(slot);
 new ResizeObserver(sync).observe(slot);
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('storage',e=>{if(e.key===key('extra')){closeOptions();sync()}});
 window.addEventListener('pagehide',()=>{removeDisplay();closeOptions()});
 sync();
})();
