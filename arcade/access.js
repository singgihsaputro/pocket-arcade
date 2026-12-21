// Independent of ad inventory, frequency caps and whether the player has scrolled.
(() => {
 if(typeof window==='undefined' || location.origin!=='https://pocket-arcade.singdev.workers.dev')return;
 // Meta ad visitors get the page without the lock (arcade/campaign.js).
 if(window.PAcampaign?.paid)return;
 const tr=window.T||((en)=>en);
 const probe=document.createElement('div');
 probe.setAttribute('aria-hidden','true');
 probe.style.cssText='position:fixed;left:-30px;top:0;width:4px;height:4px;pointer-events:none';
 const sample=document.createElement('div');
 sample.style.cssText='width:4px;height:4px';
 sample.className='adsbox ad-banner ad-placement ad-unit pub_300x250 text-ad';
 probe.append(sample);document.body.append(probe);
 let pending=true,denied=false,modal,checking=false,missing=false;
 function filtered(){
  return probe.offsetHeight>0 && (!sample.offsetHeight || !sample.offsetWidth ||
   getComputedStyle(sample).visibility==='hidden' || getComputedStyle(sample).opacity==='0');
 }
 function show(){
  if(!modal){
   modal=document.createElement('dialog');modal.id='pa-access';
   modal.setAttribute('aria-labelledby','pa-access-title');
   modal.innerHTML='<small>POCKET ARCADE</small><h2 id="pa-access-title"></h2><p></p><button type="button"></button>';
   const style=document.createElement('style');
   style.textContent=`
    #pa-access{position:fixed;inset:0;margin:auto;padding:28px;width:min(410px,90vw);max-height:92dvh;overflow:auto;
      color:#f8fafc;background:#141932;border:1px solid #969dec66;border-radius:24px;text-align:center;
      font:500 15px/1.5 system-ui;box-shadow:0 20px 80px #0008}
    #pa-access::backdrop{background:#05071de8;backdrop-filter:blur(6px)}
    #pa-access small{color:#84ffdf;font:800 11px system-ui;letter-spacing:3px}
    #pa-access h2{font:800 24px/1.15 system-ui;color:#fff;margin:12px 0}
    #pa-access p{font:500 15px/1.5 system-ui;color:#c7cde7;margin:10px 0 22px}
    #pa-access button{font:800 16px system-ui;padding:14px;width:100%;background:#ffde56;color:#1c1837;border:0;border-radius:14px;cursor:pointer}
    #pa-access button:disabled{opacity:.65}`;
   document.head.append(style);
   modal.addEventListener('cancel',e=>e.preventDefault());
   modal.querySelector('button').onclick=()=>check(true);
   document.body.append(modal);
  }
  modal.querySelector('h2').textContent=denied?tr('Allow ads to play','Izinkan iklan untuk bermain'):tr('Checking access…','Memeriksa akses…');
  modal.querySelector('p').textContent=denied?tr(
   'Ads appear to be blocked. Allow ads for this site in your browser or ad blocker, or turn off an ad-blocking Private DNS such as AdGuard DNS, then check again. No ad clicks required.',
   'Iklan tampaknya diblokir. Izinkan iklan untuk situs ini di browser atau pemblokir iklan, atau matikan Private DNS pemblokir iklan seperti AdGuard DNS, lalu periksa ulang. Tidak perlu mengeklik iklan.'
  ):tr('Please wait a moment.','Tunggu sebentar.');
  const button=modal.querySelector('button');
  button.textContent=checking?tr('Checking…','Memeriksa…'):tr('Check again','Periksa ulang');
  button.disabled=checking;
  if(!modal.open)modal.showModal();
 }
 function block(){
  denied=true;pending=false;show();window.PAsponsors?.sync();
 }
 function allow(){
  if(!denied && !pending && filtered())block();
  if(denied || pending){show();return false}
  return true;
 }
 window.PAaccess={allow,block,get locked(){return pending||denied}};
 // A first-party script probe checks network filters without generating an ad view.
 // If the site itself is unreachable, keep previously installed offline games usable.
 function loadProbe(){
  // Load as a script so rules specific to script requests are also checked.
  return new Promise(resolve=>{
   const script=document.createElement('script');
   const finish=ok=>{
    clearTimeout(timer);script.remove();resolve(ok);
   };
   const timer=setTimeout(()=>finish(false),4500);
   script.onload=()=>finish(script.dataset.loaded==='yes');
   script.onerror=()=>finish(false);
   script.src='ads.js';
   document.head.append(script);
  });
 }
 // Blockers, Brave Shields and DNS filters such as AdGuard DNS usually stop the provider's domain,
 // not this site's own files. Preloading the banner tag fetches it as a script without running it,
 // so it is no ad view. A slow answer is never a block: blocked requests fail at once.
 // Keep this address in step with arcade/sponsor-frame.html.
 const PROVIDER='https://bauval.org/22/be24378d4275276573fbf4d429365caa';
 function preload(){
  return new Promise(resolve=>{
   const link=document.createElement('link');
   const finish=ok=>{
    clearTimeout(timer);link.remove();resolve(ok);
   };
   const timer=setTimeout(()=>finish(true),6000);
   link.onload=()=>finish(true);
   link.onerror=()=>finish(false);
   link.rel='preload';link.as='script';link.href=PROVIDER;
   document.head.append(link);
  });
 }
 // One retry, so a single dropped request does not lock anyone out.
 async function providerReachable(){
  if(await preload())return true;
  await new Promise(resolve=>setTimeout(resolve,1200));
  return preload();
 }
 async function check(retry=false){
  if(checking)return;
  checking=true;
  if(retry)show();
  let blocked=filtered();
  if(!blocked && navigator.onLine){
   if(!await loadProbe() || !await providerReachable()){
    try{
     // HEAD bypasses the service worker's offline GET response.
     const control=await fetch('arcade/access.js',{method:'HEAD',cache:'no-store',signal:AbortSignal.timeout?.(3500)});
     blocked=control.ok && navigator.onLine;
    }catch{blocked=denied}
   }
  }else if(!blocked && !navigator.onLine)blocked=denied;
  checking=false;pending=false;
  if(missing && retry){location.reload();return}
  if(missing || blocked || filtered() || (denied && !retry))return block();
  denied=false;
  if(modal?.open)modal.close();
  window.PAsponsors?.sync();
 }
 // A real modal protects pointer and touch input. Stop keyboard shortcuts outside it.
 for(const type of ['keydown','keyup','pointerdown','click']){
  addEventListener(type,e=>{
   if(!pending && !denied && type!=='keyup' && filtered())block();
   if(!denied && !pending)return;
   if(modal?.contains(e.target)){if(type==='keydown'||type==='keyup')e.stopImmediatePropagation();return}
   e.preventDefault();e.stopImmediatePropagation();show();
  },true);
 }
 setInterval(()=>{
  if(document.hidden)return;
  if(denied){if(!modal?.open)show()}
  else if(filtered())block();
 },2000);
 addEventListener('online',()=>check());
 addEventListener('pageshow',e=>{if(e.persisted)check()});
 document.addEventListener('DOMContentLoaded',()=>{
  if(!window.PAsponsors && window.ResizeObserver && window.IntersectionObserver){missing=true;block()}
 });
 check();
})();
