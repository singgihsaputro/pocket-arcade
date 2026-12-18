// Keep the standalone download usable without a web origin.
(() => {
 if(typeof window==='undefined'||!window.isSecureContext||!/^https?:$/.test(location.protocol)||!('serviceWorker' in navigator))return;
 const bar=document.getElementById('appbar'),button=document.getElementById('install'),
       status=document.getElementById('connection'),guide=document.getElementById('howto');
 let promptEvent,installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 if(bar){
  bar.hidden=false;button.hidden=!!installed;
  addEventListener('beforeinstallprompt',e=>{
   e.preventDefault();promptEvent=e;button.hidden=false;guide.hidden=true
  });
  addEventListener('appinstalled',()=>{installed=true;button.hidden=true;guide.hidden=true;promptEvent=null});
  button.onclick=async()=>{
   if(promptEvent){
    let request=promptEvent;promptEvent=null;
    try{await request.prompt();await request.userChoice;return}catch{}
   }
   guide.hidden=!guide.hidden
  };
 }
 let ready=!!navigator.serviceWorker.controller,failed=false,update=false,reloading=false;
 const sw=navigator.serviceWorker;
 let current=sw.controller,registration,checking=false;
 function refresh(){
  if(!status)return;
  status.textContent=update?T('Update ready · applies at the menu','Pembaruan siap · aktif saat kembali ke menu'):
   ready?(navigator.onLine?T('Ready to play offline','Siap dimainkan offline'):T('Offline mode','Mode offline')):
   failed?T('Offline setup will retry automatically','Persiapan offline akan dicoba lagi'):T('Getting games ready for offline play…','Menyiapkan game offline…')
 }
 function apply(){
  if(!update||reloading||document.hidden||window.arcadeBusy?.()||document.querySelector('dialog[open], [role="dialog"]:not([hidden]) input:focus'))return;
  reloading=true;location.reload()
 }
 sw.addEventListener('controllerchange',()=>{
  const next=sw.controller;
  if(!next||next===current)return;
  if(current)update=true;
  current=next;refresh();apply()
 });
 async function check(){
  if(document.hidden||checking||!navigator.onLine)return;
  checking=true;
  try{
   if(!registration){
    registration=await sw.register('./sw.js',{scope:'./',updateViaCache:'none'});
    sw.ready.then(()=>{ready=true;refresh()})
   }else await registration.update();
   failed=false
  }catch{failed=true}
  finally{checking=false;refresh()}
 }
 function resume(){apply();if(!reloading)check()}
 addEventListener('online',resume);
 addEventListener('offline',refresh);
 addEventListener('pageshow',e=>{if(e.persisted)resume()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)resume()});
 setInterval(check,60000);
 setInterval(apply,1000);
 refresh();check()
})();
