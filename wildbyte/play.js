(()=>{
 'use strict';
 const $=q=>document.querySelector(q),buttons=Array.from(document.querySelectorAll('#actions button'));
 const {beasts,regions,create,read,act,intent,attacks,finish}=Wild,dialog=$('#dialog');
 const KEY='wildbyte-league-v1';
 let p=Wild.initial(),saved=true,game,view,busy=false,sound=true,audio,done=false;
 try{p=read(JSON.parse(localStorage.getItem(KEY)))}catch{saved=false}
 function save(){
  try{localStorage.setItem(KEY,JSON.stringify(p));saved=true}catch{saved=false}
 }
 const element=[T('Grove','Daun'),T('Flame','Api'),T('Tide','Air')];
 const actionNames=[T('Quick strike','Serang'),'',T('Guard','Tangkis'),T('Evolve','Evolusi')];
 const intents={strike:T('Strike','Serang'),burst:T('Heavy hit','Serangan kuat'),shield:T('Shield','Perisai')};
 const icons=[
  'M14 2 4 14h7l-1 8 10-13h-7z',
  'M12 2 14 9 22 12 14 15 12 22 9 15 2 12 9 9ZM3 3l2 2m14 14 2 2M19 5l2-2M3 21l2-2',
  'M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6',
  'M12 2l5 9-5 11-5-11zM5 7 2 11l4 6m13-10 3 4-4 6'
 ];
 const colors=['#ffdd60','#64e8ff','#85ffbf','#df9dff'];
 const n=i=>String(i).padStart(2,'0');
 const region=()=>T(...regions[game.stage]);
 window.arcadeBusy=()=>busy||dialog.open||game?.round>1&&!done;
 try{view=WildScene($('#scene'))}catch(e){$('#error').hidden=false;console.error(e);return}
 if(location.protocol==='file:')$('#back')?.remove();
 function unlock(){
  if(!sound)return;
  try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume()}catch{}
 }
 function tone(hz,target,len=.15,type='sine',delay=0,vol=.09){
  if(!audio||!sound)return;
  const o=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+delay;
  o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(target,t+len);
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(vol,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(gain).connect(audio.destination);o.start(t);o.stop(t+len+.01)
 }
 function chord(notes){
  notes.forEach((v,j)=>tone(v,v*1.01,.37,'triangle',j*.086,.145))
 }
 $('#audio').onclick=()=>{sound=!sound;$('#waves').style.display=sound?'':'none';$('#audio').setAttribute('aria-pressed',String(sound));unlock();tone(520,790)};
 function hud(side,f){
  const b=beasts[f.i],panel=$(side);
  panel.style.setProperty('--accent',b.color);
  $(side+' small').textContent=(b.digital?T('Circuit','Digital'):T('Wild','Alam'))+'  /  '+element[b.element];
  $(side+' strong').textContent=b.name+(f.evolved?' ✦':'');
  $(side+' span').textContent=f.hp+' / '+f.max;
  $(side+' i').style.width=f.hp/f.max*100+'%';
  $(side+' i').style.backgroundColor=f.hp/f.max<.25?'#ff656d':''
 }
 function actionUI(){
  const a=game.you,b=beasts[a.i],m=attacks(game);
  buttons.forEach((btn,i)=>{
   const move=m[i],name=i===1?T(b.en,b.id):i===3&&a.evolved?T('Overdrive','Ledakan'):actionNames[i];
   const info=i===2?T('Block 85%','Blok 85%'):move.damage+' DMG';
   btn.style.setProperty('--c',colors[i]);
   btn.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[i]+'"/></svg><span><b>'+name+'</b><small>'+info+' · '+(move.gain>0?'+':'')+move.gain+' ⚡</small></span>';
   btn.disabled=busy||done||move.gain+a.energy<0
  });
  $('#turn>b').innerHTML=T('TURN ','GILIRAN ')+n(game.round)+[1,2,3].map(i=>'<i class="'+(i<=a.energy?'charged':'')+'"></i>').join('');
  $('#turn>b').setAttribute('aria-label',T('Turn ','Giliran ')+game.round+T(', energy ', ', energi ')+a.energy+'/3');
  $('#roster').disabled=$('#help').disabled=$('#lang').disabled=busy;
  $('#roster').textContent=T('Team ','Tim ')+p.owned.length+' / 6  ›'
 }
 function ready(){
  const threat=intent(game),b=beasts[game.rival.i];
  hud('#me',game.you);hud('#them',game.rival);
  actionUI();
  $('#log').textContent=b.name+'  →  '+intents[threat.kind]+'  ·  '+threat.power+' DMG'
 }
 function start(){
  window.PAsponsors?.clearResult?.();
  done=false;busy=false;game=create(p);
  $('#course b').textContent=T('STAGE ','STAGE ')+n(game.stage+1)+' / 06';
  $('#course strong').textContent=region();
  $('#course div').innerHTML=regions.map((_,i)=>'<i class="'+(i===game.stage?'now':i<p.cleared?'done':'')+'"></i>').join('');
  view.setup(game);ready()
 }
 let time=0;
 const wait=ms=>new Promise(resolve=>{
  const end=time+ms;
  function check(){if(time>=end)resolve();else requestAnimationFrame(check)}
  requestAnimationFrame(check)
 });
 function pop(right,amount){
  const el=$('#float');el.style.left=right?'71%':'29%';el.style.color=right?'#fffa87':'#ff92ac';
  el.textContent='−'+amount;
  el.animate([{transform:'translate(-50%,0) scale(.7)',opacity:0},{transform:'translate(-50%,-40%) scale(1.12)',opacity:1,offset:.22},{transform:'translate(-50%,-120%)',opacity:0}],{duration:650,fill:'forwards'})
 }
 async function strike(side,kind,guard,amount,update){
  view.play(side,kind,guard);
  const ms=view.reduce?300:kind==='evolve'?1120:890;
  if(kind==='evolve')chord([392,494,588,785,988,1175]);
  else tone(kind==='strike'?160:292,kind==='strike'?560:1190,.31,'triangle');
  await wait(ms*.59);
  update();pop(!side,amount);
  if(guard)chord([970,1250]);
  else{tone(146,32,.34,'triangle',0,.29);tone(234,52,.13,'sawtooth',0,.061)}
  await wait(ms*.41+140)
 }
 async function choose(id){
  if(window.PAaccess && !PAaccess.allow())return;
  if(busy||done||dialog.open)return;
  const ev=act(game,id);if(!ev)return;
  unlock();busy=true;actionUI();
  const label=$('#log'),me=beasts[game.you.i],other=beasts[game.rival.i];
  if(id===2){
   chord([394,589,789]);label.textContent=T('Guard raised','Siap menangkis')+' · +'+ev.heal+' HP';
   hud('#me',{...game.you,hp:game.you.hp+ev.hit});await wait(425)
  }else{
   label.textContent=me.name+' · '+(ev.evolve?actionNames[3]:buttons[id].querySelector('b').textContent);
   await strike(0,['strike','burst','','evolve'][id],ev.threat.kind==='shield'&&id!==3,ev.damage,()=>{
    hud('#them',game.rival);hud('#me',{...game.you,hp:game.you.hp+ev.hit})
   })
  }
  if(game.rival.hp){
   label.textContent=other.name+' · '+intents[ev.threat.kind];
   await strike(1,ev.threat.kind,id===2,ev.hit,()=>hud('#me',game.you))
  }
  busy=false;
  if(!game.outcome){ready();return}
  done=true;
  const win=game.outcome==='win',added=finish(p,game);
  actionUI();
  if(win)save();
  chord(win?[523,659,784,1047]:[349,277,196]);
  const title=win?(game.stage===5?T('League champion!','Juara liga!'):T('Victory!','Menang!')):T('Knocked out','Kalah');
  label.textContent=title;
  const details=(added?other.name+T(' joined your team!',' masuk timmu!'):win?T('Stage cleared','Stage selesai'):T('Try guarding the heavy hit.','Coba tangkis serangan kuat.'))+'\n'+
   (win?(saved?T('Saved on this device','Tersimpan di perangkat ini'):T('Storage unavailable','Penyimpanan tidak tersedia')):T('Your team is ready for a rematch.','Timmu siap bertarung lagi.'));
  modal(region(),title,details,[[T('Team','Tim'),team],[win?(game.stage===5?T('Play again','Main lagi'):T('Next stage','Stage berikut')):T('Retry','Coba lagi'),start]],true)
 }
 function modal(tag,title,copy,choices,isResult=false){
  $('#label').textContent=tag;$('h2').textContent=title;$('#content').textContent=copy;$('#choices').replaceChildren();
  for(const [name,action] of choices){
   const b=document.createElement('button');b.textContent=name;
   b.onclick=()=>{dialog.close();action?.()};$('#choices').append(b)
  }
  if(!dialog.open)dialog.showModal();
  window.PAsponsors?.result($('#choices'),isResult)
 }
 function team(){
  const between=game.round===1||done,photos=view.thumbnails();
  modal(p.wins+T(' WINS',' KEMENANGAN'),T('Your team','Timmu'),'',[[T('Back','Kembali'),done?start:null]]);
  const grid=document.createElement('div');grid.id='collection';
  beasts.forEach((b,i)=>{
   const btn=document.createElement('button'),owned=p.owned.includes(i);
   btn.innerHTML='<img alt="" src="'+photos[i]+'">'+b.name+'<small>'+(owned?element[b.element]+' · '+b.hp+' HP':T('Win stage ','Menangi stage ')+(i-2))+'</small>';
   btn.disabled=!owned||!between;btn.className=i===p.pick?'selected':'';
   btn.onclick=()=>{p.pick=i;save();dialog.close();start()};
   grid.append(btn)
  });
  const hint=document.createElement('p');
  hint.textContent=between?T('Pick a fighter. Circuit monsters face wild rivals.','Pilih petarung. Monster digital melawan monster alam.'):T('Switch fighters before the first turn.','Ganti petarung sebelum giliran pertama.');
  $('#content').append(grid,hint);
  if(between&&p.cleared){
   const stages=document.createElement('select');stages.setAttribute('aria-label','Stage');
   regions.forEach((r,i)=>{if(i<=p.cleared)stages.add(new Option(n(i+1)+' · '+T(...r),i))});
   stages.value=p.stage;
   stages.onchange=()=>{p.stage=Number(stages.value);save();dialog.close();start()};
   $('#content').append(stages)
  }
 }
 $('#roster').onclick=team;
 $('#help').onclick=()=>modal('WILDBYTE',T('How to play','Cara main'),T(
  'Choose a move with a tap or keys 1–4. The center bar shows the next enemy attack. Strike to charge. Guard blocks 85% and restores up to 8 HP.\n\nAt 2 energy, use your element. Flame beats Grove, Grove beats Tide and Tide beats Flame. At 3, evolve to break shields and strengthen your attacks.\n\nBeat a Circuit rival to recruit it. Open Team before your first turn to switch or replay a stage.',
  'Ketuk jurus atau tekan 1–4. Bar tengah menunjukkan serangan lawan berikutnya. Serang untuk mengisi energi. Tangkis menahan 85% serangan dan memulihkan hingga 8 HP.\n\nGunakan 2 energi untuk jurus elemen. Api unggul atas Daun, Daun atas Air, dan Air atas Api. Dengan 3 energi, evolusi menembus perisai dan memperkuat serangan.\n\nKalahkan lawan digital untuk merekrutnya. Buka Tim sebelum giliran pertama untuk berganti monster atau mengulang stage.'
 ),[[T('Got it','Mengerti')]]);
 dialog.oncancel=e=>{if(done){e.preventDefault();dialog.close();start()}};
 buttons.forEach((b,i)=>b.onclick=()=>choose(i));
 addEventListener('keydown',e=>{if(!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&/^[1-4]$/.test(e.key))choose(+e.key-1)});
 let last=0;
 function frame(now){
  if(window.PAaccess?.locked){last=now;requestAnimationFrame(frame);return}
  time+=Math.min(67,now-last);last=now;
  if(!dialog.open)view.draw(time/1000);
  requestAnimationFrame(frame)
 }
 start();requestAnimationFrame(frame)
})();
