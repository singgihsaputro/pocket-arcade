(()=>{
 'use strict';
 const $=id=>document.getElementById(id),V=Volley,canvas=$('field');
 const arenas=[T('Clover Creek','Lembah Semanggi'),T('Sunset Dunes','Bukit Senja'),T('Firefly Ridge','Puncak Kunang'),
  T('Crystal Pass','Celah Kristal'),T('Blossom Vale','Lembah Sakura'),T('Ember Keep','Benteng Bara'),
  T('Bamboo Grove','Hutan Bambu'),T('Amethyst Cave','Gua Kecubung'),T('Sun Citadel','Istana Surya'),
  T('Frost Pines','Pinus Es'),T('Honey Canyon','Ngarai Madu'),T('Lost Aqueduct','Saluran Kuno'),
  T('Ash Valley','Lembah Abu'),T('Cactus Flats','Padang Kaktus'),T('Midnight Pines','Pinus Malam'),
  T('Amber Hive','Sarang Ambar'),T('Moon Ruins','Reruntuhan Bulan'),T('Ice Volcano','Gunung Es'),
  T('Mirage Pass','Celah Fatamorgana'),T('Emerald Forest','Hutan Zamrud'),T('Rose Hive','Sarang Mawar'),
  T('Magma Gate','Gerbang Magma'),T('Star Craters','Kawah Bintang'),T('Golden Frontier','Benteng Emas')];
 const total=arenas.length;
 const obstacles={
  deck:T('Bridge','Jembatan'),moss:T('Arch','Lengkung'),pillar:T('Pillar','Pilar'),
  cap:T('Mushroom','Jamur'),stem:T('Mushroom','Jamur'),island:T('Island','Pulau'),
  barrel:T('Barrel','Tong'),crate:T('Crate','Peti'),pencil:T('Pencil','Pensil'),crystal:T('Crystal','Kristal')
 };
 const names=[T('Seed','Biji'),T('Berries','Beri'),T('Frost','Es'),T('Sap','Getah'),T('Bolt','Petir'),T('Meteor','Meteor'),T('Solar','Surya'),
  T('Rocket','Roket'),T('Big bomb','Bom besar'),T('Drill','Bor'),T('Cluster','Gugus'),T('Quake','Gempa'),'Nova'];
 const labels={
  drill:[T('Drill charge','Bor tanah'),T('Cuts a narrow, deep pit ×2','Lubang sempit dan dalam ×2')],
  cluster:[T('Cluster bomb','Bom gugus'),T('Splits into five at the apex ×2','Pecah jadi lima di puncak ×2')],
  boots:[T('Trail boots','Sepatu jelajah'),T('Walk 9 m per turn','Berjalan 9 m tiap giliran')],
  quake:[T('Quake','Gempa'),T('20 m wide shockwave ×2','Gelombang selebar 20 m ×2')],
  titan:[T('Titan armor','Armor titan'),'+125 '+T('shield','perisai')],
  rockets:[T('Rocket rack','Rak roket'),T('Two extra rockets','Dua roket tambahan')],
  amp:[T('Amplifier','Penguat'),T('+24% special ammo damage','Serangan peluru spesial +24%')],
  bombs:[T('Bomb crate','Peti bom'),T('Two extra big bombs','Dua bom besar tambahan')],
  leech:[T('Siphon','Penyerap'),T('Heal 19% of HP dealt','Pulih 19% dari HP yang dikurangi')],
  nova:[T('Nova battery','Baterai nova'),T('Triple rocket salvo ×2','Tiga roket sekaligus ×2')],
  leaf:[T('Leaf armor','Armor daun'),'+26 '+T('shield','perisai')],
  berry:[T('Berry trio','Trio beri'),T('Fires 3 berries ×2','Tiga peluru sekaligus ×2')],
  frost:[T('Frost bomb','Bom es'),T('Freezes the next attack (−40%) ×2','Bekukan serangan berikutnya (−40%) ×2')],
  core:[T('Power core','Inti tenaga'),T('+25% damage on every hit','Semua serangan +25%')],
  sap:[T('Healing sap','Getah penyembuh'),T('Recover 24 HP on hit ×2','Pulih 24 HP jika kena ×2')],
  steel:[T('Steel armor','Armor baja'),'+60 '+T('shield','perisai')],
  bolt:[T('Lightning','Kilat'),T('Ignores wind ×3','Terbang tanpa efek angin ×3')],
  meteor:['Meteor',T('Huge blast, 62 damage ×2','Ledakan raksasa, 62 kerusakan ×2')],
  regen:[T('Regeneration','Regenerasi'),T('Recover 9 HP each turn','Pulih 9 HP tiap giliran')],
  sun:[T('Solar storm','Badai surya'),T('Three explosive orbs ×2','Tiga bola ledak ×2')],
  crown:[T('Royal armor','Armor raja'),'+90 '+T('shield','perisai')]
 };
 const forms=[...document.querySelectorAll('[data-form]')];
 const formNames=['',T('Solar','Surya'),T('Storm','Badai'),T('Lunar','Bulan')];
 const formBuffs=['',T('+50% damage','Serangan +50%'),T('No wind · +35% radius','Tanpa angin · Radius +35%'),T('+35 armor · Thaw','Perisai +35 · Cairkan es')];
 const weapons=[...document.querySelectorAll('[data-shot]')];
 let view,s,arena=0,duo=false,menu=true,dialog='',previous=0,time=0,sound=true,audio,drag=null;
 let save,email,sessionTag,busy=false,draft=[],tick=0,won=false,prior=0;
 const num=n=>String(n).padStart(2,'0');
 const rewards=n=>V.items.filter(i=>i.unlock===n).map(i=>labels[i.id][0]).join(', ')||T('Capacity +1','Kapasitas +1');
 let room=null,ply=0,pending=false,pollTimer,epoch=0;
 window.arcadeBusy=()=>!menu||!!dialog||!!room||pending||busy;
 const unlocked=()=>Math.min(arenas.length-1,save.cleared);
 async function api(op,body={}){
  const response=await fetch('/api/reborn/'+op,{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',
   body:JSON.stringify({sessionTag,revision:save?.revision,...body}),signal:AbortSignal.timeout(15000)});
  const data=await response.json();
  if(!response.ok)throw Error(data.error||'network');
  return data
 }
 function problem(e){
  switch(e.message){
   case 'configuration':return T('Google sign-in is not configured.','Login Google belum dikonfigurasi.');
   case 'google':return T('Google sign-in expired. Retry to sign in.','Login Google kedaluwarsa. Silakan coba lagi.');
   case 'session':return T('Session expired. Reload to sign in.','Sesi habis. Muat ulang untuk masuk.');
   case 'conflict':return T('Save changed on another tab. Reload to sync.','Progres berubah di tab lain. Muat ulang untuk sinkronisasi.');
   default:return T('Connection failed. Please retry.','Koneksi gagal. Silakan coba lagi.')
  }
 }
 function enter(data){
  sessionTag=data.sessionTag;email=data.email;save=data.save;arena=unlocked();$('auth').hidden=true;$('setup').hidden=false;
  switchScene(true);if(location.hash.startsWith('#room='))showRoom()
 }
 function authError(e){
  $('message').textContent=problem(e);$('refresh').hidden=false;$('google').replaceChildren()
 }
 async function connect(){
  try{
   const data=await api('session');
   if(data.save){enter(data);return}
   const script=document.createElement('script');
   script.src='https://accounts.google.com/gsi/client';script.async=true;
   await new Promise((ok,fail)=>{const deadline=setTimeout(fail,25000);
    script.onload=()=>{clearTimeout(deadline);ok()};script.onerror=()=>{clearTimeout(deadline);fail()};document.head.appendChild(script)});
   google.accounts.id.initialize({client_id:data.client,nonce:data.nonce,ux_mode:'popup',auto_select:false,
    callback:async result=>{
     $('message').textContent=T('Loading your campaign…','Memuat kampanye…');
     try{enter(await api('login',{credential:result.credential}))}catch(e){authError(e)}
    }});
   google.accounts.id.renderButton($('google'),{theme:'outline',shape:'pill',size:'large',locale:PAlang.code});
   $('message').textContent=T('Sign in to save progress. We record your Google email, sign-ins and game activity for 30 days for player statistics.','Masuk untuk menyimpan progres. Untuk statistik pemain, kami mencatat email Google, login, dan aktivitas game selama 30 hari.')
  }catch(e){authError(e)}
 }
 $('refresh').onclick=()=>location.reload();
 try{sound=localStorage.getItem('pocket-arcade-snd')!=='0'}catch{}
 try{view=Garden(canvas)}catch(err){
  console.error(err);
  $('loading').textContent=T('This game needs WebGL. Try a browser with hardware acceleration.','Game ini perlu WebGL. Gunakan browser dengan akselerasi grafis.');
  $('loading').style.pointerEvents='none';$('lobby').hidden=true;return
 }
 let master,noiseBuffer;
 function audioReady(){
  if(!sound)return false;
  try{
   audio??=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{});
   if(!master){
    master=audio.createGain();master.gain.value=.68;
    const limit=audio.createDynamicsCompressor();limit.threshold.value=-14;
    master.connect(limit).connect(audio.destination);
    noiseBuffer=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
    const wave=noiseBuffer.getChannelData(0);
    for(let i=0;i<wave.length;i++)wave[i]=Math.random()*2-1
   }
   return true
  }catch{return false}
 }
 function voice(hz,end,len,volume,delay=0,wave='sine',pan=0){
  if(!audioReady())return;
  const t=audio.currentTime+delay,env=audio.createGain(),spatial=audio.createStereoPanner();
  spatial.pan.value=V.cap(pan,-.85,.85);env.connect(spatial).connect(master);
  let src,freq;
  if(wave==='noise'){
   src=audio.createBufferSource();src.buffer=noiseBuffer;
   const filter=audio.createBiquadFilter();filter.type='bandpass';filter.Q.value=.8;
   freq=filter.frequency;src.connect(filter).connect(env)
  }else{
   src=audio.createOscillator();src.type=wave;freq=src.frequency;src.connect(env)
  }
  freq.setValueAtTime(hz,t);freq.exponentialRampToValueAtTime(end,t+len);
  env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(volume,t+.008);
  env.gain.exponentialRampToValueAtTime(.0001,t+len);
  src.start(t);src.stop(t+len+.01)
 }
 function note(hz,len=.11,slide=1.4,wait=0){voice(hz,hz*slide,len,.15,wait,'triangle')}
 function launchSound(type){
  const pan=s.turn?.62:-.62;
  voice(164,42,.25,.45,0,'sine',pan);
  voice(2900,240,.26,.46,0,'noise',pan);
  const hz=[720,960,1450,840,2230,390,1070,340,225,1180,510,170,555][type];
  for(let j=0;j<s.shots.length;j++)voice(hz+j*130,hz*.23,.38,.105,j*.052,'triangle',pan);
  if(type===7||type===12){voice(155,1020,.95,.36,0,'noise',pan);voice(160,620,.75,.19,.08,'sawtooth',pan)}
  if(type===8||type===11)voice(260,42,.51,.49,0,'triangle',pan);
  voice(440,1430,.59,.08,.075,'noise',-pan*.3)
 }
 function impactSound(e){
  const pan=e.x/(s.width/2),large=[5,8,9,11,12].includes(e.type);
  voice(large?108:162,33,large?.83:.44,.53,0,'sine',pan);
  voice(1800,85,large?.88:.52,.65,0,'noise',pan);
  voice(340,72,.5,.24,.066,'noise',pan);
  if(e.blocked)voice(1072,805,.29,.15,.01,'triangle',pan);
  if(e.type===2||e.type===6){
   [1046,1568,2093,2637,3136].forEach((f,i)=>voice(f,f*.97,.41,.085,i*.035,'sine',pan))
  }else if(e.type===4){
   for(let i=0;i<4;i++)voice(6100,500,.13,.38,i*.052,'noise',pan)
  }else if(e.type===3)[523,659,784].forEach((f,i)=>voice(f,f*1.03,.33,.14,i*.072,'sine',pan));
  else if(e.damage)voice(650,840,.15,.115,.085,'triangle',pan)
 }
 function setSound(){
  $('sound').setAttribute('aria-pressed',String(sound));$('waves').style.opacity=sound?'1':'.12'
 }
 $('sound').onclick=()=>{sound=!sound;if(master)master.gain.value=sound?.68:0;setSound();note(620);try{localStorage.setItem('pocket-arcade-snd',sound?'1':'0')}catch{}};
 setSound();
 const player=()=>s.ants[s.turn];
 const active=()=>!menu&&!dialog&&!pending&&myTurn()&&s.phase==='aim';
 const myTurn=()=>!room||room.seat===s.turn;
 const roomError=e=>({
  code:T('Enter all 8 characters.','Masukkan 8 karakter kode.'),
  closed:T('Room closed or expired.','Room ditutup atau kedaluwarsa.'),
  full:T('Both seats are taken.','Room sudah penuh.'),
  private:T('Join with your code first.','Masuk dengan kode room dahulu.'),
  stage:T('Select an unlocked arena first.','Pilih arena yang terbuka dahulu.'),
  shot:T('That shot is unavailable.','Peluru tidak tersedia.')
 })[e.message]||problem(e);
 const invite=()=>location.origin+location.pathname+'#room='+room.code;
 function showRoom(){
  dialog='room';$('lobby').inert=document.querySelector('header').inert=true;
  $('rooms').hidden=false;$('waiting').hidden=true;$('findRoom').hidden=false;
  $('roomStatus').textContent=T('Both players use their own saved gear.','Kedua pemain memakai perlengkapan masing-masing.');
  $('code').value=location.hash.match(/^#room=([A-F0-9]{8})$/)?.[1]||'';
  $('host').disabled=arena>unlocked();
  if($('code').value)$('join').focus();
  else if($('host').disabled){$('roomStatus').textContent=roomError(Error('stage'));$('code').focus()}
  else $('host').focus()
 }
 function forgetRoom(){
  epoch++;clearTimeout(pollTimer);room=null;ply=0;pending=false;
  if(location.hash.startsWith('#room='))history.replaceState(null,'',location.pathname+location.search);
  $('rooms').hidden=true;$('leaving').disabled=false;
  mode(false);arena=Math.min(arena,unlocked());switchScene(true)
 }
 async function leaveRoom(){
  if(room){
   epoch++;clearTimeout(pollTimer);pending=true;
   const id=room.code;
   try{await api('room-leave',{code:id})}catch{}
  }
  forgetRoom()
 }
 function schedule(ms=1900){
  clearTimeout(pollTimer);
  if(room)pollTimer=setTimeout(poll,ms)
 }
 function applyRoom(data){
  const first=!room;
  room=data;
  if(first)history.replaceState(null,'','#room='+data.code);
  const game=data.game;
  if(game.kits.length<2){
   $('findRoom').hidden=true;$('waiting').hidden=false;
   $('inviteCode').textContent=data.code;
   if(first)$('roomStatus').textContent=T('Waiting for a friend…','Menunggu teman…');
   schedule();return
  }
  if(menu){
   $('rooms').hidden=true;duo=true;arena=game.stage;
   ply=game.moves.length;
   switchScene(false);
   if(s.phase==='end'){popup('end');return}
  }else if(s.phase==='aim'&&game.moves.length>ply){
   const input=game.moves[ply];
   if(V.move(s,input,!myTurn())){ply++;if(s.phase==='walk')sync(T('Rival moving…','Lawan bergerak…'));else onLaunch()}
  }
  if(ply>=120&&s.phase==='aim'){popup('draw');return}
  if(s.phase!=='end')schedule(myTurn()?4600:1600)
 }
 async function poll(){
  if(!room||s.phase==='end'||dialog==='draw')return;
  if(document.hidden||pending||(!menu&&(s.phase!=='aim'||dialog))){schedule();return}
  const id=epoch;
  try{
   const data=await api('room-get',{code:room.code});
   if(id!==epoch||pending||dialog==='pause')return;
   applyRoom(data)
  }catch(e){
   if(id!==epoch)return;
   if(['closed','session','private'].includes(e.message)){
    forgetRoom();$('state').textContent=roomError(e);return
   }
   $(menu?'roomStatus':'notice').textContent=T('Reconnecting…','Menyambung kembali…');
   schedule(3500)
  }
 }
 async function roomAction(host){
  if(window.PAaccess && !PAaccess.allow())return;
  if(pending)return;
  audioReady();pending=true;
  $('host').disabled=$('join').disabled=$('leaving').disabled=true;
  $('roomStatus').textContent=T('Connecting…','Menyambungkan…');
  try{
   applyRoom(await api(host?'room-create':'room-join',{stage:arena,code:$('code').value.trim().toUpperCase()}))
  }catch(e){$('roomStatus').textContent=roomError(e)}
  finally{pending=false;$('host').disabled=arena>unlocked();$('join').disabled=$('leaving').disabled=false;if(!menu)sync()}
 }
 async function sendShot(){
  const id=++epoch;
  pending=true;clearTimeout(pollTimer);drag=null;sync(T('Sending shot…','Mengirim tembakan…'));
  try{
   const data=await api('room-fire',{code:room.code,ply,shot:V.shotInput(s)});
   if(id!==epoch)return;
   pending=false;applyRoom(data);canvas.focus()
  }catch(e){
   if(id!==epoch)return;
   pending=false;sync(roomError(e));schedule(300)
  }
 }
 $('online').onclick=showRoom;
 $('host').onclick=()=>roomAction(true);
 $('join').onclick=()=>roomAction(false);
 $('code').onkeydown=e=>{if(e.key==='Enter')$('join').click()};
 $('leaving').onclick=leaveRoom;
 $('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(invite());$('roomStatus').textContent=T('Invite link copied!','Tautan undangan disalin!')}
  catch{$('roomStatus').textContent=invite()}
 };

 let transitioning=0;
 function refreshLobby(){
  const stage=V.stages[arena],locked=arena>unlocked();
  $('name').textContent=arenas[arena];
  $('number').textContent=(duo?'ARENA ':'STAGE ')+num(arena+1)+' / '+total+' · '+stage.width+' m'+(arena<save.cleared?' ✓':'');
  $('intel').textContent=locked?T('Clear stage ','Selesaikan stage ')+arena+T(' to unlock',' untuk membuka'):
   duo?T('One device · Matching gear','Satu perangkat · Perlengkapan sama'):
   stage.enemies+T(stage.enemies===1?' enemy':' enemies',' musuh')+' · '+(save.best[arena]?
   T('Best • ','Rekor • ')+save.best[arena]+T(' shots',' tembakan'):T('Reward • ','Hadiah • ')+rewards(arena+1));
  $('gear').textContent=T('Loadout','Perlengkapan')+'   ⚡ '+V.loadout(save.gear,save.cleared).used+' / '+V.capacity(save.cleared)+'   ›';
  $('play').textContent=locked?T('Locked','Terkunci'):duo?T('Start duel','Mulai duel'):T('Play stage ','Main stage ')+num(arena+1);
  for(const id of ['gear','play','prev','next','solo','duo','online','account','help'])$(id).disabled=busy||(id==='play'&&locked)
 }
 function switchScene(lobby){
  window.PAsponsors?.clearResult?.();
  transitioning=!lobby&&menu&&!matchMedia('(prefers-reduced-motion:reduce)').matches?.53:0;
  stopWalk();menu=lobby;drag=null;dialog='';tick=0;won=false;
  $('stage').classList.toggle('battle',!lobby);
  $('lobby').inert=$('hud').inert=document.querySelector('header').inert=false;
  $('lobby').hidden=$('back').hidden=!lobby;
  $('hud').hidden=$('pause').hidden=lobby;
  $('shade').hidden=true;$('lang').hidden=!lobby;$('state').textContent='';
  s=room&&!lobby?V.duel(room.game):V.create(arena,duo,V.seeded(save?.seed||77),save?.gear||[]);view.reset(s,lobby);
  if(!save)return;
  refreshLobby();
  if(!menu){
   // Show the terrain before aiming on wide screens. Walking switches to follow mode.
   s.overview=canvas.clientWidth>=900 && canvas.clientWidth>canvas.clientHeight;
   prior=save.cleared;
   for(const w of weapons)w.hidden=![0,7,8].includes(+w.dataset.shot)&&!(room?room.game.kits[room.seat].some(id=>V.items.find(i=>i.id===id).shot===+w.dataset.shot):s.ants[0].ammo[+w.dataset.shot]);
   note(370);note(550,.17,1.2,.11);canvas.focus();sync()
  }
 }
 function mode(value){
  duo=value;note(480);
  $('solo').setAttribute('aria-pressed',String(!duo));$('duo').setAttribute('aria-pressed',String(duo));refreshLobby()
 }
 $('solo').onclick=()=>mode(false);$('duo').onclick=()=>mode(true);
 $('prev').onclick=()=>{arena=(arena+total-1)%total;switchScene(true);note(340)};
 $('next').onclick=()=>{arena=(arena+1)%total;switchScene(true);note(435)};
 $('play').onclick=async()=>{
  if(window.PAaccess && !PAaccess.allow())return;
  if(!save||busy||arena>unlocked())return;
  audioReady();busy=true;refreshLobby();$('state').textContent=T('Preparing…','Menyiapkan…');
  try{
   const data=await api(duo?'duel':'start',{gear:save.gear,stage:arena});
   save=data.save;switchScene(false)
  }catch(e){$('state').textContent=problem(e)}
  finally{busy=false;refreshLobby()}
 };
 function displayKit(hint=''){
  const kit=V.loadout(draft,save.cleared),max=V.capacity(save.cleared);
  $('budget').textContent=T('Capacity ','Kapasitas ')+kit.used+' / '+max;
  $('kitHint').textContent=hint||T('One armor at a time','Pilih satu armor');
  $('battery').replaceChildren(...Array.from({length:max},(_,i)=>{
   const b=document.createElement('i');b.className=i<kit.used?'lit':'';return b
  }));
  for(const b of $('items').children){
   const on=draft.includes(b.dataset.item);
   b.setAttribute('aria-pressed',String(on));b.querySelector('b').textContent=(on?'✓ ':'')+'⚡'+b.dataset.cost
  }
 }
 $('gear').onclick=()=>{
  $('lobby').inert=document.querySelector('header').inert=true;
  draft=[...save.gear];dialog='kit';$('locker').hidden=false;$('items').replaceChildren();
  for(const item of V.items){
   const {id,unlock,cost,armor,shot}=item,locked=unlock>save.cleared;
   const b=document.createElement('button');
   b.dataset.item=id;b.dataset.cost=cost;b.disabled=locked;
   const gem=document.createElement('i'),description=document.createElement('span');
   gem.className=armor?'plate':shot?'':'perk';
   const c=shot?V.specs[shot].color:armor?(armor===26?0x85e156:armor===60?0x7dbdff:0xffbd35):0xff875b;
   gem.style.setProperty('--gem','#'+c.toString(16).padStart(6,'0'));
   description.textContent=locked?T('Clear stage ','Selesaikan stage ')+unlock+' · '+labels[id][1]:labels[id][1];
   b.append(gem,labels[id][0],document.createElement('b'),description);
   b.onclick=()=>{
    if(busy||locked)return;
    const next=draft.includes(id)?draft.filter(x=>x!==id):[...draft.filter(x=>!armor||!V.items.find(i=>i.id===x).armor),id];
    if(!V.loadout(next,save.cleared)){displayKit(T('Unequip an item to free capacity','Lepas item untuk menambah ruang'));note(190);return}
    draft=next;displayKit();note(540)
   };
   $('items').append(b)
  }
  displayKit();$('items').scrollTop=0;$('cancel').focus()
 };
 function closeKit(){$('lobby').inert=document.querySelector('header').inert=false;dialog='';$('locker').hidden=true;$('gear').focus()}
 $('cancel').onclick=()=>{if(!busy)closeKit()};
 $('equip').onclick=async()=>{
  if(busy)return;
  busy=true;$('equip').disabled=true;displayKit(T('Saving…','Menyimpan…'));
  try{
   save=(await api('equip',{gear:draft})).save;closeKit();switchScene(true);
   $('state').textContent=T('Gear saved ✓','Perlengkapan tersimpan ✓')
  }catch(e){displayKit(problem(e))}
  finally{busy=false;$('equip').disabled=false;refreshLobby()}
 };
 // Hold a direction for continuous steps. Endpoints, travel budget and replay
 // displacements all use the same quarter-metre grid as the Worker.
 let stride=0,stepTime=0;
 const stopWalk=()=>{stride=0;stepTime=0};
 function takeStep(){
  if(!active()||!stride||!V.walk(s,stride)){stopWalk();return}
  if(s.fuel%3===0)voice(145+s.fuel,71,.094,.095,0,'triangle');
  sync()
 }
 function startWalk(dir){
  if(!active()||stride===dir)return;
  s.overview=false;stride=dir;takeStep();stepTime=.17
 }
 for(const [id,dir] of [['left',-1],['right',1]]){
  const b=$(id);
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);startWalk(dir)};
  b.onpointerup=b.onlostpointercapture=b.onpointercancel=stopWalk;
  b.onclick=e=>{if(!e.detail){startWalk(dir);stopWalk()}}
 }
 addEventListener('keyup',e=>{if(e.code==='KeyA'||e.code==='KeyD')stopWalk()});
 addEventListener('blur',stopWalk);
 $('map').onclick=()=>{s.overview=!s.overview;sync();note(410);canvas.focus()};
 const map=$('radar'),ctx=map.getContext('2d'),mw=map.width,mh=map.height;
 function radar(){
  const x=v=>10+(v/s.width+.5)*(mw-20),y=h=>V.cap(mh*.64-h*3,6,mh-5);
  ctx.clearRect(0,0,mw,mh);ctx.beginPath();ctx.moveTo(10,mh);
  for(let i=0;i<=V.samples;i++)ctx.lineTo(x(V.terrainX(s,i)),y(s.land[i]));
  ctx.lineTo(mw-10,mh);ctx.fillStyle='#285668';ctx.fill();ctx.strokeStyle='#99cdb9';ctx.lineWidth=2;ctx.stroke();
  function dot(px,py,r,color){
   ctx.fillStyle=color;ctx.beginPath();ctx.arc(x(px),y(py),r,0,Math.PI*2);ctx.fill()
  }
  for(const o of s.cover)if(o.hp){
   ctx.fillStyle=({barrel:'#ff5141',crystal:'#bcacff',pencil:'#ffcb33',deck:'#f6ba63',crate:'#ff9c4a',cap:'#ff7168',stem:'#fff1bc'})[o.kind]||'#8cda70';
   const left=x(o.x-o.w/2),top=y(o.y+o.h/2);
   ctx.fillRect(left,top,x(o.x+o.w/2)-left,Math.max(3,y(o.y-o.h/2)-top))
  }
  for(const [i,a] of s.ants.entries())if(a.hp){
   const h=V.floor(s,a.x)+2;
   dot(a.x,h,i===s.turn?10:8,i===s.turn?'#ffdf59':'#15283b');
   dot(a.x,h,6,i?'#ff756c':'#58ffcc')
  }
  s.aimBlock=null;
  if(s.phase==='aim'&&myTurn()){
   const p=V.launch(s,player());
   for(let j=1;j<=840;j++){
    const q=V.at(s,p,j/120);
    if(Math.abs(q.x)>s.width*.5)break;
    if(p.type===10&&j>12&&p.vy<=10*j/120&&!V.hit(s,q.x,q.y))break;
    if(V.hit(s,q.x,q.y)){
     const obstacle=V.coverAt(s,q.x,q.y);
     if(obstacle)s.aimBlock={...q,t:j/120,obstacle};
     dot(q.x,q.y,obstacle?6:4,obstacle?'#ff5450':'#ffda59');break
    }
    if(j%12===0)dot(q.x,q.y,1.9,'#ffed9b')
   }
  }
  for(const p of s.shots)if(!p.done)dot(p.x,p.y,5,'#ffdb38')
 }
 function positionHud(){
  const a=player(),rivals=s.turn?[s.ants[0]]:s.ants.slice(1).filter(b=>b.hp);
  const nearest=Math.min(...rivals.map(b=>Math.abs(a.x-b.x)));
  $('range').textContent=Number.isFinite(nearest)?Math.round(nearest)+' m':'✓';
  $('fuel').textContent=(s.fuel/4).toFixed(2).replace(/0$/,'').replace(/\.0$/,'')+' m';
  $('fuelBar').style.width=(100*s.fuel/s.budget)+'%';
  $('map').setAttribute('aria-pressed',String(!!s.overview));
  $('mapLabel').textContent=s.overview?T('Focus','Fokus'):T('Map','Peta');
  for(const id of ['left','right'])$(id).disabled=!active()||!s.fuel;
  radar()
 }
 // A close-up stays legible in the map view and while following a long shot.
 function portrait(i,team){
  const face=$('face'+i),g=face.getContext('2d');
  const living=team.filter(a=>a.hp);
  const health=living.length?Math.min(...living.map(a=>a.hp/a.max)):0;
  const level=!health?4:health<=.48?3:health<=.75?2:health<1?1:0;
  if(face.level===level)return;
  face.level=level;g.clearRect(0,0,100,100);g.save();
  const ink='#142338',skin=i?'#ff7759':'#46dab4';
  function oval(x,y,w,h,c){
   g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()
  }
  function stroke(color,width,...points){
   g.strokeStyle=color;g.lineWidth=width;g.lineJoin=g.lineCap='round';
   g.beginPath();for(let j=0;j<points.length;j+=2)g.lineTo(points[j],points[j+1]);g.stroke()
  }
  if(level>=3){g.translate(11,-7);g.rotate(.18)}
  for(const x of [-1,1]){
   stroke(skin,6,50+x*14,30,50+x*22,10,50+x*33,7);oval(50+x*33,7,6,6,skin)
  }
  oval(50,56,46,39,ink);oval(50,56,43,36,i?'#c7433c':'#249581');oval(50,52,42,32,skin);
  for(const x of [32,68]){
   if(level===4){
    stroke(ink,6,x-7,43,x+7,57);stroke(ink,6,x+7,43,x-7,57)
   }else if(level>=2&&x===32){
    oval(x,51,19,16,'#75426a');stroke(ink,6,21,46,40,52,22,55)
   }else{
    oval(x,49,11,14,'white');oval(x,51,7,10,ink);oval(x+2,47,3,3,'white')
   }
  }
  stroke(ink,5,40,level?76:68,50,level?70:74,60,level?76:68);
  if(level){
   stroke('#bc5543',16,56,29,78,19);stroke('#ffecb1',12,56,29,78,19);
   stroke('#d49867',10,66,25,68,24)
  }
  if(level>=3){
   stroke('#fff3c3',11,13,64,30,79);stroke('#fff3c3',11,14,78,29,63);
   stroke('#932e49',4,72,64,68,73);stroke('#932e49',4,80,63,76,72)
  }
  g.restore()
 }
 function toggleForm(id){
  if(!active()||!V.selectForm(s,player().form===id?0:id))return;
  stopWalk();drag=null;s.overview=false;
  if(player().form){
   const hz=[0,392,494,330][id];
   note(hz,.15,.9);note(hz*1.5,.24,.8,.07)
  }else note(260);
  sync();canvas.focus()
 }
 forms.forEach((btn,i)=>{
  btn.title=formNames[i+1]+' · '+formBuffs[i+1]+' ('+['Z','X','C'][i]+')';
  btn.onclick=()=>toggleForm(i+1)
 });
 function syncForms(a){
  const owner=room?s.ants[room.seat]:duo?a:s.ants[0];
  const ready=owner.charge===V.chargeMax;
  $('chargeText').textContent=ready?T('POWER UP','ENERGI'):owner.charge+' / '+V.chargeMax;
  $('charge').title=T('Recharge with 3 normal shots','Isi ulang dengan 3 tembakan biasa');
  [...$('charge').querySelectorAll('i')].forEach((bar,i)=>bar.classList.toggle('filled',i<owner.charge));
  forms.forEach((btn,i)=>{
   btn.disabled=!ready||!active();
   btn.setAttribute('aria-pressed',String(owner.form===i+1))
  });
  $('stage').dataset.form=a.form||'';
  $('stage').classList.toggle('awakening',s.phase==='awaken');
 }
 function sync(message){
  positionHud();
  const a=player();syncForms(a);
  for(let i=0;i<2;i++){
   const team=i?s.ants.slice(1):[s.ants[0]];
   portrait(i,team);
   const total=k=>team.reduce((n,b)=>n+b[k],0);
   const hp=total('hp'),armor=team.filter(a=>a.hp).reduce((n,b)=>n+b.armor,0);
   $('h'+i).style.width=100*hp/total('max')+'%';$('v'+i).textContent=hp+(armor?' + ⛨'+armor:'');
   $('p'+i).textContent=room?(i===room.seat?T('You','Kamu'):T('Rival','Lawan')):i?(duo?'P2 · Roux':'CPU ×'+team.filter(a=>a.hp).length):'P1 · Pip';
   $('p'+i).parentNode.classList.toggle('active',i===Number(!!s.turn))
  }
  $('round').textContent=T('ROUND ','RONDE ')+s.round;
  $('wind').textContent=(s.wind<0?'← ':s.wind>0?'→ ':'')+Math.abs(s.wind).toFixed(1)+' m/s';
  $('scores').classList.toggle('danger',s.ants[room?.seat||0].hp<=33);
  $('angle').value=Math.round(a.angle);$('power').value=Math.round(a.power);
  $('av').textContent=Math.round(a.angle)+'°';$('pv').textContent=Math.round(a.power)+'%';
  for(const el of [$('fire'),$('angle'),$('power')])el.disabled=!active();
  weapons.forEach((button,i)=>{
   const shown=room?s.ants[room.seat]:duo?a:s.ants[0];
   button.disabled=!active()||!shown.ammo[i];button.setAttribute('aria-pressed',String(i===shown.type));
   button.textContent=names[i]+(i?' ×'+shown.ammo[i]:'');
   button.style.setProperty('--ball','#'+V.specs[i].color.toString(16).padStart(6,'0'))
  });
  if(room&&s.phase==='aim'&&!message)message=(myTurn()?T('Your turn','Giliranmu'):T('Friend’s turn','Giliran teman'))+' · '+room.code;
  if(a.chilled&&a.form!==V.MOON&&s.phase==='aim'&&(!room||myTurn()))message='❄ '+T('Frozen · −40% damage','Beku · Serangan −40%');
  if(a.form&&s.phase==='aim'&&(!message||room&&myTurn()&&!pending))message=formNames[a.form]+' · '+formBuffs[a.form];
  if(s.aimBlock&&s.phase==='aim'){
   const o=s.aimBlock.obstacle;
   message='⊗ '+obstacles[o.kind]+(o.kind==='barrel'?T(' · Explosive',' · Meledak'):T(' · Blocks shot',' · Menghalangi'))+'  '+ '◆'.repeat(o.hp)
  }
  $('notice').classList.toggle('obstructed',!!s.aimBlock&&s.phase==='aim');
  $('formHint').textContent=a.form?formBuffs[a.form]:'';
  $('formHint').hidden=!a.form||s.phase!=='aim'||!s.aimBlock;
  $('notice').textContent=message||(s.phase==='bot'?T('Enemy ','Musuh ')+s.turn+T(' is aiming…',' membidik…'):s.phase==='flight'?T('In flight!','Meluncur!'):
   (s.turn?'Roux':'Pip')+T(' · Drag to aim',' · Geser untuk membidik'))
 }
 function popup(type){
  $('lobby').inert=$('hud').inert=document.querySelector('header').inert=true;
  stopWalk();drag=null;dialog=type;$('shade').hidden=false;
  window.PAsponsors?.result($('leave'),type==='end'&&!room);
  const help=type==='help',end=type==='end',account=type==='account';
  $('heading').textContent=account?T('My campaign','Kampanye saya'):help?T('How to play','Cara bermain'):
   end?(duo?(s.turn?'Roux':'Pip')+T(' wins!',' menang!'):s.turn?T('Try again','Coba lagi'):T('Stage cleared!','Stage selesai!')):T('Paused','Jeda');
  $('detail').textContent=account?email+'\n'+save.cleared+T(' of '+total+' stages cleared',' dari '+total+' stage selesai'):help?T(
   'Move up to 6 m per turn with A/D or ◀ ▶. Tap the map or M for a wide view. Drag to aim, adjust power and fire. A red cross means cover blocks your shot. Aim above or below it, or break it. Red barrels explode. Bridge planks can collapse. The enemy team takes one shot per round.\n\nClear stages to unlock ammo, armor and powers. Equip them within your energy limit. Armor absorbs hits before HP. Seeds are unlimited. Every kit includes a rocket with extra thrust and a big bomb that excavates a wide crater.\n\nPick Solar (Z) for +50% damage, Storm (X) to ignore wind and widen blasts, or Lunar (C) for +35 armor and thawing. Tap again to cancel. Three ordinary shots recharge a transformation.\n\nArrow keys aim. Number keys select visible shots. Space fires. Esc pauses.',
   'Berjalan hingga 6 m per giliran dengan A/D atau ◀ ▶. Ketuk peta atau M untuk melihat seluruh arena. Geser untuk membidik dan atur tenaga. Silang merah berarti tembakan terhalang. Bidik lewat celah atau hancurkan penghalangnya. Tong merah bisa meledak dan papan jembatan bisa runtuh. Tim musuh menembak sekali tiap ronde.\n\nPilih Surya (Z) untuk serangan +50%, Badai (X) untuk mengabaikan angin dan memperluas ledakan, atau Bulan (C) untuk perisai +35 dan mencairkan es. Ketuk lagi untuk batal. Tiga tembakan biasa mengisi ulang energi.\n\nSelesaikan stage untuk membuka peluru, armor dan kekuatan. Pilih sesuai kapasitas. Armor menyerap serangan sebelum HP. Biji tanpa batas. Semua pemain membawa roket berpendorong dan bom besar untuk menggali kawah.\n\nPanah mengatur bidikan, angka memilih peluru, Spasi menembak dan Esc untuk jeda.'):
   arenas[arena]+' · '+T('Round ','Ronde ')+s.round;
  $('resume').textContent=account?T('Close','Tutup'):help?T('Got it','Mengerti'):end?T('Rematch','Main lagi'):T('Resume','Lanjut');
  $('leave').textContent=account?T('Sign out','Keluar akun'):T('Main menu','Menu utama');
  if(room){
   $('restart').hidden=true;
   $('leave').textContent=T('Leave room','Keluar room');
   if(end)$('heading').textContent=myTurn()?T('You win!','Kamu menang!'):T('Rival wins','Lawan menang');
   if(type==='draw')$('heading').textContent=T('Draw','Seri');
   if(end||type==='draw'){
    $('resume').textContent=T('Main menu','Menu utama');$('leave').hidden=true;
    $('restart').hidden=true;$('resume').focus();return
   }
   $('detail').textContent=T('Online • Room ','Online • Room ')+room.code+T(' · The match stays live.',' · Pertandingan tetap berjalan.')
  }
  $('leave').hidden=help;$('restart').hidden=!!room||help||end||account;$('resume').focus()
 }
 async function record(){
  if(busy)return;
  busy=true;$('resume').disabled=$('leave').disabled=true;
  $('detail').textContent=T('Saving victory…','Menyimpan kemenangan…');
  try{
   save=(await api('clear',{moves:s.history,seed:save.seed})).save;
   won=true;
   $('detail').textContent=arenas[arena]+' · '+s.history.length+T(' shots',' tembakan')+'\n'+
    (save.cleared>prior?T('Unlocked • ','Terbuka • ')+rewards(arena+1)+'\n'+
      T('Capacity ','Kapasitas ')+V.capacity(save.cleared)+' ⚡\n':'')+
    T('Saved to your account ✓','Tersimpan di akun ✓');
   $('resume').textContent=arena===total-1?T('View rewards','Lihat hadiah'):T('Next stage','Stage berikutnya')
  }catch(e){
   $('detail').textContent=T('Save unconfirmed. ','Penyimpanan belum terkonfirmasi. ')+problem(e);
   $('resume').textContent=T('Retry save','Coba simpan')
  }finally{busy=false;$('resume').disabled=$('leave').disabled=false}
 }
 $('account').onclick=()=>popup('account');
 $('help').onclick=()=>popup('help');$('pause').onclick=()=>popup('pause');
 $('resume').onclick=()=>{
  if(busy)return;
  if(room&&(dialog==='end'||dialog==='draw')){forgetRoom();return}
  if(dialog==='end'){
   if(!duo&&!s.turn){
    if(!won){record();return}
    arena=Math.min(total-1,arena+1);switchScene(true);$('gear').click();return
   }
   switchScene(false);return
  }
  $('lobby').inert=$('hud').inert=document.querySelector('header').inert=false;
  dialog='';$('shade').hidden=true;if(room){sync();schedule(50)}if(!menu)canvas.focus();else $('help').focus()
 };
 $('restart').onclick=()=>switchScene(false);
 $('leave').onclick=async()=>{
  if(busy)return;
  if(room){leaveRoom();return}
  if(dialog!=='account'){switchScene(true);return}
  busy=true;
  try{await api('logout');globalThis.google?.accounts.id.disableAutoSelect();location.reload()}
  catch(e){$('detail').textContent=problem(e)}
  finally{busy=false}
 };
 function onLaunch(){
  event({kind:s.phase==='awaken'?'awaken':'fire'})
 }
 function event(e){
  view.event(s,e);
  if(e.kind==='awaken'){
   stopWalk();s.overview=false;
   const form=player().form,hz=[0,196,247,165][form];
   voice(hz/3,hz*2,.64,.15,0,'triangle');
   [1,1.5,2,3].forEach((v,i)=>note(hz*v,.26,.82,i*.13));
   sync('✦ '+formNames[form].toUpperCase()+' ✦')
  }
  if(e.kind==='split'){note(960,.22,.46);note(1250,.22,.51,.05)}
  if(e.kind==='fire'){stopWalk();s.overview=false;launchSound(player().type);sync(T('In flight!','Meluncur!'))}
  if(e.kind==='burst'){
   if(e.damage||e.blocked){
    const pop=document.createElement('b'),spot=view.screen(e.x,e.y+1.7);
    pop.className='damage';pop.textContent=(e.blocked?'⛨ −'+e.blocked+' ':'')+(e.damage?'−'+e.damage:'');
    pop.style.left=V.cap(spot.x,9,91)+'%';pop.style.top=V.cap(spot.y,21,74)+'%';
    if(e.type===2)pop.textContent='❄ '+pop.textContent;
    if(e.healed)pop.textContent+='  +'+e.healed+' HP';
    pop.style.color=e.type===2?'#cafaff':e.type===3?'#80ffae':'#ffde52';
    $('hud').appendChild(pop);setTimeout(()=>pop.remove(),930)
   }
   impactSound(e);
   if(e.broken.length)voice(242,52,.19,.15,0,'triangle');
   sync(e.blocked?'⛨ −'+e.blocked+' · −'+e.damage+' HP':e.damage?'−'+e.damage+' HP':e.chain?T('Barrel exploded!','Tong meledak!'):e.broken.length?T('Cover destroyed!','Penghalang hancur!'):e.obstacle?obstacles[e.obstacle.kind]+' · ◆'.repeat(e.obstacle.hp):T('Blocked by terrain','Terhalang tanah'))
  }
  if(e.kind==='out')sync(T('Out of range','Keluar arena'));
  if(e.kind==='turn'){sync();note(550);if(myTurn()&&player().hp<=33){note(135,.23,.49,.1);note(114,.21,.48,.29)}if(room){if(ply>=120)popup('draw');else schedule(100)}}
  if(e.kind==='win'){
   sync(duo?T('Duel complete','Duel selesai'):s.turn?T('Defeat','Kalah'):T('Victory','Menang'));
   ((room?!myTurn():!duo&&s.turn)?[392,330,262,196]:[330,440,554,660]).forEach((n,i)=>note(n,.25,1.04,i*.11));popup('end');if(!duo&&!s.turn)record()
  }
 }
 $('fire').onclick=()=>{if(active()&&room){sendShot();return}if(active()&&V.fire(s)){drag=null;onLaunch();canvas.focus()}};
 for(const el of [$('angle'),$('power')])el.oninput=()=>{if(active()){player()[el.id]=+el.value;sync()}};
 weapons.forEach((b,i)=>b.onclick=()=>{if(active()&&player().ammo[i]){player().type=i;sync();note(440+i*90);canvas.focus()}});
 function aim(e){
  if(!active()||transitioning>0||e.pointerId!==drag)return;
  const a=player(),pos=view.point(e.clientX,e.clientY);
  const dx=(pos.x-a.x)*(s.turn?-1:1),dy=pos.y-V.floor(s,a.x)-1;
  if(dx<.1)return;
  a.angle=V.cap(Math.round(Math.atan2(dy,dx)*180/Math.PI),15,78);
  a.power=V.cap(Math.round(Math.hypot(dx,dy)*(s.overview?2.5:10)),10,100);sync()
 }
 canvas.onpointerdown=e=>{if(active()){drag=e.pointerId;canvas.setPointerCapture(drag);aim(e)}};
 canvas.onpointermove=aim;canvas.onlostpointercapture=()=>drag=null;
 addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey)return;
  if(e.key==='Escape'&&!e.repeat){
   if(dialog==='room')$('leaving').click();else if(dialog==='kit')$('cancel').click();else if(dialog&&dialog!=='end')$('resume').click();else if(!menu&&!dialog)popup('pause');return
  }
  if(!active())return;
  if(e.code==='Space'&&!e.repeat&&e.target.tagName!=='BUTTON'){e.preventDefault();$('fire').click()}
  if(['KeyZ','KeyX','KeyC'].includes(e.code)&&!e.repeat){toggleForm(['KeyZ','KeyX','KeyC'].indexOf(e.code)+1);return}
  if(e.code==='KeyM'&&!e.repeat){$('map').click();return}
  if(e.code==='KeyA'||e.code==='KeyD'){e.preventDefault();if(!e.repeat)startWalk(e.code==='KeyA'?-1:1);return}
  if(/^[1-9]$/.test(e.key))weapons.filter(b=>!b.hidden)[+e.key-1]?.click();
  if(e.key.startsWith('Arrow')){
   e.preventDefault();let a=player();
   a.angle=V.cap(a.angle+(e.key==='ArrowUp')-(e.key==='ArrowDown'),15,78);
   a.power=V.cap(a.power+(e.key==='ArrowRight')-(e.key==='ArrowLeft'),10,100);sync()
  }
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!menu&&!dialog&&!room)popup('pause')});
 function frame(now){
  if(window.PAaccess?.locked){previous=now;requestAnimationFrame(frame);return}
  const dt=Math.min(.05,(now-previous)/1000);previous=now;
  if(!dialog){
   time+=dt;transitioning=Math.max(0,transitioning-dt);
   if(!menu){
    if(stride){stepTime-=dt;if(stepTime<=0){takeStep();stepTime=.052}}
    tick+=dt*(s.phase==='flight'?1.35:1);
    while(tick>=1/60&&!dialog){V.step(s,1/60,event);tick-=1/60}
    if(['flight','walk'].includes(s.phase))radar();
    if(s.phase==='bot'&&Math.floor(time*10)!==Math.floor((time-dt)*10))sync()
   }
   view.render(s,time,dt)
  }
  requestAnimationFrame(frame)
 }
 switchScene(true);$('loading').hidden=true;requestAnimationFrame(frame);connect()
})();
