// Only load paid inventory on the published site. Local/portable builds never request ads.
(() => {
 if(typeof window==='undefined' || window!==top || location.origin!=='https://pocket-arcade.singdev.workers.dev')return;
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
 function smartlink(){
  const link=element('a',text('Ad · View sponsor offer ↗','Iklan · Lihat penawaran sponsor ↗'),'pa-offer');
  link.href='https://araplhn.org/4/7d1eaf76958bbd7c0f13474d854eed2d';
  link.target='_blank';link.rel='sponsored noopener noreferrer';
  return link;
 }
 const available=()=>navigator.onLine && !document.fullscreenElement &&
  !document.body.matches('.play-wide,.zoom') && until('quiet')<=now();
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
 function clearResult(){
  if(!isGame || !slot)return;
  observer.disconnect();sizeObserver.disconnect();removeDisplay();
  slot.remove();slot=null;visible=false;
 }
 function result(after,show){
  if(!isGame)return;
  clearResult();
  if(!show || !available() || document.hidden || until(cooldownKey)>now())return;
  rendered=false;
  slot=element('div',null,'pa-result');
  after.after(slot);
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
  const timeout=setTimeout(stop,10000);
  return {el,format,timeout};
 }
 function removeDisplay(){
  clearTimeout(pending);pending=null;
  if(display)clearTimeout(display.timeout);
  display=null;
  slot?.replaceChildren();
 }
 // Local cosmetic-filter check. No external probe, user identifiers or blocker telemetry.
 function filtered(){
  const test=element('div');
  test.style.cssText='position:fixed;left:-20px;top:0;width:2px;height:2px;pointer-events:none';
  test.setAttribute('aria-hidden','true');
  document.body.append(test);
  const baseline=test.offsetHeight;
  test.className='adsbox ad-banner pub_300x250';
  const hidden=baseline>0 && (test.offsetHeight===0 || getComputedStyle(test).visibility==='hidden');
  test.remove();
  return hidden;
 }
 function unavailable(retried=false){
  if(!slot)return;
  const hidden=display && display.el.offsetWidth===0 && slot.clientWidth>0;
  removeDisplay();
  // A network error or empty inventory alone isn't evidence of ad blocking.
  if(!eligible() || document.hidden || (!retried && (until('hint')>now() || !(hidden || filtered())))){
   clearResult();return;
  }
  if(!retried)limit('hint',day);
  const notice=element('div',null,'pa-hint');
  notice.setAttribute('role','status');
  notice.append(element('p',retried ? text('Ad unavailable. You can keep playing.','Iklan belum tersedia. Silakan lanjut bermain.') :
   text('Ads may be blocked. To support Pocket Arcade, allow ads on this site, then retry.',
        'Iklan mungkin diblokir. Untuk mendukung Pocket Arcade, izinkan iklan di situs ini lalu coba lagi.')));
  if(!retried){
   const retry=element('button',text('Try again','Coba lagi'));
   retry.onclick=()=>{if(visible && eligible() && !document.hidden)load(true)};
   notice.append(retry);
  }
  const dismiss=element('button',text('Dismiss','Tutup'));
  dismiss.onclick=()=>{removeDisplay();clearResult()};
  notice.append(dismiss);
  slot.append(notice);
 }
 function load(retried=false){
  pending=null;
  if(!slot || !visible || !eligible() || document.hidden || details?.open)return;
  if(!retried && (rendered || until(cooldownKey)>now()))return;
  const wide=slot.clientWidth>=728;
  if(slot.clientWidth<240 || !limit(cooldownKey,3*minute))return;
  rendered=true;slot.classList.remove('pa-wait');
  const bar=element('div',title,'pa-label');
  const close=element('button',text('Hide ads for 24 h ×','Sembunyikan iklan 24 jam ×'));
  close.onclick=()=>{limit('quiet',day);removeDisplay();sync()};
  bar.append(close);
  display=frame(wide?'banner':'native',wide?'728':'100%',wide?90:145,()=>unavailable(retried));
  display.retried=retried;
  slot.replaceChildren(bar,display.el);
  // A filter can hide the frame before the provider has a chance to respond.
  if(display.el.offsetWidth===0 && slot.clientWidth>0)unavailable(retried);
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
  if(!slot)return;
  if(isGame){
   if(!eligible() || (!rendered && until(cooldownKey)>now())){clearResult();return}
  }else{
   const allowed=browsing();
   slot.hidden=offers.hidden=!allowed;
   if(!allowed){removeDisplay();closeOptions();return}
   details.hidden=!details.open && until('extra')>now();
  }
  const canLoad=!rendered && !details?.open && until(cooldownKey)<=now() && slot.clientWidth>=240;
  slot.classList.toggle('pa-wait',canLoad);
  if(display?.format==='banner' && slot.clientWidth<728){removeDisplay();clearResult();return}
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
   if(current===display)unavailable(current.retried);
   else if(current.format==='pop')removeExtra();
   else closeOptions();
  }else if(event==='size' && current===display && Number.isFinite(height) && height>=24){
   if(current.el.offsetWidth===0 && slot.clientWidth>0)return unavailable(current.retried);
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
  window.addEventListener('pagehide',clearResult);
  return;
 }
 details=element('details');
 options=element('div',null,'pa-options');
 details.append(element('summary',text('Optional ads','Iklan opsional')),
  element('p',text('Choose an Adsterra ad. Opening a new tab is optional.','Pilih iklan Adsterra. Membuka tab baru bersifat opsional.')),options);
 details.ontoggle=showOptions;
 offers.append(smartlink(),details);
 observe();
 window.addEventListener('storage',e=>{if(e.key===key('extra')){closeOptions();sync()}});
 window.addEventListener('pagehide',()=>{removeDisplay();closeOptions()});
})();
