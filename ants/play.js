(()=>{
 'use strict';
 const $=id=>document.getElementById(id),V=Volley,canvas=$('field');
 const arenas=[T('Clover Creek','Lembah Semanggi'),T('Sunset Dunes','Bukit Senja'),T('Firefly Ridge','Puncak Kunang')];
 const names=[T('Seed','Biji'),T('Berries','Beri'),T('Frost','Es')];
 const weapons=[...document.querySelectorAll('[data-shot]')];
 let view,s,arena=0,duo=false,menu=true,dialog='',previous=0,time=0,sound=true,audio,drag=null;
 try{sound=localStorage.getItem('pocket-arcade-snd')!=='0'}catch{}
 try{view=Garden(canvas)}catch(err){
  console.error(err);
  $('loading').textContent=T('This game needs WebGL. Try a browser with hardware acceleration.','Game ini perlu WebGL. Gunakan browser dengan akselerasi grafis.');
  $('loading').style.pointerEvents='none';$('lobby').hidden=true;return
 }
 function note(hz,len=.11,slide=1.4,wait=0){
  if(!sound)return;
  try{
   audio??=new AudioContext();if(audio.state==='suspended')audio.resume();
   const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime+wait;
   o.type='triangle';o.frequency.value=hz;o.frequency.setValueAtTime(hz,now);
   o.frequency.exponentialRampToValueAtTime(hz*slide,now+len);
   g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.14,now+.01);
   g.gain.exponentialRampToValueAtTime(.0001,now+len);
   o.connect(g).connect(audio.destination);o.start(now);o.stop(now+len)
  }catch{}
 }
 function setSound(){
  $('sound').setAttribute('aria-pressed',String(sound));$('waves').style.opacity=sound?'1':'.12'
 }
 $('sound').onclick=()=>{sound=!sound;setSound();note(620);try{localStorage.setItem('pocket-arcade-snd',sound?'1':'0')}catch{}};
 setSound();
 $('expand').hidden=!document.fullscreenEnabled;
 $('expand').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else $('stage').requestFullscreen().catch(()=>{})};
 const player=()=>s.ants[s.turn];
 const active=()=>!menu&&!dialog&&s.phase==='aim';
 let transitioning=0;
 function switchScene(lobby){
  transitioning=!lobby&&menu&&!matchMedia('(prefers-reduced-motion:reduce)').matches ? .53 : 0;
  menu=lobby;drag=null;dialog='';
  $('stage').classList.toggle('battle',!lobby);
  $('lobby').hidden=$('back').hidden=!lobby;
  $('hud').hidden=$('pause').hidden=lobby;
  $('shade').hidden=true;
  $('lang').hidden=!lobby;
  s=V.create(arena,duo);view.reset(s,lobby);
  $('name').textContent=arenas[arena];$('number').textContent='ARENA 0'+(arena+1)+' / 03';
  if(!menu){
   window.PAplayer?.play('antvolley');note(370);note(550,.17,1.2,.11);canvas.focus();sync()
  }
 }
 function mode(value){
  duo=value;note(480);
  $('solo').setAttribute('aria-pressed',String(!duo));$('duo').setAttribute('aria-pressed',String(duo))
 }
 $('solo').onclick=()=>mode(false);$('duo').onclick=()=>mode(true);
 $('prev').onclick=()=>{arena=(arena+2)%3;switchScene(true);note(340)};
 $('next').onclick=()=>{arena=(arena+1)%3;switchScene(true);note(435)};
 $('play').onclick=()=>{
  if(window.PAplayer?.locked('antvolley'))PAplayer.ask(()=>switchScene(false));
  else switchScene(false)
 };
 function sync(message){
  const a=player();
  for(let i=0;i<2;i++){
   const hp=s.ants[i].hp;
   $('h'+i).style.width=hp+'%';$('v'+i).textContent=hp;
   $('p'+i).textContent=i?(duo?'P2 · Roux':'CPU · Roux'):'P1 · Pip';
   $('p'+i).parentNode.classList.toggle('active',i===s.turn)
  }
  $('round').textContent=T('ROUND ','RONDE ')+s.round;
  $('wind').textContent=(s.wind<0?'← ':s.wind>0?'→ ':'')+Math.abs(s.wind).toFixed(1)+' m/s';
  $('angle').value=Math.round(a.angle);$('power').value=Math.round(a.power);
  $('av').textContent=Math.round(a.angle)+'°';$('pv').textContent=Math.round(a.power)+'%';
  for(const el of [$('fire'),$('angle'),$('power')])el.disabled=!active();
  weapons.forEach((button,i)=>{
   button.disabled=!active()||!a.ammo[i];button.setAttribute('aria-pressed',String(i===a.type));
   button.textContent=names[i]+(i?' ×'+a.ammo[i]:'');
   button.style.setProperty('--ball','#'+V.specs[i].color.toString(16).padStart(6,'0'))
  });
  $('notice').textContent=message||(s.phase==='bot'?T('Roux is aiming…','Roux membidik…'):s.phase==='flight'?T('In flight!','Meluncur!'):
   (s.turn?'Roux':'Pip')+T(' · Drag to aim',' · Geser untuk membidik'))
 }
 function popup(type){
  drag=null;dialog=type;$('shade').hidden=false;
  const help=type==='help',end=type==='end';
  $('heading').textContent=help?T('How to play','Cara bermain'):end?(s.turn?'Roux':'Pip')+T(' wins!',' menang!'):T('Paused','Jeda');
  $('detail').textContent=help?T(
   'Take turns reducing your rival’s health to zero. Drag toward the target or use the sliders. The dots show the start of the arc. Wind pushes shots in the arrow direction.\n\nSeeds are unlimited. Berries fire a spread of three. Save your single frost shot for a big blast.\n\nArrows adjust angle and power. Use 1–3 to switch shots, Space to fire and Esc to pause.',
   'Turunkan nyawa lawan hingga nol. Geser ke arah target atau atur sudut dan tenaga. Titik menunjukkan awal lintasan. Angin mendorong tembakan searah panah.\n\nBiji tak terbatas. Beri menembakkan tiga peluru sekaligus. Es memberi ledakan besar sekali per duel.\n\nPanah mengatur sudut dan tenaga. Pilih 1–3 untuk peluru, Spasi menembak dan Esc untuk jeda.'):
   arenas[arena]+' · '+T('Round ','Ronde ')+s.round;
  $('resume').textContent=help?T('Got it','Mengerti'):end?T('Rematch','Main lagi'):T('Resume','Lanjut');
  $('leave').hidden=help;$('restart').hidden=help||end;$('resume').focus()
 }
 $('help').onclick=()=>popup('help');$('pause').onclick=()=>popup('pause');
 $('resume').onclick=()=>{
  if(dialog==='end'){switchScene(false);return}
  dialog='';$('shade').hidden=true;if(!menu)canvas.focus();else $('help').focus()
 };
 $('restart').onclick=()=>switchScene(false);$('leave').onclick=()=>switchScene(true);
 function event(e){
  view.event(s,e);
  if(e.kind==='fire'){note(760,.32,.12);sync(T('In flight!','Meluncur!'))}
  if(e.kind==='burst'){
   if(e.damage){
    const pop=document.createElement('b'),spot=view.screen(e.x,e.y+1.7);
    pop.className='damage';pop.textContent='−'+e.damage;
    pop.style.left=V.cap(spot.x,9,91)+'%';pop.style.top=V.cap(spot.y,21,74)+'%';
    $('hud').appendChild(pop);setTimeout(()=>pop.remove(),930)
   }
   note(165,.36,.2);if(e.damage)note(530,.2,1.6,.1);
   sync(e.damage?'−'+e.damage+' HP':T('Blocked by terrain','Terhalang tanah'))
  }
  if(e.kind==='out')sync(T('Out of range','Keluar arena'));
  if(e.kind==='turn'){sync();note(550)}
  if(e.kind==='win'){
   [330,440,554,660].forEach((n,i)=>note(n,.25,1.04,i*.11));popup('end')
  }
 }
 $('fire').onclick=()=>{if(active()&&V.fire(s)){drag=null;event({kind:'fire'});canvas.focus()}};
 for(const el of [$('angle'),$('power')])el.oninput=()=>{if(active()){player()[el.id]=+el.value;sync()}};
 weapons.forEach((b,i)=>b.onclick=()=>{if(active()&&player().ammo[i]){player().type=i;sync();note(440+i*90);canvas.focus()}});
 function aim(e){
  if(!active()||transitioning>0||e.pointerId!==drag)return;
  const a=player(),pos=view.point(e.clientX,e.clientY);
  const dx=(pos.x-a.x)*(s.turn?-1:1),dy=pos.y-V.floor(s,a.x)-1;
  if(dx<.1)return;
  a.angle=V.cap(Math.round(Math.atan2(dy,dx)*180/Math.PI),15,78);
  a.power=V.cap(Math.round(Math.hypot(dx,dy)*10),10,100);sync()
 }
 canvas.onpointerdown=e=>{if(active()){drag=e.pointerId;canvas.setPointerCapture(drag);aim(e)}};
 canvas.onpointermove=aim;canvas.onlostpointercapture=()=>drag=null;
 addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey)return;
  if(e.key==='Escape'&&!e.repeat){
   if(dialog&&dialog!=='end')$('resume').click();else if(!menu&&!dialog)popup('pause');return
  }
  if(!active())return;
  if(e.code==='Space'&&!e.repeat&&e.target.tagName!=='BUTTON'){e.preventDefault();$('fire').click()}
  if(['1','2','3'].includes(e.key))weapons[+e.key-1].click();
  if(e.key.startsWith('Arrow')){
   e.preventDefault();let a=player();
   a.angle=V.cap(a.angle+(e.key==='ArrowUp')-(e.key==='ArrowDown'),15,78);
   a.power=V.cap(a.power+(e.key==='ArrowRight')-(e.key==='ArrowLeft'),10,100);sync()
  }
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!menu&&!dialog)popup('pause')});
 function frame(now){
  const dt=Math.min(.05,(now-previous)/1000);previous=now;
  if(!dialog){
   time+=dt;transitioning=Math.max(0,transitioning-dt);
   if(!menu){
    V.step(s,dt,event);
    if(s.phase==='bot'&&Math.floor(time*10)!==Math.floor((time-dt)*10))sync()
   }
   view.render(s,time,dt)
  }
  requestAnimationFrame(frame)
 }
 switchScene(true);$('loading').hidden=true;requestAnimationFrame(frame)
})();
