// The first four games are free. Starting any other game asks once for the player's email, which
// unlocks every game in this browser. Visits and game starts of players with an email go to
// api/player and api/play, answered by the Cloudflare Worker in worker/. On a host without those
// endpoints the requests fail quietly and play goes on.
(() => {
 // Cartridge ids that never need an email: the first four in both the 3D and the classic rack.
 const FREE=['foxrun','starpatrol','serpent','brickfall'];
 // arcade/lang.js provides T(English, Indonesian); without it the form stays in English.
 const T=typeof globalThis.T==='function'?globalThis.T:en=>en;
 const KEY='pocket-player-email',SEEN='pocket-player-visit';
 const valid=v=>v.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
 // The tests and the standalone build run the games without a real page: nothing is locked there.
 const live=typeof HTMLElement==='function'&&typeof document==='object'&&!!document.body&&!!document.body.insertAdjacentHTML;
 let email='';
 try{email=localStorage.getItem(KEY)||''}catch{}
 if(!valid(email))email='';
 const send=(path,body)=>{
  try{
   fetch(new URL(path,document.baseURI),{method:'POST',keepalive:true,
    headers:{'content-type':'application/json'},body:JSON.stringify(body)}).catch(()=>{})
  }catch{}
 };
 const marked=new Set();
 let open=null;
 const api={
  free:FREE.slice(),
  get email(){return email},
  // True when this game needs an email first.
  locked(id){return live&&!email&&!FREE.includes(String(id))},
  // Shows a lock on a cartridge button while its game is locked.
  mark(el,id){
   if(!api.locked(id)||!el||!el.insertAdjacentHTML)return;
   if(getComputedStyle(el).position==='static')el.style.position='relative';
   el.insertAdjacentHTML('beforeend','<span class="pa-lock" title="'+T('Enter your email to unlock','Isi email untuk membuka')+'">🔒<span class="pa-sr"> '+T('(locked)','(terkunci)')+'</span></span>');
   marked.add(el)
  },
  // Runs then() now if the game is open, or after the player enters an email.
  ask(then){if(email||!live){then&&then();return}show(then)},
  // Called by the games when a round starts. id is the cartridge id, such as rimbagem or ps1.
  play(id){if(email&&/^[a-z0-9-]{1,40}$/.test(String(id)))send('api/play',{email,game:String(id)})}
 };
 globalThis.PAplayer=api;
 if(!live)return;
 const page=/\/classic(\.html)?$/.test(location.pathname)?'classic':'3d';
 const visit=()=>{
  try{if(sessionStorage.getItem(SEEN))return;sessionStorage.setItem(SEEN,'1')}catch{}
  send('api/player',{email,page})
 };
 if(email)visit();

 document.head.insertAdjacentHTML('beforeend',`<style>
.pa-lock{position:absolute;top:6px;right:7px;z-index:2;display:grid;place-items:center;width:24px;height:24px;border-radius:50%;
 background:rgba(12,12,30,.78);font-size:12px;line-height:1;pointer-events:none}
.pa-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
#pa-gate{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:20px;
 background:rgba(9,10,24,.82);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
#pa-gate form{width:min(400px,100%);box-sizing:border-box;padding:28px 24px 22px;border-radius:22px;
 background:#fffaf0;color:#1b1a33;box-shadow:0 24px 60px rgba(0,0,0,.45)}
#pa-gate h2{margin:0 0 6px;font-size:24px;line-height:1.2;font-weight:800}
#pa-gate p{margin:0 0 16px;font-size:15px;line-height:1.5;color:#4a4867}
#pa-gate label{display:block;margin:0 0 6px;font-size:14px;font-weight:700}
#pa-gate input{display:block;width:100%;box-sizing:border-box;min-height:48px;padding:10px 14px;border:2px solid #c9c5e4;
 border-radius:12px;background:#fff;color:#1b1a33;font:inherit;font-size:17px}
#pa-gate input:focus{outline:none;border-color:#4b3fe0;box-shadow:0 0 0 3px rgba(75,63,224,.25)}
#pa-gate .err{min-height:20px;margin:6px 0 4px;font-size:14px;color:#c0262d}
#pa-gate button{display:block;width:100%;min-height:50px;border:0;border-radius:14px;background:#4b3fe0;color:#fff;font:inherit;
 font-size:17px;font-weight:800;cursor:pointer}
#pa-gate button:hover{background:#3d31c9}
#pa-gate button.later{min-height:44px;margin-top:8px;background:transparent;color:#4b3fe0;font-size:15px}
#pa-gate button.later:hover{background:rgba(75,63,224,.08)}
#pa-gate small{display:block;margin-top:12px;font-size:12.5px;line-height:1.5;color:#6a6888}
</style>`);

 function show(then){
  if(open){open.then=then;return}
  const back=document.activeElement;
  document.body.insertAdjacentHTML('beforeend',`<div id="pa-gate" role="dialog" aria-modal="true" aria-labelledby="pa-gate-t">
<form novalidate><h2 id="pa-gate-t">${T('Unlock every game','Buka semua game')}</h2>
<p>${T('The first four games are ready to play. Enter your email to unlock all the others.','Empat game pertama bisa langsung dimainkan. Masukkan email kamu untuk membuka semua game lainnya.')}</p>
<label for="pa-gate-e">Email</label>
<input id="pa-gate-e" type="email" name="email" autocomplete="email" inputmode="email" maxlength="254" placeholder="${T('name@example.com','nama@contoh.com')}" required>
<div class="err" id="pa-gate-x" role="alert"></div>
<button type="submit">${T('Unlock and play','Buka dan main')}</button>
<button type="button" class="later">${T('Not now','Nanti saja')}</button>
<small>${T('The site owner records your email and the games you play for player statistics.','Email kamu dan game yang kamu mainkan dicatat oleh pemilik situs untuk statistik pemain.')}</small>
</form></div>`);
  const gate=document.getElementById('pa-gate'),input=document.getElementById('pa-gate-e'),
        err=document.getElementById('pa-gate-x'),rest=[...document.body.children].filter(el=>el!==gate);
  // Keep the console still while the form is open: no clicks, focus or game keys reach it.
  rest.forEach(el=>el.inert=true);
  const block=e=>{
   if(e.type==='keydown'&&e.key==='Escape'){e.preventDefault();close()}
   if(!gate.contains(e.target))e.stopImmediatePropagation();else e.stopPropagation()
  };
  addEventListener('keydown',block,true);addEventListener('keyup',block,true);
  function close(){
   removeEventListener('keydown',block,true);removeEventListener('keyup',block,true);
   rest.forEach(el=>el.inert=false);gate.remove();open=null;
   try{back&&back.focus&&back.focus()}catch{}
  }
  open={then};
  gate.querySelector('.later').addEventListener('click',close);
  gate.addEventListener('click',e=>{if(e.target===gate)close()});
  gate.querySelector('form').addEventListener('submit',e=>{
   e.preventDefault();
   const value=input.value.trim().toLowerCase();
   if(!valid(value)){err.textContent=T('Enter a full email address, such as name@example.com.','Tulis alamat email yang lengkap, misalnya nama@contoh.com.');input.focus();return}
   email=value;
   try{localStorage.setItem(KEY,email)}catch{}
   marked.forEach(el=>el.querySelectorAll('.pa-lock').forEach(n=>n.remove()));marked.clear();
   const next=open.then;
   close();visit();
   if(typeof next==='function')next()
  });
  input.addEventListener('input',()=>{err.textContent=''});
  setTimeout(()=>input.focus(),0);
 }
})();
