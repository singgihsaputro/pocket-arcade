// Keep the standalone download usable without a web origin.
(() => {
 if(typeof window==='undefined'||!window.isSecureContext||!/^https?:$/.test(location.protocol)||!('serviceWorker' in navigator))return;
 const bar=document.getElementById('appbar'),button=document.getElementById('install'),
       status=document.getElementById('connection'),guide=document.getElementById('howto');
 let promptEvent,installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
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
 let ready=false,failed=false,update=false;
 function refresh(){
  status.textContent=update?T('Update available. Close every game tab, then open it again.','Pembaruan tersedia. Tutup semua tab game lalu buka lagi.'):
   ready?(navigator.onLine?T('Ready to play offline','Siap dimainkan offline'):T('Offline mode','Mode offline')):
   failed?T('Offline mode is not ready yet. Reload while online.','Mode offline belum tersedia. Muat ulang saat terhubung.'):T('Getting games ready for offline play…','Menyiapkan game offline…')
 }
 addEventListener('online',refresh);addEventListener('offline',refresh);refresh();
 navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(reg=>{
  function watch(){
   let worker=reg.installing;
   if(!worker)return;
   worker.addEventListener('statechange',()=>{
    if(worker.state==='redundant'&&!ready)failed=true;
    if(worker.state==='installed'&&navigator.serviceWorker.controller)update=true;
    refresh()
   })
  }
  reg.addEventListener('updatefound',watch);watch();update=!!reg.waiting;
  return navigator.serviceWorker.ready
 }).then(()=>{ready=true;refresh()}).catch(()=>{failed=true;refresh()})
})();
