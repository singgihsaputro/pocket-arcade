// Asks for the player's email once before the first game, then records visits and game starts.
// Records go to api/player and api/play (Cloudflare Pages Functions in functions/). On a host
// without those endpoints, such as GitHub Pages, the requests fail quietly and play goes on.
(() => {
 const KEY='pocket-player-email',SEEN='pocket-player-visit';
 const valid=v=>v.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
 let email='';
 try{email=localStorage.getItem(KEY)||''}catch{}
 if(!valid(email))email='';
 const send=(path,body)=>{
  try{
   fetch(new URL(path,document.baseURI),{method:'POST',keepalive:true,
    headers:{'content-type':'application/json'},body:JSON.stringify(body)}).catch(()=>{})
  }catch{}
 };
 globalThis.PAplayer={
  get email(){return email},
  // Called by the games when a round starts. id is the cartridge id, such as rimbagem or ps1.
  play(id){if(email&&/^[a-z0-9-]{1,40}$/.test(String(id)))send('api/play',{email,game:String(id)})}
 };
 // The tests and the standalone build run the games without a real page: nothing to show there.
 if(typeof HTMLElement!=='function'||typeof document!=='object'||!document.body||!document.body.insertAdjacentHTML)return;
 const page=/\/classic(\.html)?$/.test(location.pathname)?'classic':'3d';
 const visit=()=>{
  try{if(sessionStorage.getItem(SEEN))return;sessionStorage.setItem(SEEN,'1')}catch{}
  send('api/player',{email,page})
 };
 if(email){visit();return}

 document.head.insertAdjacentHTML('beforeend',`<style>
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
#pa-gate button{width:100%;min-height:50px;border:0;border-radius:14px;background:#4b3fe0;color:#fff;font:inherit;
 font-size:17px;font-weight:800;cursor:pointer}
#pa-gate button:hover{background:#3d31c9}
#pa-gate small{display:block;margin-top:14px;font-size:12.5px;line-height:1.5;color:#6a6888}
</style>`);
 document.body.insertAdjacentHTML('beforeend',`<div id="pa-gate" role="dialog" aria-modal="true" aria-labelledby="pa-gate-t">
<form novalidate><h2 id="pa-gate-t">Selamat datang di Pocket Arcade</h2>
<p>Masukkan email kamu untuk mulai bermain.</p>
<label for="pa-gate-e">Email</label>
<input id="pa-gate-e" type="email" name="email" autocomplete="email" inputmode="email" maxlength="254" placeholder="nama@contoh.com" required>
<div class="err" id="pa-gate-x" role="alert"></div>
<button type="submit">Mulai main</button>
<small>Email kamu dan game yang kamu mainkan dicatat oleh pemilik situs untuk statistik pemain.</small>
</form></div>`);
 const gate=document.getElementById('pa-gate'),input=document.getElementById('pa-gate-e'),
       err=document.getElementById('pa-gate-x'),rest=[...document.body.children].filter(el=>el!==gate);
 // Keep the console still while the form is open: no clicks, focus or game keys reach it.
 rest.forEach(el=>el.inert=true);
 const block=e=>{if(!gate.contains(e.target))e.stopImmediatePropagation();else e.stopPropagation()};
 addEventListener('keydown',block,true);addEventListener('keyup',block,true);
 gate.querySelector('form').addEventListener('submit',e=>{
  e.preventDefault();
  const value=input.value.trim().toLowerCase();
  if(!valid(value)){err.textContent='Tulis alamat email yang lengkap, misalnya nama@contoh.com.';input.focus();return}
  email=value;
  try{localStorage.setItem(KEY,email)}catch{}
  removeEventListener('keydown',block,true);removeEventListener('keyup',block,true);
  rest.forEach(el=>el.inert=false);gate.remove();
  visit()
 });
 input.addEventListener('input',()=>{err.textContent=''});
 setTimeout(()=>input.focus(),0);
})();
