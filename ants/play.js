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
  T('Magma Gate','Gerbang Magma'),T('Star Craters','Kawah Bintang'),T('Golden Frontier','Benteng Emas'),T('Thunder Circuit','Sirkuit Guntur')];
 const total=arenas.length;
 const ultNames=[T('Comet','Komet'),T('Mushroom blast','Ledakan jamur'),T('Ice cyclone','Pusaran es'),T('Fault line','Retakan bumi'),T('Soul eclipse','Gerhana jiwa'),T('Turbo nova','Nova turbo')];
 const ultEffects=[T('Explosive orb','Bola ledak'),T('Wide crater','Kawah lebar'),T('No wind + frost','Tanpa angin + beku'),T('10 m crater','Kawah 10 m'),T('Heal 30 HP on hit','Pulih 30 HP saat kena'),T('Triple · No wind','Trio · Tanpa angin')];
 const bossTips={
  giant:T('Giant · Aim for the body','Raksasa · Bidik tubuhnya'),
  wings:T('Flies for 1 turn in 3','Terbang tiap 3 ronde'),
  burrow:T('Burrows · 25% less damage','Bersembunyi · Damage −25%'),
  ghost:T('Fades · Follow the sparks','Menghilang · Ikuti kilauan'),
  dash:T('Dashes 6 m every other turn','Lari 6 m tiap 2 ronde')
 };
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const obstacles={
  cherry:T('Blast cherry','Ceri bom'),icicle:T('Icicle','Es runcing'),
  wax:T('Honeycomb','Sarang madu'),nectar:T('Nectar','Nektar'),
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
 names[V.DURIAN]='Durian';
 function icon(el,id){
  el.style.setProperty('--tile',id%5*25+'% '+Math.floor(id/5)*100/3+'%')
 }
 const weapons=[...document.querySelectorAll('[data-shot]')];
 let view,s,arena=0,duo=false,menu=true,dialog='',previous=0,time=0,sound=true,audio,drag=null;
 let save,email,sessionTag,busy=false,draft=[],tick=0,won=false,prior=0;
 // A guest plays without signing in: stage 1 and local duels, with the starting kit. Their stage 1
 // win is kept in this tab (claimable) and saved to the account once they sign in.
 let guest=false,claimable=null;
 try{claimable=JSON.parse(sessionStorage.getItem('reborn-claim'))}catch{}
 const guestSave=()=>({revision:0,ult:0,cleared:0,gear:['leaf','berry'],best:{},stage:0,seed:0,coins:0,owned:[],look:{}});
 const source=window.PAcampaign?.source||'other';
 // Anonymous step counts for the analytics funnel, and the matching Meta Pixel events.
 function count(event){
  fetch('/api/reborn/funnel',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({event,source}),keepalive:true}).catch(()=>{})
 }
 const campaign=(name,params,custom)=>window.PAcampaign?.event(name,params,custom);
 const num=n=>String(n).padStart(2,'0');
 const rewards=n=>{
  const list=V.items.filter(i=>i.unlock===n).map(i=>labels[i.id][0]);
  if(V.stages[n-1].boss)list.push('Ulti '+ultNames[n/5]);
  return list.join(', ')||T('Capacity +1','Kapasitas +1')
 };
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
  switch(e?.message){
   case 'configuration':return T('Google sign-in is not configured.','Login Google belum dikonfigurasi.');
   case 'google':return T('Google sign-in expired. Retry to sign in.','Login Google kedaluwarsa. Silakan coba lagi.');
   case 'session':return T('Session expired. Reload to sign in.','Sesi habis. Muat ulang untuk masuk.');
   case 'coins':return T('Not enough coins.','Koin belum cukup.');
   case 'conflict':return T('Save changed on another tab. Reload to sync.','Progres berubah di tab lain. Muat ulang untuk sinkronisasi.');
   default:return T('Connection failed. Please retry.','Koneksi gagal. Silakan coba lagi.')
  }
 }
 function enter(data){
  guest=false;$('guest').hidden=$('guestNote').hidden=true;
  sessionTag=data.sessionTag;email=data.email;save=data.save;arena=unlocked();$('auth').hidden=true;$('setup').hidden=false;
  switchScene(true);if(location.hash.startsWith('#room='))showRoom();
  if(claimable)claim()
 }
 async function claim(){
  const win=claimable;claimable=null;
  try{sessionStorage.removeItem('reborn-claim')}catch{}
  if(save.cleared!==0||busy)return;
  busy=true;refreshLobby();$('state').textContent=T('Saving your stage 1 win…','Menyimpan kemenangan stage 1…');
  try{
   const result=await api('claim',{seed:win.seed,moves:win.moves,rules:win.rules,source});
   save=result.save;arena=unlocked();busy=false;switchScene(true);
   $('state').textContent=T('Stage 1 win saved ✓  ◉ +','Kemenangan stage 1 tersimpan ✓  ◉ +')+result.reward.coins+T(' · Stage 2 unlocked',' · Stage 2 terbuka')
  }catch(e){busy=false;refreshLobby();$('state').textContent=problem(e)}
 }
 // Signed out: offer to play straight away, unless an online invite needs an account.
 function offerGuest(){
  if(guest||location.hash.startsWith('#room='))return;
  $('guest').hidden=$('guestNote').hidden=false;
  try{if(!sessionStorage.getItem('reborn-visit')){sessionStorage.setItem('reborn-visit','1');count('visit')}}catch{}
 }
 function enterGuest(){
  guest=true;email='';sessionTag=undefined;save=guestSave();arena=0;duo=false;
  $('solo').setAttribute('aria-pressed','true');$('duo').setAttribute('aria-pressed','false');
  $('auth').hidden=true;$('setup').hidden=false;switchScene(true)
 }
 const privacy=T(' We record your Google email, sign-ins and game activity for 30 days for player statistics.',' Untuk statistik pemain, kami mencatat email Google, login, dan aktivitas game selama 30 hari.');
 function showSignIn(why){
  $('message').textContent={
   win:T('Sign in with Google to save your stage 1 win and unlock stage 2.','Masuk dengan Google untuk menyimpan kemenangan stage 1 dan membuka stage 2.'),
   kit:T('Sign in to choose your loadout and outfits and earn coins.','Masuk untuk memilih perlengkapan, kostum, dan mengumpulkan koin.'),
   online:T('Sign in to duel other players online.','Masuk untuk duel online melawan pemain lain.'),
   save:T('Sign in to save progress and unlock all 25 stages.','Masuk untuk menyimpan progres dan membuka ke-25 stage.')
  }[why]+privacy;
  $('setup').hidden=true;$('auth').hidden=false;$('guestNote').hidden=true;$('guest').hidden=false;
  // Signing in is the step here; going back stays a quiet link under Google's button.
  $('guest').textContent=T('‹ Back to the game','‹ Kembali main');$('guest').className='back';$('auth').append($('guest'));
  $('refresh').hidden=!!$('google').childElementCount
 }
 $('guest').onclick=()=>{
  if(guest){$('auth').hidden=true;$('setup').hidden=false;refreshLobby();return}
  enterGuest();$('play').click()
 };
 function authError(e){
  $('message').textContent=problem(e);$('refresh').hidden=false;$('google').replaceChildren()
 }
 async function connect(){
  campaign('ViewContent',{content_name:'Perjuangan Semut Reborn'});
  try{
   const data=await api('session');
   if(data.save){enter(data);return}
   offerGuest();
   const script=document.createElement('script');
   script.src='https://accounts.google.com/gsi/client';script.async=true;
   await new Promise((ok,fail)=>{const deadline=setTimeout(fail,25000);
    script.onload=()=>{clearTimeout(deadline);ok()};script.onerror=()=>{clearTimeout(deadline);fail()};document.head.appendChild(script)});
   google.accounts.id.initialize({client_id:data.client,nonce:data.nonce,ux_mode:'popup',auto_select:false,
    callback:async result=>{
     $('message').textContent=T('Loading your campaign…','Memuat kampanye…');
     try{enter(await api('login',{credential:result.credential,source}));campaign('CompleteRegistration',{content_name:'Perjuangan Semut Reborn'})}catch(e){authError(e)}
    }});
   google.accounts.id.renderButton($('google'),{theme:'outline',shape:'pill',size:'large',locale:PAlang.code});
   $('message').textContent=guest?$('message').textContent:T('Sign in to save progress. We record your Google email, sign-ins and game activity for 30 days for player statistics.','Masuk untuk menyimpan progres. Untuk statistik pemain, kami mencatat email Google, login, dan aktivitas game selama 30 hari.')
  }catch(e){authError(e);offerGuest()}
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
  if(type===V.DURIAN){
   voice(380,1750,.32,.38,0,'noise',pan);
   voice(670,205,.51,.12,.04,'triangle',pan);return
  }
  voice(164,42,.25,.45,0,'sine',pan);
  voice(2900,240,.26,.46,0,'noise',pan);
  const hz=[720,960,1450,840,2230,390,1070,340,225,1180,510,170,555,590,410,1230,270,710,940][type];
  for(let j=0;j<s.shots.length;j++)voice(hz+j*130,hz*.23,.38,.105,j*.052,'triangle',pan);
  if(type===7||type===12){voice(155,1020,.95,.36,0,'noise',pan);voice(160,620,.75,.19,.08,'sawtooth',pan)}
  if(type===8||type===11)voice(260,42,.51,.49,0,'triangle',pan);
  voice(440,1430,.59,.08,.075,'noise',-pan*.3)
 }
 function impactSound(e){
  const pan=e.x/(s.width/2),large=V.isUlt(e.type)||[5,8,9,11,12,V.DURIAN].includes(e.type);
  voice(large?108:162,33,large?.83:.44,.53,0,'sine',pan);
  voice(1800,85,large?.88:.52,.65,0,'noise',pan);
  voice(340,72,.5,.24,.066,'noise',pan);
  if(e.type===V.DURIAN)for(let i=0;i<6;i++)voice(620+i*94,82,.16,.18,i*.042,'triangle',pan);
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
  $('rooms').hidden=false;$('waiting').hidden=$('searching').hidden=true;$('findRoom').hidden=false;
  $('roomStatus').textContent=T('You play with your own saved loadout.','Kamu bermain dengan perlengkapanmu sendiri.');
  $('leaving').textContent=T('Back','Kembali');
  paint($('mine'),0,0);paint($('theirs'),1,0);
  $('code').value=location.hash.match(/^#room=([A-F0-9]{8})$/)?.[1]||'';
  $('host').disabled=arena>unlocked();
  if($('code').value)$('join').focus();
  else if($('host').disabled){$('roomStatus').textContent=roomError(Error('stage'));$('code').focus()}
  else $('match').focus()
 }
 // Quick match: the search clock runs until a player takes the seat.
 let searchStart=0,searchClock;
 const waited=()=>Math.floor((Date.now()-searchStart)/1000);
 const searchTips=[
  T('Dig under your rival until they sink.','Gali tanah di bawah lawan sampai tenggelam.'),
  T('The arrow at the top shows the wind.','Panah di atas menunjukkan arah angin.'),
  T('Send a reaction with 😀 during the duel.','Kirim emote lewat tombol 😀 saat duel.'),
  T('Red barrels and amber nectar explode.','Tong merah dan nektar jingga bisa meledak.'),
  T('Two hits or more charge your ULTI.','Kena beberapa kali mengisi ULTI-mu.')
 ];
 function searchTick(){
  const t=waited();
  $('searchTime').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
  $('searchBar').style.width=Math.min(100,t/.6)+'%';
  $('searchTip').textContent='💡 '+searchTips[Math.floor(t/7)%searchTips.length]
 }
 const seeking=on=>{$('rooms').classList.toggle('seeking',on);$('leaving').textContent=on?T('Cancel','Batal'):T('Back','Kembali')};
 function forgetRoom(){
  clearInterval(searchClock);seeking(false);
  epoch++;clearTimeout(pollTimer);room=null;ply=0;pending=false;heard=0;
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
  const game=data.game;
  // A search is not a room to come back to: the link names it once a player is found.
  if((game.kits.length===2||!game.match)&&location.hash!=='#room='+data.code)history.replaceState(null,'','#room='+data.code);
  if(game.kits.length<2){
   $('findRoom').hidden=true;
   if(game.match){
    $('searching').hidden=false;$('waiting').hidden=true;
    $('roomStatus').textContent=T('Looking for a rival…','Mencari lawan…');seeking(true);
    clearInterval(searchClock);searchTick();searchClock=setInterval(searchTick,1000)
   }else{
    $('waiting').hidden=false;$('inviteCode').textContent=data.code;
    if(first)$('roomStatus').textContent=T('Waiting for a friend…','Menunggu teman…')
   }
   schedule();return
  }
  if(game.match&&menu){clearInterval(searchClock);note(660,.16,1);note(990,.2,1,.12)}
  if(menu){
   $('rooms').hidden=true;duo=true;arena=game.stage;
   ply=game.moves.length;
   switchScene(false);
   if(s.phase==='end'){popup('end');return}
   if(!ply)faceoff()
  }else if(s.phase==='aim'&&game.moves.length>ply){
   const input=game.moves[ply];
   if(V.move(s,input,!myTurn())){ply++;if(s.phase==='walk')sync(T('Rival moving…','Lawan bergerak…'));else onLaunch()}
  }
  listen(data);
  if(ply>=120&&s.phase==='aim'){popup('draw');return}
  if(s.phase!=='end')schedule(myTurn()&&Date.now()>chatty?3600:1600)
 }
 // Reactions. Mine show at once; the rival's arrive with the next poll, counted so each shows once.
 let heard=0,chatty=0,emoteReady=0;
 const speech=[];
 function listen(data){
  const e=data.emotes?.find(e=>e.seat!==data.seat);
  if(!e||e.n===heard)return;
  heard=e.n;chatty=Date.now()+12000;say(e.seat,e.emote);note(740,.09,1.3);note(990,.1,1.2,.07)
 }
 function say(seat,n){
  if(menu||!V.emotes[n])return;
  const last=speech.findIndex(b=>b.seat===seat);
  if(last>=0)speech.splice(last,1)[0].el.remove();
  const el=document.createElement('div');
  el.className='speech '+(seat===room?.seat?'mine':'theirs');el.textContent=V.emotes[n];
  const bubble={el,seat};speech.push(bubble);$('hud').append(el);float();
  setTimeout(()=>{el.remove();if(speech.includes(bubble))speech.splice(speech.indexOf(bubble),1)},2900)
 }
 // A bubble stays over its ant, or at the edge of the screen on that ant's side.
 function float(){
  for(const {el,seat} of speech){
   const a=s.ants[seat],spot=view.screen(a.x,V.bodyY(s,a)+2.5*a.scale);
   el.classList.toggle('away',spot.x<8||spot.x>92);
   el.style.left=V.cap(spot.x,14,86)+'%';el.style.top=V.cap(spot.y,27,66)+'%'
  }
 }
 function openFaces(open){
  $('faces').hidden=!open;$('emote').setAttribute('aria-expanded',String(open))
 }
 V.emotes.forEach((face,n)=>{
  const b=document.createElement('button');b.textContent=face;b.setAttribute('aria-label',T('Send ','Kirim ')+face);
  b.onclick=()=>sendEmote(n);$('faces').append(b)
 });
 $('emote').onclick=()=>openFaces($('faces').hidden);
 async function sendEmote(n){
  openFaces(false);
  if(!room||menu||dialog||Date.now()<emoteReady)return;
  emoteReady=Date.now()+2200;chatty=Date.now()+12000;
  $('emote').disabled=true;setTimeout(()=>{$('emote').disabled=false},2200);
  say(room.seat,n);note(620,.09,1.35);
  try{await api('room-emote',{code:room.code,emote:n});if(room&&myTurn()&&!pending)schedule(1600)}
  catch{sync(T('Reaction not sent','Emote tidak terkirim'))}
 }
 // Who is playing whom, for a moment before the first shot.
 function faceoff(){
  paint($('left0'),0,0);paint($('right0'),1,0);
  for(const [id,i] of [['leftName',0],['rightName',1]])$(id).textContent=(room.game.names?.[i]||'')+(i===room.seat?T(' (you)',' (kamu)'):'')||called(i);
  $('faceoffArena').textContent=arenas[arena];
  $('faceoff').hidden=false;clearTimeout(faceoff.timer);faceoff.timer=setTimeout(()=>{$('faceoff').hidden=true},2600)
 }
 const called=i=>room?i===room.seat?T('You','Kamu'):room.game.names?.[i]||T('Rival','Lawan'):i?'Roux':'Pip';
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
   // A search that lapsed (the tab was hidden) simply joins the queue again.
   if(e.message==='closed'&&room.game.match&&room.game.kits.length<2){room=null;roomAction('room-match',true);return}
   if(['closed','session','private'].includes(e.message)){
    forgetRoom();$('state').textContent=roomError(e);return
   }
   $(menu?'roomStatus':'notice').textContent=T('Reconnecting…','Menyambung kembali…');
   schedule(3500)
  }
 }
 async function roomAction(op,again=false){
  if(window.PAaccess && !PAaccess.allow())return;
  if(pending)return;
  audioReady();pending=true;
  $('match').disabled=$('host').disabled=$('join').disabled=$('leaving').disabled=true;
  if(op==='room-match'&&!again){searchStart=Date.now();$('findRoom').hidden=true;$('searching').hidden=false;searchTick()}
  if(op==='room-match')seeking(true);
  if(!again)$('roomStatus').textContent=op==='room-match'?T('Looking for a rival…','Mencari lawan…'):T('Connecting…','Menyambungkan…');
  try{
   applyRoom(await api(op,{stage:arena,rules:V.rules,waited:again?waited():0,code:$('code').value.trim().toUpperCase()}))
  }catch(e){
   $('roomStatus').textContent=roomError(e);
   if(op==='room-match'&&!room){clearInterval(searchClock);seeking(false);$('searching').hidden=true;$('findRoom').hidden=false}
  }
  finally{pending=false;$('host').disabled=arena>unlocked();$('match').disabled=$('join').disabled=$('leaving').disabled=false;if(!menu)sync()}
 }
 async function sendShot(){
  const id=++epoch;
  pending=true;clearTimeout(pollTimer);clearGesture();sync(T('Sending shot…','Mengirim tembakan…'));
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
 $('match').onclick=()=>roomAction('room-match');
 $('host').onclick=()=>roomAction('room-create');
 $('join').onclick=()=>roomAction('room-join');
 $('code').onkeydown=e=>{if(e.key==='Enter')$('join').click()};
 $('leaving').onclick=leaveRoom;
 $('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(invite());$('roomStatus').textContent=T('Invite link copied!','Tautan undangan disalin!')}
  catch{$('roomStatus').textContent=invite()}
 };

 let transitioning=0;
 const slotNames={hat:T('Hats','Topi'),eyes:T('Glasses','Kacamata'),mask:T('Masks','Topeng'),shirt:T('Tops','Baju'),pants:T('Pants','Celana')};
 const styles={
  cap:[T('Rally cap','Topi reli'),'#ff4659'],shroom:[T('Toadstool','Jamur merah'),'#ff7b72'],magic:[T('Stargazer','Penyihir'),'#bb81ff'],
  round:[T('Gold frames','Bingkai emas'),'#ffce43'],shade:[T('Midnight','Tengah malam'),'#8096ff'],visor:[T('Ice visor','Visor es'),'#4df9ff'],
  ninja:['Ninja','#b799fd'],fang:[T('Crimson fang','Taring merah'),'#ff4b64'],mech:[T('Mecha','Robot'),'#82c8fc'],
  sailor:[T('Sailor','Pelaut'),'#579aff'],jacket:[T('Race jacket','Jaket balap'),'#ff7341'],royal:[T('Royal cape','Jubah raja'),'#dc83ff'],
  denim:['Denim','#63adff'],sunset:[T('Sunset','Senja'),'#ff963e'],cosmic:[T('Nebula','Nebula'),'#b472ff']
 };
 let slot,selection;
 const worn=()=>save.look[slot]||null;
 function rack(hint=''){
  $('balance').textContent=save.coins;
  for(const b of $('categories').children){
   b.setAttribute('aria-pressed',String(b.dataset.slot===slot));b.disabled=busy
  }
  for(const b of $('stock').children){
   const id=b.dataset.item||null;
   b.setAttribute('aria-pressed',String(selection===id));b.disabled=busy;
   b.lastChild.textContent=id===worn()?T('✓ Wearing','✓ Dipakai'):!id||save.owned.includes(id)?T('Owned','Milikmu'):'◉ '+V.wardrobe[slot][id]
  }
  const price=selection&&!save.owned.includes(selection)?V.wardrobe[slot][selection]:0;
  const short=price-save.coins,applied=selection===worn();
  $('shopAction').disabled=busy||applied||short>0;
  $('shopClose').disabled=busy;
  $('shopAction').textContent=busy?T('Saving…','Menyimpan…'):applied?T('Equipped','Dipakai'):price?T('Buy & wear','Beli & pakai')+' · '+price:selection?T('Wear','Pakai'):T('Remove','Lepas');
  $('shopInfo').textContent=hint||(short>0?T('Earn ','Kumpulkan ')+short+T(' more coins in campaign',' koin lagi di kampanye'):T('Cosmetic only · Earn coins by clearing stages','Hanya tampilan · Menangkan stage untuk dapat koin'));
  s.ants[0].look={...save.look,[slot]:selection};view.preview(s.ants[0].look)
 }
 function browse(key){
  slot=key;selection=worn();
  $('stock').replaceChildren();
  for(const item of [null,...Object.keys(V.wardrobe[slot])]){
   const b=document.createElement('button'),label=document.createElement('strong');
   const [name,tint]=styles[item]||[T('Default','Standar'),'#85efd1'];
   label.textContent=name;b.dataset.item=item||'';
   b.style.setProperty('--dye',tint);
   b.append(label,document.createElement('span'));
   b.onclick=()=>{selection=item;note(520);rack()};
   $('stock').append(b)
  }
  rack()
 }
 for(const [key,name] of Object.entries(slotNames)){
  const b=document.createElement('button');b.textContent=name;b.dataset.slot=key;
  b.onclick=()=>browse(key);$('categories').append(b)
 }
 $('shop').onclick=()=>{
  if(!save||busy)return;
  audioReady();dialog='shop';s.fitting=true;
  $('lobby').hidden=document.querySelector('header').hidden=true;
  $('boutique').hidden=false;browse('hat');$('shopClose').focus()
 };
 $('shopClose').onclick=()=>{
  if(busy)return;
  $('boutique').hidden=true;document.querySelector('header').hidden=false;
  switchScene(true);$('shop').focus()
 };
 $('shopAction').onclick=async()=>{
  if(busy||selection===worn())return;
  const buy=!!selection&&!save.owned.includes(selection);
  busy=true;rack();
  let hint='';
  try{
   save=(await api('dress',{slot,item:selection,buy})).save;
   hint=buy?T('Purchased & equipped ✓','Berhasil dibeli dan dipakai ✓'):T('Outfit saved ✓','Kostum tersimpan ✓');
   note(640);note(960,.2,1.2,.1)
  }catch(e){hint=problem(e)}
  finally{busy=false;rack(hint)}
 };
 function describeUlt(){
  const choice=+$('ultSelect').value,u=V.ultimates[choice];
  icon($('ultInfo'),V.ULT+choice);
  $('ultInfo').textContent=(u.triple?'3 × ':'')+u.damage+' DMG · '+u.radius+' m · '+ultEffects[choice]
 }
 $('ultSelect').onchange=describeUlt;
 function equipUlt(){
  $('ultSelect').replaceChildren(...V.ultimates.map(({unlock},i)=>{
   const locked=unlock>save.cleared;
   const opt=new Option(ultNames[i]+(locked?' · '+T('Beat ','Kalahkan ')+V.stages[unlock-1].boss.name+' ('+unlock+')':''),String(i));
   opt.disabled=locked;return opt
  }));
  $('ultSelect').value=String(save.ult);describeUlt()
 }
 $('ulti').onclick=()=>{
  const a=player();
  if(!active()||!V.ready(a))return;
  setPicker(false);
  a.type=V.isUlt(a.type)?0:V.ULT+a.ult;
  note(409);sync();canvas.focus()
 };
 // Short facts as small labels: [text, class] pairs. Falsy entries are skipped.
 function chips(box,list){
  box.replaceChildren(...list.filter(Boolean).map(([text,kind=''])=>{
   const chip=document.createElement('span');chip.className='chip '+kind;chip.textContent=text;return chip
  }));
  box.hidden=!box.childElementCount
 }
 function refreshLobby(){
  const stage=V.stages[arena],locked=arena>unlocked();
  $('name').textContent=arenas[arena];
  $('journey').style.width=100*save.cleared/total+'%';
  $('number').textContent=(duo?'ARENA ':'STAGE ')+num(arena+1)+' / '+total+' · '+stage.width+' m'+(arena<save.cleared?' ✓':'');
  $('funds').textContent=save.coins;
  const boss=!duo&&stage.boss;
  chips($('intel'),[
   boss&&['♛ '+boss.name+' · '+bossTips[boss.id],'boss'],
   locked?['🔒 '+T('Clear stage ','Selesaikan stage ')+arena+T(' first',' dulu')]:
   duo?[T('One device · Matching gear','Satu perangkat · Perlengkapan sama')]:
   !boss&&[stage.enemies+T(stage.enemies===1?' enemy':' enemies',' musuh')],
   !locked&&!duo&&(save.best[arena]?['★ '+save.best[arena]+T(save.best[arena]===1?' shot':' shots',' tembakan')]:['+ '+rewards(arena+1)]),
   !locked&&!duo&&['◉ '+V.prize(arena,arena>=save.cleared),'gold']
  ]);
  $('gear').textContent=T('Loadout','Perlengkapan')+'   ⚡ '+V.loadout(save.gear,save.cleared).used+' / '+V.capacity(save.cleared)+'   ›';
  $('play').textContent=locked?T('Locked','Terkunci'):duo?T('Start duel','Mulai duel'):T('Play stage ','Main stage ')+num(arena+1);
  for(const id of ['gear','shop','play','prev','next','solo','duo','online','account','help'])$(id).disabled=busy||(id==='play'&&locked);
  $('account').textContent=guest?T('Sign in','Masuk'):T('Account','Akun');
  if(guest&&!busy)$('state').textContent=claimable?T('Stage 1 won ✓ Sign in to save it','Stage 1 menang ✓ Masuk untuk menyimpannya'):
   T('Guest mode · progress is not saved','Mode tamu · progres belum tersimpan')
 }
 function switchScene(lobby){
  window.PAsponsors?.clearResult?.();
  transitioning=!lobby&&menu&&!matchMedia('(prefers-reduced-motion:reduce)').matches?.53:0;
  stopWalk();menu=lobby;clearGesture();lastShot=null;dialog='';tick=0;won=false;
  $('stage').classList.toggle('battle',!lobby);
  $('lobby').inert=$('hud').inert=document.querySelector('header').inert=false;
  $('lobby').hidden=$('back').hidden=!lobby;
  $('hud').hidden=$('pause').hidden=lobby;
  $('shade').hidden=true;$('lang').hidden=!lobby;$('state').textContent='';
  $('emotes').hidden=lobby||!room;openFaces(false);$('faceoff').hidden=true;
  for(const {el} of speech.splice(0))el.remove();
  // A campaign stage runs by the rules the server will replay it with.
  s=room&&!lobby?V.duel(room.game):V.create(arena,duo,V.seeded(save?.seed||77),save?.gear||[],save?.ult||0,!duo&&save?.campaignRules||undefined);
  if(!room&&save)s.ants[0].look=save.look;
  view.reset(s,lobby);
  if(!save)return;
  refreshLobby();
  if(!menu){
   // Show the terrain before aiming on wide screens. Walking switches to follow mode.
   s.overview=canvas.clientWidth>=900 && canvas.clientWidth>canvas.clientHeight;
   prior=save.cleared;
   for(const w of weapons)w.hidden=![0,7,8,V.DURIAN].includes(+w.dataset.shot)&&!(room?room.game.kits[room.seat].some(id=>V.items.find(i=>i.id===id).shot===+w.dataset.shot):s.ants[0].ammo[+w.dataset.shot]);
   if(s.intro){
    voice(75,38,.75,.22,0,'triangle');note(220,.4,.75,.2);note(294,.42,.68,.44)
   }else{note(370);note(550,.17,1.2,.11)}
   canvas.focus();sync()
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
  audioReady();
  count('play');campaign('PlayStage',{content_name:'Perjuangan Semut Reborn',stage:arena+1,mode:duo?'duel':'campaign'},true);
  if(guest){
   save.stage=arena;save.campaignRules=V.campaignRules;
   save.seed=duo?0:crypto.getRandomValues(new Uint32Array(1))[0]||1;
   switchScene(false);return
  }
  busy=true;refreshLobby();$('state').textContent=T('Preparing…','Menyiapkan…');
  try{
   const data=await api(duo?'duel':'start',{gear:save.gear,stage:arena,rules:V.campaignRules});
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
  draft=[...save.gear];equipUlt();dialog='kit';$('locker').hidden=false;$('items').replaceChildren();
  for(const item of V.items){
   const {id,unlock,cost,armor,shot}=item,locked=unlock>save.cleared;
   const b=document.createElement('button');
   b.dataset.item=id;b.dataset.cost=cost;b.disabled=locked;
   const gem=document.createElement('i'),description=document.createElement('span');
   gem.className=armor?'plate':shot?'':'perk';
   const c=shot?V.specs[shot].color:armor?(armor===26?0x85e156:armor===60?0x7dbdff:0xffbd35):0xff875b;
   if(shot){gem.className='ammoIcon';icon(gem,shot)}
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
   save=(await api('equip',{gear:draft,ult:+$('ultSelect').value})).save;closeKit();switchScene(true);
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
  clearGesture();s.panX=s.panY=0;s.overview=false;stride=dir;takeStep();stepTime=.17
 }
 for(const [id,dir] of [['left',-1],['right',1]]){
  const b=$(id);
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);startWalk(dir)};
  b.onpointerup=b.onlostpointercapture=b.onpointercancel=stopWalk;
  b.onclick=e=>{if(!e.detail){startWalk(dir);stopWalk()}}
 }
 addEventListener('keyup',e=>{if(e.code==='KeyA'||e.code==='KeyD')stopWalk()});
 addEventListener('blur',stopWalk);
 $('map').onclick=()=>{clearGesture();s.zoom=1;s.panX=s.panY=0;s.overview=!s.overview;sync();note(410);canvas.focus()};
 const map=$('radar'),ctx=map.getContext('2d'),mw=map.width,mh=map.height;
 function radar(){
  const x=v=>10+(v/s.width+.5)*(mw-20),y=h=>V.cap(mh*.72-h*2.42,6,mh-5);
  ctx.clearRect(0,0,mw,mh);ctx.beginPath();ctx.moveTo(10,mh);
  for(let i=0;i<=V.samples;i++)ctx.lineTo(x(V.terrainX(s,i)),y(s.land[i]));
  ctx.lineTo(mw-10,mh);ctx.fillStyle='#285668';ctx.fill();ctx.strokeStyle='#99cdb9';ctx.lineWidth=2;ctx.stroke();
  function dot(px,py,r,color){
   ctx.fillStyle=color;ctx.beginPath();ctx.arc(x(px),y(py),r,0,Math.PI*2);ctx.fill()
  }
  for(const o of s.cover)if(o.hp){
   ctx.fillStyle=({cherry:'#ff2358',icicle:'#62faff',wax:'#ffcc44',nectar:'#ff7623',barrel:'#ff5141',crystal:'#bcacff',pencil:'#ffcb33',deck:'#f6ba63',crate:'#ff9c4a',cap:o.spring?'#85ffc1':'#ff7168',stem:'#fff1bc'})[o.kind]||'#8cda70';
   const left=x(o.x-o.w/2),top=y(o.y+o.h/2);
   ctx.fillRect(left,top,x(o.x+o.w/2)-left,Math.max(3,y(o.y-o.h/2)-top))
  }
  for(const [i,a] of s.ants.entries())if(a.hp){
   const h=V.bodyY(s,a)+1;
   dot(a.x,h,i===s.turn?10:8,i===s.turn?'#ffdf59':'#15283b');
   dot(a.x,h,a.boss?7:6,a.boss?'#ffbd35':i?'#ff756c':'#58ffcc')
  }
  s.guide=null;
  if(s.phase==='aim'&&myTurn()){
   const p=V.launch(s,player());
   s.guide=V.guide(s,p);
   for(let j=1;j<=20;j++){
    const q=V.at(s,p,j*s.guide.until/20,0);
    dot(q.x,q.y,2.2-j*.045,'#ffed9b')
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
  $('zoom').disabled=!active();
  zoomLabel();
  $('map').setAttribute('aria-pressed',String(!!s.overview));
  $('mapLabel').textContent=s.overview?T('Focus','Fokus'):T('Map','Peta');
  for(const id of ['left','right'])$(id).disabled=!active()||!s.fuel;
  radar()
 }
 // A close-up stays legible in the map view and while following a long shot.
 function portrait(i,team){
  const living=team.filter(a=>a.hp);
  const health=living.length?Math.min(...living.map(a=>a.hp/a.max)):0;
  paint($('face'+i),i,!health?4:health<=.48?3:health<=.75?2:health<1?1:0)
 }
 // side 0 is teal Pip, 1 is orange Roux. level 0 is unhurt, 3 bandaged, 4 knocked out.
 function paint(face,i,level){
  const g=face.getContext('2d');
  if(face.level===level&&face.side===i)return;
  face.level=level;face.side=i;g.clearRect(0,0,100,100);g.save();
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
 function setPicker(open){
  $('ammo').setAttribute('aria-expanded',String(open))
 }
 $('ammo').onclick=()=>setPicker($('ammo').getAttribute('aria-expanded')!=='true');
 document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('#ammo,#weapons'))setPicker(false);
  if(!e.target.closest('#emotes'))openFaces(false);
  $('faceoff').hidden=true
 },true);
 function syncUltimate(a){
  const owner=room?s.ants[room.seat]:duo?a:s.ants[0];
  const ulti=$('ulti'),chosen=V.isUlt(owner.type);
  const ammo=$('ammo'),id=owner.type;
  const label=chosen?ultNames[owner.ult]:names[id]+(id?' ×'+owner.ammo[id]:'');
  ammo.querySelector('span').textContent=label;
  ammo.setAttribute('aria-label',T('Ammo','Peluru')+' · '+label);
  icon(ammo,id);icon(ulti,V.ULT+owner.ult);
  ammo.disabled=!active();
  if(!active())setPicker(false);
  $('hud').classList.toggle('watching',!active()&&!pending);
  $('hud').classList.toggle('flying',s.phase==='flight'&&s.shots.some(p=>!p.done));
  ulti.disabled=!active()||!V.ready(owner);
  ulti.style.setProperty('--mana',owner.mana+'%');
  ulti.setAttribute('aria-pressed',String(chosen));
  $('mana').textContent=V.ready(owner)?(chosen?'✓':T('READY','SIAP')):owner.mana+'/100';
  ulti.title=ultNames[owner.ult]+' (U) · '+T('Enemy +50, terrain +25','Musuh +50, tanah +25');
  $('stage').classList.toggle('awakening',s.phase==='awaken'&&V.isUlt(a.type));
 }
 function aimValues(a){
  $('angle').value=Math.round(a.angle);$('power').value=Math.round(a.power);
  for(const el of [$('angle'),$('power')])el.style.setProperty('--v',100*(el.value-el.min)/(el.max-el.min)+'%');
  $('av').textContent=Math.round(a.angle)+'°';$('pv').textContent=Math.round(a.power)+'%'
 }
 // Dragging only affects the trajectory and aim readouts.
 function refreshAim(){
  aimValues(player());radar();notice()
 }
 function sync(message){
  positionHud();
  const a=player();syncUltimate(a);
  for(let i=0;i<2;i++){
   const team=i?s.ants.slice(1):[s.ants[0]];
   portrait(i,team);
   const total=k=>team.reduce((n,b)=>n+b[k],0);
   const hp=total('hp'),armor=team.filter(a=>a.hp).reduce((n,b)=>n+b.armor,0);
   $('h'+i).style.width=$('g'+i).style.width=100*hp/total('max')+'%';$('a'+i).style.width=Math.min(100,100*armor/total('max'))+'%';
   $('h'+i).classList.toggle('low',hp<=total('max')*.33);$('v'+i).textContent=hp+(armor?' ⛨'+armor:'');
   $('p'+i).textContent=room?called(i):i?(duo?'P2 · Roux':'CPU ×'+team.filter(a=>a.hp).length):'P1 · Pip';
   const boss=team.at(-1);
   if(i&&boss.boss&&boss.hp){
    const guards=team.filter(b=>b.hp&&!b.boss).length;
    $('p1').textContent='♛ '+boss.boss.name+(guards?' +'+guards:'')
   }
   $('p'+i).parentNode.classList.toggle('active',i===Number(!!s.turn))
  }
  $('round').textContent=T('ROUND ','RONDE ')+s.round;
  $('wind').classList.toggle('strong',Math.abs(s.wind)>=1.2);
  $('wind').title=T('Wind shifts the shot. Dots show still air.','Angin membelokkan peluru. Titik bidik tanpa angin.');
  $('wind').textContent=s.wind?(s.wind<0?'← ':'→ ')+Math.abs(s.wind).toFixed(1)+' m/s':T('Calm','Tenang');
  $('scores').classList.toggle('danger',s.ants[room?.seat||0].hp<=33);
  aimValues(a);
  for(const el of [$('fire'),$('angle'),$('power')])el.disabled=!active();
  weapons.forEach(button=>{
   const i=+button.dataset.shot;
   const shown=room?s.ants[room.seat]:duo?a:s.ants[0];
   button.disabled=!active()||!shown.ammo[i];button.setAttribute('aria-pressed',String(i===shown.type));
   button.textContent=names[i]+(i?' ×'+shown.ammo[i]:'');
   icon(button,i)
  });
  notice(message)
 }
 function notice(message){
  const a=player();
  if(room&&s.phase==='aim'&&!message)message=(myTurn()?T('Your turn','Giliranmu'):T('Waiting for ','Menunggu ')+called(1-room.seat)+'…');
  if(a.chilled&&s.phase==='aim'&&(!room||myTurn()))message='❄ '+T('Frozen · −40% damage','Beku · Serangan −40%');
  const rival=s.ants.at(-1);
  if(s.phase==='aim'&&!message&&rival.boss&&rival.hp){
   message=rival.boss.name+' · '+(rival.altitude?T('Airborne','Terbang'):rival.hidden?bossTips[rival.boss.id]:rival.hp+' HP')
  }
  if(V.isUlt(a.type)&&s.phase==='aim')message='✦ '+ultNames[a.ult]+' · '+ultEffects[a.ult];
  if(s.guide?.obstacle&&s.phase==='aim'){
   const o=s.guide.obstacle;
   message=s.guide.bounce?T('↗ Mushroom bounce','↗ Pantulan jamur'):
    o.anchor!=null?'↓ '+obstacles[o.kind]+T(' · Shoot to drop',' · Tembak agar jatuh'):
    '⊗ '+obstacles[o.kind]+(['barrel','nectar'].includes(o.kind)?T(' · Explosive',' · Meledak'):T(' · Blocks shot',' · Menghalangi'))+'  '+ '◆'.repeat(o.hp)
  }
  if(s.intro)message='♛ '+rival.boss.name+' · '+bossTips[rival.boss.id];
  $('notice').classList.toggle('special',!!s.guide?.bounce||s.guide?.obstacle?.anchor!=null);
  $('notice').classList.toggle('obstructed',!s.intro&&!!s.guide?.obstacle&&s.phase==='aim');
  $('notice').textContent=message||(s.phase==='bot'?T('Enemy ','Musuh ')+s.turn+T(' is aiming…',' membidik…'):s.phase==='flight'?T('In flight!','Meluncur!'):
   (s.turn?'Roux':'Pip')+T(' · Drag to aim',' · Geser untuk membidik'))
 }
 const guide=[
  ['🎯',T('Aim','Membidik'),T('Drag anywhere to set angle and power, then fire. The dots show 80% of the flight, without wind.','Geser jari untuk mengatur sudut dan tenaga, lalu tembak. Titik-titik menunjukkan 80% lintasan, tanpa angin.')],
  ['💨',T('Wind','Angin'),T('Check the arrow at the top each round. The longer a shot flies, the more it drifts.','Cek panah di atas tiap ronde. Makin lama peluru di udara, makin jauh terbawa.')],
  ['🌊',T('Sink them','Tenggelamkan'),T('Dig the ground under an enemy below the blue line. In the campaign you never sink. In a duel it takes a few shots, and it can happen to you.','Gali tanah di bawah musuh sampai melewati garis biru. Di kampanye kamu tidak bisa tenggelam. Di duel perlu beberapa tembakan, dan kamu juga bisa kena.')],
  ['🐜',T('Move','Bergerak'),T('Walk up to 6 m per turn with ◀ ▶ before you fire.','Jalan sampai 6 m tiap giliran dengan ◀ ▶ sebelum menembak.')],
  ['✦','ULTI',T('Hitting an enemy gives 50 mana, ground or cover 25. At 100, tap ULTI, then fire.','Kena musuh dapat 50 mana, kena tanah atau penghalang 25. Saat 100, ketuk ULTI lalu tembak.')],
  ['💥',T('Cover','Penghalang'),T('Red barrels and amber nectar explode. Shoot hanging cherries and icicles to drop them. Light shots bounce once off mushrooms with arrows.','Tong merah dan nektar jingga meledak. Tembak ceri dan es gantung agar jatuh. Peluru ringan memantul sekali di jamur bertanda panah.')],
  ['🎒',T('Loadout','Perlengkapan'),T('Everyone carries seeds, two durians, a rocket and a big bomb. Clear stages to unlock more. Armor takes damage before HP.','Semua pemain membawa biji, dua durian, roket, dan bom besar. Selesaikan stage untuk membuka lainnya. Armor kena lebih dulu sebelum HP.')],
  ['👾',T('Enemies','Musuh'),T('Their team fires once per round and hits at most one volley in two. Every fifth stage has a boss with a new ULTI.','Tim musuh menembak sekali tiap ronde dan paling banyak kena 1 dari 2 tembakan. Tiap 5 stage ada bos yang membuka ULTI baru.')],
  ['🌐','Online',T('Find a player looks for someone for a minute. If nobody is there, the computer plays instead. Send reactions with 😀.','Cari lawan mencari pemain selama 1 menit. Kalau tidak ada, komputer yang jadi lawanmu. Kirim emote lewat 😀.')],
  ['🔍',T('Camera','Kamera'),T('Tap the map for the whole arena. Pinch to zoom, slide two fingers to pan.','Ketuk peta untuk melihat seluruh arena. Cubit untuk zoom, geser dua jari untuk menggeser.')],
  ['◉',T('Coins','Koin'),T('Campaign wins pay coins for outfits. Repeat wins pay 20%.','Menang di kampanye dapat koin untuk kostum. Menang ulang dapat 20%.')],
  ['⌨',T('Keyboard','Keyboard'),T('Arrows aim, A/D walk, numbers pick a shot, U is ULTI, M the map, Space fires, Esc pauses.','Panah membidik, A/D berjalan, angka memilih peluru, U untuk ULTI, M peta, Spasi menembak, Esc jeda.')]
 ];
 function celebrate(){
  $('shade').classList.add('win');
  for(const old of $('shade').querySelectorAll('.confetti'))old.remove();
  if(reduced)return;
  for(let i=0;i<26;i++){
   const bit=document.createElement('i');bit.className='confetti';
   bit.style.cssText=`left:${Math.random()*100}%;background:${['#ffde52','#86ffce','#ff806e','#c98bff','#7cc8ff'][i%5]};animation-delay:${Math.random()*.9}s;animation-duration:${2+Math.random()*1.4}s`;
   $('shade').append(bit);setTimeout(()=>bit.remove(),4600)
  }
 }
 const muteLabel=()=>{$('mute').textContent=sound?T('🔊 Sound on','🔊 Suara nyala'):T('🔇 Sound off','🔇 Suara mati')};
 $('mute').onclick=()=>{$('sound').click();muteLabel()};
 function popup(type){
  $('lobby').inert=$('hud').inert=document.querySelector('header').inert=true;
  stopWalk();clearGesture();dialog=type;$('shade').hidden=false;
  window.PAsponsors?.result($('leave'),type==='end'&&!room);
  const help=type==='help',end=type==='end',account=type==='account';
  $('replay').hidden=!end||!lastShot;
  $('heading').textContent=account?T('My campaign','Kampanye saya'):help?T('How to play','Cara bermain'):
   end?(duo?(s.turn?'Roux':'Pip')+T(' wins!',' menang!'):s.turn?T('Try again','Coba lagi'):T('Stage cleared!','Stage selesai!')):T('Paused','Jeda');
  $('stage').classList.toggle('helping',help);$('tips').hidden=!help;$('detail').hidden=help;$('chips').hidden=true;
  $('medal').hidden=!end;$('shade').classList.remove('win');
  if(help&&!$('tips').childElementCount)for(const [mark,title,text] of guide){
   const card=document.createElement('div'),icon=document.createElement('i'),name=document.createElement('b'),line=document.createElement('span');
   icon.textContent=mark;name.textContent=title;line.textContent=text;card.append(icon,name,line);$('tips').append(card)
  }
  if(end){
   // My own ant at the end: cheering, or in bandages. A duel on one device shows the winner.
   const mine=room?room.seat:duo?s.turn:0,win=duo&&!room||s.turn===mine;
   paint($('medalFace'),mine,win?0:3);if(win)celebrate();
   if(duo)chips($('chips'),[0,1].map(i=>[called(i)+' · '+s.ants[i].hp+' HP',s.turn===i?'gold':'']).concat([[T('Round ','Ronde ')+s.round]]));
   else if(s.turn)chips($('chips'),[[s.ants.slice(1).filter(a=>a.hp).length+T(' enemies left',' musuh tersisa')],[T('Round ','Ronde ')+s.round]])
  }
  $('mute').hidden=type!=='pause';muteLabel();
  $('detail').textContent=account?email+'\n'+save.cleared+T(' of '+total+' stages cleared',' dari '+total+' stage selesai'):help?'':
   arenas[arena]+' · '+T('Round ','Ronde ')+s.round;
  $('resume').textContent=account?T('Close','Tutup'):help?T('Got it','Mengerti'):end?T('Rematch','Main lagi'):T('Resume','Lanjut');
  $('leave').textContent=account?T('Sign out','Keluar akun'):T('Main menu','Menu utama');
  if(room){
   $('restart').hidden=true;
   $('leave').textContent=T('Leave room','Keluar room');
   if(end)$('heading').textContent=myTurn()?T('You win!','Kamu menang!'):called(s.turn)+T(' wins',' menang');
   if(type==='draw')$('heading').textContent=T('Draw','Seri');
   if(end||type==='draw'){
    $('detail').textContent=arenas[arena];
    const next=!!room.game.match;
    $('resume').textContent=next?T('Find another player','Cari lawan lagi'):T('Main menu','Menu utama');
    $('leave').hidden=!next;$('leave').textContent=T('Main menu','Menu utama');
    $('restart').hidden=true;$('resume').focus();return
   }
   $('detail').textContent=T('Online • Room ','Online • Room ')+room.code+T(' · The match stays live.',' · Pertandingan tetap berjalan.')
  }
  $('leave').hidden=help;$('restart').hidden=!!room||help||end||account;$('resume').focus({preventScroll:true});$('shade').firstElementChild.scrollTop=0
 }
 const shotCount=()=>'🎯 '+s.history.length+T(s.history.length===1?' shot':' shots',' tembakan');
 async function record(){
  if(guest){
   if(claimable?.seed!==save.seed){
    claimable={seed:save.seed,moves:s.history.slice(),rules:save.campaignRules};
    try{sessionStorage.setItem('reborn-claim',JSON.stringify(claimable))}catch{}
    count('win');campaign('WinStage',{content_name:'Perjuangan Semut Reborn',stage:1},true);
    note(830,.19,1.25);note(1200,.24,1.15,.12)
   }
   chips($('chips'),[[shotCount()],['◉ +'+V.prize(0,true),'gold']]);
   $('detail').textContent=T('Sign in with Google to keep this win, get ◉ ','Masuk dengan Google untuk menyimpan kemenangan ini, dapat ◉ ')+V.prize(0,true)+
    T(' coins and unlock stage 2.',' koin, dan membuka stage 2.');
   $('resume').textContent=T('Sign in & save','Masuk & simpan');
   return
  }
  if(busy)return;
  busy=true;$('resume').disabled=$('leave').disabled=true;
  $('detail').textContent=T('Saving victory…','Menyimpan kemenangan…');
  try{
   const result=await api('clear',{moves:s.history,seed:save.seed});
   save=result.save;
   const {first,coins}=result.reward;
   note(830,.19,1.25);note(1200,.24,1.15,.12);
   won=true;
   chips($('chips'),[
    ['◉ +'+coins+(first?'':T(' · Replay',' · Main ulang')),'gold'],[shotCount()],
    save.best[arena]===s.history.length&&!first&&['★ '+T('Your best','Rekormu'),'gold'],
    save.cleared>prior&&['🎁 '+rewards(arena+1),'new'],
    save.cleared>prior&&V.capacity(save.cleared)>V.capacity(prior)&&['⚡ '+T('Capacity ','Kapasitas ')+V.capacity(save.cleared),'new']
   ]);
   $('detail').textContent=arenas[arena]+' · '+T('Balance ','Saldo ')+'◉ '+save.coins+'\n'+
    T('Saved to your account ✓','Tersimpan di akun ✓');
   $('resume').textContent=arena===total-1?T('View rewards','Lihat hadiah'):T('Next stage','Stage berikutnya')
  }catch(e){
   $('detail').textContent=T('Save unconfirmed. ','Penyimpanan belum terkonfirmasi. ')+problem(e);
   $('resume').textContent=T('Retry save','Coba simpan')
  }finally{busy=false;$('resume').disabled=$('leave').disabled=false}
 }
 $('account').onclick=()=>popup('account');
 for(const [id,why] of [['gear','kit'],['shop','kit'],['online','online'],['account','save']]){
  const open=$(id).onclick;
  $(id).onclick=function(e){if(guest){note(480);showSignIn(why);return}return open.call(this,e)}
 }
 $('help').onclick=()=>popup('help');$('pause').onclick=()=>popup('pause');
 $('resume').onclick=()=>{
  if(busy)return;
  if(room&&(dialog==='end'||dialog==='draw')){
   const next=room.game.match;forgetRoom();
   if(next){showRoom();roomAction('room-match')}
   return
  }
  if(dialog==='end'){
   if(!duo&&!s.turn){
    if(guest){switchScene(true);showSignIn('win');return}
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
 // Only the presentation clock slows down. All clients and the Worker
 // still advance the exact same fixed-step trajectory.
 let lastShot=null,replay=null;
 function tempo(state,dt){
  if(reduced)return 1;
  if(state.phase!=='flight'){
   const heavy=state.phase==='settle'&&state.time<.09&&state.impact;
   return heavy ? .48 : 1
  }
  let near=false;
  for(const p of state.shots){
   if(p.done)continue;
   const q=V.at(state,p,p.t+.14);
   for(let i=state.turn?0:1;i<(state.turn?1:state.ants.length);i++){
    const a=state.ants[i];
    if(!a.hp||Math.abs(q.x-a.x)>3*a.scale)continue;
    const y=V.bodyY(state,a);
    const dist=Math.hypot(q.x-a.x,q.y-y);
    if(dist<2.3*a.scale&&dist<Math.hypot(p.x-a.x,p.y-y)){near=true;break}
   }
   if(near)break
  }
  state.closeUp+=(+near-state.closeUp)*(1-Math.exp(-dt*16));
  return 1-state.closeUp*.53
 }
 function shotFx(state,e){
  if(e.kind==='fire'){
   state.impact=false;state.closeUp=0;launchSound(state.ants[state.turn].type)
  }
  if(e.kind==='burst'){
   if(e.hits.length||e.radius>=5)state.impact=true;
   impactSound(e)
  }
  if(e.kind==='bounce'){voice(240,1150,.21,.15,0,'triangle');note(820,.12,.37,.09)}
  if(e.kind==='drop')voice(e.pod==='cherry'?660:1250,145,.41,.15,0,'sine');
  view.event(state,e)
 }
 // A replay is a disposable copy of the final volley. It cannot reach
 // record(), sendShot(), turn polling, or the live match event handler.
 $('replay').onclick=()=>{
  if(dialog!=='end'||!lastShot||replay)return;
  replay=structuredClone(lastShot);tick=0;
  view.reset(replay,false);replay.intro=0;shotFx(replay,{kind:'fire'});
  $('shade').hidden=true;$('stage').classList.add('replaying');
  $('skipReplay').hidden=false;$('skipReplay').focus()
 };
 function finishReplay(){
  if(!replay)return;
  replay=null;tick=0;$('stage').classList.remove('replaying');
  $('skipReplay').hidden=true;$('shade').hidden=false;$('replay').focus();
  view.reset(s,false);s.intro=0;view.render(s,time,0)
 }
 $('skipReplay').onclick=finishReplay;
 function event(e){
  shotFx(s,e);
  if(e.kind==='bounce')sync(T('↗ Ricochet!','↗ Memantul!'));

  if(e.kind==='awaken'){
   stopWalk();s.overview=false;
   if(player().type===V.DURIAN){
    voice(170,590,.35,.18,0,'noise');sync(T('Durian toss!','Lempar durian!'));return
   }
   const hz=294;
   voice(hz/3,hz*2,.64,.15,0,'triangle');
   [1,1.5,2,3].forEach((v,i)=>note(hz*v,.26,.82,i*.13));
   sync('✦ '+ultNames[player().ult].toUpperCase()+' ✦')
  }
  if(e.kind==='split'){note(960,.22,.46);note(1250,.22,.51,.05)}
  if(e.kind==='fire'){
   stopWalk();clearGesture();s.overview=false;
   lastShot=typeof structuredClone==='function'?structuredClone({...s,random:null}):null;
   sync(T('In flight!','Meluncur!'))
  }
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
   if(e.broken.length)voice(242,52,.19,.15,0,'triangle');
   const dropped=e.broken.find(o=>o.anchor!=null);
   sync(dropped?'↓ '+obstacles[dropped.kind]:e.blocked?'⛨ −'+e.blocked+' · −'+e.damage+' HP':e.damage?'−'+e.damage+' HP':e.chain?T('Chain blast!','Ledakan berantai!'):e.broken.length?T('Cover destroyed!','Penghalang hancur!'):e.obstacle?obstacles[e.obstacle.kind]+' · ◆'.repeat(e.obstacle.hp):T('Blocked by terrain','Terhalang tanah'))
  }
  if(e.kind==='mana'&&myTurn()&&(!s.turn||duo)){
   sync();if(V.ready(player()))note(990,.21,1.38,.14)
  }
  if(e.kind==='out')sync(T('Out of range','Keluar arena'));
  if(e.kind==='drown'){
   const who=duo||room?called(e.i):e.i?T('Enemy','Musuh'):'Pip';
   sync('🌊 '+who+T(' sank!',' tenggelam!'));
   voice(640,90,.62,.17,0,'sine');voice(300,60,.5,.12,.12,'triangle')
  }
  if(e.kind==='turn'){
   clearGesture();s.panX=s.panY=0;
   if(duo&&!room)s.zoom=1;
   sync();note(550);
   if(myTurn()&&player().hp<=33){note(135,.23,.49,.1);note(114,.21,.48,.29)}
   if(room){if(ply>=120)popup('draw');else schedule(100)}
  }
  if(e.kind==='win'){
   sync(duo?T('Duel complete','Duel selesai'):s.turn?T('Defeat','Kalah'):T('Victory','Menang'));
   ((room?!myTurn():!duo&&s.turn)?[392,330,262,196]:[330,440,554,660]).forEach((n,i)=>note(n,.25,1.04,i*.11));popup('end');if(!duo&&!s.turn)record()
  }
 }
 $('fire').onclick=()=>{if(active()&&room){sendShot();return}if(active()&&V.fire(s)){clearGesture();onLaunch();canvas.focus()}};
 for(const el of [$('angle'),$('power')])el.oninput=()=>{if(active()){player()[el.id]=+el.value;refreshAim()}};
 weapons.forEach(b=>b.onclick=()=>{
  const i=+b.dataset.shot;
  if(active()&&player().ammo[i]){
   player().type=i;setPicker(false);sync();note(440+i*58);canvas.focus()
  }
 });
 const pointers=new Map();
 let pinch=null,dirty=false;
 function clearGesture(){
  pointers.clear();drag=pinch=null;dirty=false
 }
 function zoomLabel(){
  const label=Number((s.zoom||1).toFixed(2))+'×';
  $('zoom').textContent=label;$('zoom').setAttribute('aria-label','Zoom '+label)
 }
 function setZoom(value){
  if(!active())return;
  const wasWide=s.overview;
  s.overview=false;s.zoom=V.cap(value,.55,1.65);
  if(wasWide)sync();else zoomLabel()
 }
 $('zoom').onclick=()=>{
  clearGesture();s.panX=s.panY=0;
  const z=s.zoom||1;
  setZoom(s.overview?1:z<1?1:z<1.35?1.4:.7);canvas.focus()
 };
 canvas.addEventListener('wheel',e=>{
  if(!active()||e.ctrlKey||e.metaKey)return;
  e.preventDefault();setZoom((s.zoom||1)*Math.exp(-e.deltaY*.0014))
 },{passive:false});
 function pair(){
  const [a,b]=pointers.values();
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(12,Math.hypot(a.x-b.x,a.y-b.y))}
 }
 function applyGesture(){
  dirty=false;
  if(!active()||transitioning>0)return;
  if(pinch&&pointers.size===2){
   const q=pair(),unit=pinch.unit*pinch.zoom;
   setZoom(pinch.zoom*q.d/pinch.d);
   s.panX=V.cap(pinch.panX+(pinch.x-q.x)*unit/s.zoom,-s.width,s.width);
   s.panY=V.cap(pinch.panY+(q.y-pinch.y)*unit/s.zoom,-9,27);
   return
  }
  const p=drag&&pointers.get(drag.id);
  if(!p)return;
  const a=player(),dir=s.turn?-1:1;
  let angle,power;
  if(drag.touch){
   // Relative aiming keeps the target visible above the player's thumb.
   const dx=p.x-drag.x,dy=p.y-drag.y;
   if(Math.hypot(dx,dy)<4)return;
   angle=drag.angle-dy*.32;power=drag.power+dir*dx*.4
  }else{
   const pos=view.point(p.x,p.y),dx=(pos.x-a.x)*dir,dy=pos.y-V.floor(s,a.x)-1;
   if(dx<.1)return;
   angle=Math.atan2(dy,dx)*180/Math.PI;
   power=Math.hypot(dx,dy)*(s.overview?2.5:10)
  }
  angle=V.cap(Math.round(angle),15,78);power=V.cap(Math.round(power),10,100);
  if(a.angle!==angle||a.power!==power){a.angle=angle;a.power=power;refreshAim()}
 }
 // Skip the entrance immediately on any battle input, before changing the shot.
 function skipIntro(){
  if(s?.intro&&!menu&&!dialog){s.intro=0;transitioning=.53;sync()}
 }
 addEventListener('pointerdown',skipIntro,true);
 addEventListener('keydown',skipIntro,true);
 canvas.onpointerdown=e=>{
  if(!active()||pointers.size>=2||e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);
  const point={x:e.clientX,y:e.clientY};
  pointers.set(e.pointerId,point);
  if(pointers.size===1){
   drag={id:e.pointerId,...point,angle:player().angle,power:player().power,touch:e.pointerType==='touch'};
   dirty=!drag.touch
  }else{
   if(drag){player().angle=drag.angle;player().power=drag.power}
   const unit=s.overview?11/canvas.clientWidth:Math.abs(view.point(0,0).x-view.point(1,0).x);
   pinch={...pair(),unit,panX:s.panX||0,panY:s.panY||0,zoom:s.zoom||1};
   drag=null;refreshAim()
  }
 };
 canvas.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});dirty=true
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(!pointers.has(e.pointerId))return;
  if(dirty&&e.type==='pointerup')applyGesture();
  clearGesture()
 };
 addEventListener('blur',clearGesture);
 addEventListener('keydown',e=>{
  if(replay){if(e.key==='Escape')finishReplay();return}
  if(e.metaKey||e.altKey||e.ctrlKey)return;
  if(e.key==='Escape'&&!e.repeat){
   if($('ammo').getAttribute('aria-expanded')==='true'){setPicker(false);$('ammo').focus();return}
   if(!$('faces').hidden){openFaces(false);$('emote').focus();return}
   if(dialog==='shop')$('shopClose').click();else if(dialog==='room')$('leaving').click();else if(dialog==='kit')$('cancel').click();else if(dialog&&dialog!=='end')$('resume').click();else if(!menu&&!dialog)popup('pause');return
  }
  if(!active())return;
  if(e.code==='Space'&&!e.repeat&&e.target.tagName!=='BUTTON'){e.preventDefault();$('fire').click()}
  if(e.code==='KeyU'&&!e.repeat){$('ulti').click();return}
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
  const raw=(now-previous)/1000,dt=Math.min(.08,raw);previous=now;
  if(document.hidden){requestAnimationFrame(frame);return}
  if(replay){
   time+=dt;tick+=dt*tempo(replay,dt)*(reduced?1:.86);
   while(tick>=1/60&&replay.phase!=='end'){
    V.step(replay,1/60,e=>shotFx(replay,e));tick-=1/60
   }
   if(replay.phase==='end')finishReplay();
   else view.render(replay,time,dt,tick);
   requestAnimationFrame(frame);return
  }
  if(!dialog||dialog==='shop'){
   time+=dt;transitioning=Math.max(0,transitioning-dt);
   if(speech.length&&!menu)float();
   if(!menu){
    if(s.intro){s.intro=Math.max(0,s.intro-dt);if(!s.intro){transitioning=.53;sync()}}
    if(stride){stepTime-=dt;if(stepTime<=0){takeStep();stepTime=.052}}
    view.budget(raw);
    if(dirty)applyGesture();
    tick+=dt*tempo(s,dt);
    while(tick>=1/60&&!dialog){V.step(s,1/60,event);tick-=1/60}
    if(['flight','walk'].includes(s.phase)&&Math.floor(time*25)!==Math.floor((time-dt)*25))radar();
    if(s.phase==='bot'&&Math.floor(time*10)!==Math.floor((time-dt)*10))sync()
   }
   view.render(s,time,dt,tick)
  }
  requestAnimationFrame(frame)
 }
 switchScene(true);$('loading').hidden=true;requestAnimationFrame(frame);connect()
})();
