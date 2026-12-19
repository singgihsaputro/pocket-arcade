'use strict';
const $=id=>document.getElementById(id), world=$('world'),glass=$('glass'),back=$('sky'),bg=back.getContext('2d');
const draw=renderer(world),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const labels=[
 [T('Endless run','Lari tanpa henti'),'Fox','Run',T('← → change lane · A / space to jump · Swipe or tap the screen','← → pindah jalur · A / spasi lompat · Usap layar atau ketuk')],
 [T('Space shooter','Tembak luar angkasa'),'Star','Patrol',T('Stick / arrows to move · Hold A / space or drag to fire · B for a bomb','Stik / panah untuk bergerak · Tahan A / spasi atau seret untuk menembak · B untuk ledakan')],
 [T('Survival','Bertahan hidup'),'Serpent','',T('Steer with the D-pad or swipe · Eat apples and grab gems','Arahkan dengan D-pad atau usap layar · Makan apel dan ambil permata')],
 [T('Brick breaker','Pemecah bata'),'Brick','fall',T('A / space to launch · Move the paddle with ← → or drag','A / spasi untuk meluncurkan · Gerakkan pemantul dengan ← → atau seret layar')],
 [T('Memory','Ingatan'),'Pair','Up',T('Tap two matching cards, or pick with the arrows and A','Ketuk dua kartu yang sama atau pilih dengan panah dan A')],
 [T('Reflex','Refleks'),'Mole','Bonk',T('Tap the moles, or pick with the arrows and A · Avoid the red crosses','Ketuk tikus atau pilih dengan panah dan A · Hindari tanda silang merah')]
];
for(const g of games.slice(6))labels.push([g.genre,...g.name.split(' '),g.hint]);
function read(k,def){try{return localStorage.getItem(k)??def}catch{return def}}
function save(k,v){try{localStorage.setItem(k,v)}catch{}}
let sound=read('pocket-arcade-snd','1')==='1',audio;
function sfx(name){
 if(!sound||!SFX[name])return;
 try{
  audio??=new AudioContext();if(audio.state==='suspended')audio.resume();
  let [hz,time,type,vol,slide=0]=SFX[name],osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
  osc.type=type==='square'?'triangle':type;osc.frequency.setValueAtTime(hz,now);osc.frequency.exponentialRampToValueAtTime(Math.max(hz+slide,40),now+time);
  gain.gain.setValueAtTime(vol*1.4,now);gain.gain.exponentialRampToValueAtTime(.0001,now+time);
  osc.connect(gain).connect(audio.destination);osc.start(now);osc.stop(now+time+.01)
 }catch{}
}
if(typeof window!=='undefined')window.arcadeBusy=()=>mode==='play'||mode==='pause';
let id=0,s,mode='menu',keys={},t=0,prev=0,dirty=true,best=0,prevSky=-1;
const pads=[...document.querySelectorAll('[data-key]')],rack=$('cards');

const filters=$('filters'),categoryOf=g=>g.category||'Awal';
// Categories keep their Indonesian keys; only the button text follows the language.
const categoryName={Semua:T('All','Semua'),Awal:T('Classics','Awal'),Legenda:T('Legends','Legenda'),Aksi:T('Action','Aksi'),'Teka-teki':T('Puzzle','Teka-teki'),
 Olahraga:T('Sports','Olahraga'),Petualangan:T('Adventure','Petualangan'),Strategi:T('Strategy','Strategi'),Berdua:T('2 players','Berdua'),Nusantara:T('Nusantara','Nusantara')};
function filterGames(category){

 let visible=0;
 [...rack.children].slice(0,games.length).forEach((b,i)=>{
  b.hidden=category!=='Semua'&&categoryOf(games[i])!==category;
  if(!b.hidden)visible++
 });
 [...filters.children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===category)));
 $('total').textContent=visible+' / '+games.length+T(' GAMES',' GAME')
}
for(let title of ['Semua',...new Set(['Legenda',...games.map(categoryOf)])]){
 let b=document.createElement('button');b.dataset.category=title;b.textContent=categoryName[title]||title;
 b.onclick=()=>{filterGames(title);sfx('flip')};filters.append(b)
}
function browse(direction){
 let next=id;
 do{next=(next+direction+games.length)%games.length}while(rack.children[next].hidden);
 select(next);sfx('flip')
}
games.forEach((g,i)=>{
 let b=document.createElement('button'),thumb=document.createElement('canvas'),layer=document.createElement('canvas');
 thumb.width=layer.width=320;thumb.height=layer.height=174;
 function preview(){
 let c=thumb.getContext('2d');sky(c,320,174,i,1.11,true);feature(i,1.11,320/174,.5,.51,.96);
 raster(layer.getContext('2d'),320,174);c.drawImage(layer,0,0);
 }
 if(i<6||typeof IntersectionObserver==='undefined')preview();
 else{
  let observer=new IntersectionObserver(entries=>{
   if(!entries.some(e=>e.isIntersecting))return;
   observer.disconnect();preview();dirty=true
  },{rootMargin:'240px'});
  observer.observe(thumb)
 }
 b.dataset.n=String(i+1).padStart(2,'0');b.append(thumb,g.name);globalThis.PAplayer?.mark?.(b,g.id);b.onclick=()=>{select(i);sfx('flip');$('device').scrollIntoView({block:'nearest',behavior:reduce?'instant':'smooth'})};rack.append(b)
});
filterGames('Semua');
$('random').onclick=()=>{
 const choices=games.map((g,i)=>i).filter(i=>!rack.children[i].hidden&&i!==id);
 if(choices.length)rack.children[pick(choices)].onclick()
};
const recordKey=()=> 'pocket3d-'+games[id].id;
function setMode(next){
 mode=next;
 if(mode==='over')globalThis.PAsponsors?.finished?.();else globalThis.PAsponsors?.sync();
 dirty=true;touch=null;fingers.clear();prevSky=-1;keys={};pads.forEach(b=>b.classList.remove('held'));
 $('mission').hidden=true;
 $('intro').hidden=mode!=='menu';$('hud').hidden=mode!=='play';
 $('modal').hidden=!['pause','over'].includes(mode);
 if(mode==='pause'||mode==='over'){
  $('detail').textContent=games[id].name.toUpperCase();
  $('help').hidden=mode!=='pause';
  $('help').textContent=labels[id][3];
  $('title').textContent=mode==='pause'?T('Paused','Jeda'):s.verdict?s.verdict:s.win?T('Cleared!','Berhasil!'):s.newBest?T('New record!','Rekor baru!'):T('Finished!','Selesai!');
  $('result').textContent=games[id].two?games[id].stats(s):T('Score ','Skor ')+s.score+T('  ·  Best ','  ·  Rekor ')+best;
  $('resume').textContent=mode==='pause'?T('Resume','Lanjut'):T('Play again','Main lagi')
 }
 $('best').textContent=T('★ Best ','★ Rekor ')+best
}
function select(i){
 id=(i+games.length)%games.length;best=+read(recordKey(),0)||0;
 if(rack.children[id].hidden)filterGames('Semua');
 let [genre,a,b,hint]=labels[id];$('genre').textContent=genre.toUpperCase();
 $('heading').innerHTML=a+'<span>'+b+'</span>';$('heading').className=Math.max(a.length,b.length)>=8?'extra':Math.max(a.length,b.length)>=7?'wide':Math.max(a.length,b.length)>=5?'long':'';
 $('instructions').textContent=hint;
 $('play').innerHTML=globalThis.PAplayer?.locked?.(games[id].id)?T('<span>🔒</span> Unlock','<span>🔒</span> Buka'):T('<span>▶</span> Play','<span>▶</span> Main');
 [...rack.children].slice(0,games.length).forEach((n,j)=>n.setAttribute('aria-pressed',String(j===id)));
 $('retro').href=id<6?'classic.html#'+games[id].id:'classic.html';
 try{history.replaceState(null,'','#'+games[id].id)}catch{}
 setMode('menu')
}
function route(){
 if(location.hash==='#ps1'){location.replace('classic.html#ps1');return}
 // Without an email, open on a free game rather than a locked one.
 const home=globalThis.PAplayer?.locked?.('rimbagem')?'#'+games[0].id:'#rimbagem';
 const routeId=location.hash||home;
 select(Math.max(0,games.findIndex(g=>'#'+g.id===routeId)))
}
function launch(){
 if(globalThis.PAaccess && !PAaccess.allow())return;
 if(globalThis.PAplayer?.locked?.(games[id].id)){PAplayer.ask(launch);return}
 s=games[id].init();setMode('play');sfx('start');prev=performance.now();
 globalThis.PAplayer?.play(games[id].id);
 if(id===3)BRICK.launch(s)
}
function toggle(){
 if(mode==='play')setMode('pause');else if(mode==='pause')setMode('play');else launch()
}
function end(){
 if(s.score>best){best=s.score;s.newBest=true;save(recordKey(),best)}
 setMode('over');sfx(s.win||games[id].two?'level':'over')
}
function press(k){
 if(k==='x'){toggle();return}
 if(k==='y'){if(mode==='play')setMode('pause');else select(id);return}
 if(mode!=='play'){
  if(k==='a')toggle();else if(k==='b')select(id);
  else if(mode==='menu'&&DIR[k]){browse(['right','down'].includes(k)?1:-1)}
  return
 }
 keys[k]=true;
 if(id===0&&k==='b')k='down';
 if(k==='b'&&games[id].undo){games[id].undo(s);return}
 if(k==='b'&&id>1&&!games[id].secondary){setMode('pause');return}
 games[id].press(s,k)
}
function hold(k,on){
 pads.find(b=>b.dataset.key===k)?.classList.toggle('held',on);
 if(on)press(k);else keys[k]=false
}
const mapping={ArrowLeft:'left',ArrowUp:'up',ArrowRight:'right',ArrowDown:'down',KeyA:'left',KeyS:'down',KeyD:'right',KeyW:'up',Space:'a',KeyZ:'a',KeyB:'b',KeyX:'x',KeyP:'x',KeyY:'y'};
addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey)return;
 let k=games[id].two&&mode==='play'&&e.code==='KeyW'?'north':games[id].two&&mode==='play'&&e.code==='KeyS'?'south':mapping[e.code];
 if(e.code==='Enter'&&e.target.closest('button,a'))return;
 if(e.code==='Enter')k='x';
 if(e.code==='Escape'){if(mode==='play')setMode('pause');else if(document.body.classList.contains('zoom'))zoomDevice();else select(id);return}
 if(k){e.preventDefault();if(!e.repeat)hold(k,true)}
});
addEventListener('keyup',e=>{if(e.code==='KeyW')keys.north=false;if(e.code==='KeyS')keys.south=false;if(mapping[e.code])hold(mapping[e.code],false)});
pads.forEach(b=>{
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);hold(b.dataset.key,true)};
 b.onlostpointercapture=()=>hold(b.dataset.key,false);
 b.onclick=e=>{if(!e.detail){hold(b.dataset.key,true);hold(b.dataset.key,false)}}
});
document.querySelectorAll('.stick').forEach(stick=>{
 let current='',knob=stick.firstElementChild;
 function move(e){
  let r=stick.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  let l=Math.hypot(x,y),f=Math.max(l,.5);
  knob.style.transform='translate('+x/f*18+'%,'+y/f*18+'%)';
  let k=l<.1?'':abs(x)>abs(y)?x<0?'left':'right':y<0?'up':'down';
  if(k!==current){if(current)hold(current,false);if(k)hold(k,true);current=k}
 }
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);move(e)};
 stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))move(e)};
 stick.onlostpointercapture=()=>{knob.style.transform='';if(current)hold(current,false);current=''}
});
let touch;
const fingers=new Map();
function localPlay(e,phase){
 let [u,v]=uv(e);
 if(phase==='down')fingers.set(e.pointerId,Number(u>=.5));
 if(!fingers.has(e.pointerId))return;
 let i=fingers.get(e.pointerId);
 games[id].player(s,i,(u-offx)*aspect/zoom,((v-offy)/zoom+.39*cos(games[id].pitch))/sin(games[id].pitch),phase)
}
function uv(e){let r=world.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]}
function drag(e){
 let [u,v]=uv(e),x=160+(u-offx)*aspect/zoom*20,y=127+(v-offy)/zoom/Math.sin(id===1?1.29:1.18)*20;
 games[id].point?.(s,x,y);
 if(id===0||id===2||games[id].swipe){
  let dx=e.clientX-touch.x,dy=e.clientY-touch.y;
  if(Math.hypot(dx,dy)>19){
   let dir=abs(dx)>abs(dy)?dx<0?'left':'right':dy<0?'up':'down';press(dir);keys[dir]=false;touch={x:e.clientX,y:e.clientY,moved:true}
  }
 }
}
world.onpointerdown=e=>{
 if(mode!=='play')return;
 world.setPointerCapture(e.pointerId);
 if(games[id].two){localPlay(e,'down');return}
 touch={x:e.clientX,y:e.clientY};keys.ptr=true;drag(e);
 if(id===3)BRICK.launch(s);
 if(games[id].pointer&&!games[id].swipe)games[id].pointer(s,...uv(e),'down');
 if(id===4||id===5){
  let n=pickCell(id,...uv(e));if(n<0)return;
  if(id===4){s.cx=n%4;s.cy=n>>2;PAIR.flip(s,n)}else MOLE.whack(s,n)
 }
};
world.onpointermove=e=>{
 if(games[id].two&&mode==='play'){localPlay(e,'move');return}
 if(touch&&mode==='play'&&world.hasPointerCapture(e.pointerId)){drag(e);games[id].pointer?.(s,...uv(e),'move')}};
world.onpointerup=e=>{
 if(!touch||mode!=='play')return;
 if(!touch.moved&&(id===0||games[id].tapAction))games[id].press(s,'a');
 if(games[id].release)games[id].pointer(s,...uv(e),'up')
};
world.onlostpointercapture=e=>{fingers.delete(e?.pointerId);touch=null;keys.ptr=false};
function resize(){
 let r=glass.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2,(draw.cpu?800:1450)/r.width);
 world.width=back.width=Math.round(r.width*d);world.height=back.height=Math.round(r.height*d);dirty=true;prevSky=-1
}
function zoomDevice(){
 let big=document.body.classList.toggle('zoom');$('zoomDevice').title=big?T('Shrink','Perkecil'):T('Enlarge','Perbesar');$('zoomDevice').setAttribute('aria-label',$('zoomDevice').title);resize()
}
function audioUI(){
 $('wave').setAttribute('d',sound?'M15 8q4 4 0 8m3-11q7 7 0 14':'m16 9 6 6m0-6-6 6');
 $('sound').setAttribute('aria-pressed',String(sound))
}
$('play').onclick=launch;$('start').onclick=$('pause').onclick=$('resume').onclick=toggle;
$('exit').onclick=$('home').onclick=()=>select(id);$('zoomDevice').onclick=zoomDevice;
$('sound').onclick=()=>{sound=!sound;save('pocket-arcade-snd',sound?'1':'0');audioUI();sfx('flip')};
const root=document.documentElement;root.dataset.skin=read('pa-skin','0');
$('skin').onclick=()=>{root.dataset.skin=(+root.dataset.skin+1)%3;save('pa-skin',root.dataset.skin);sfx('flip')};
addEventListener('blur',()=>{if(mode==='play')setMode('pause');physical.clear()});
addEventListener('hashchange',route);new ResizeObserver(resize).observe(glass);
world.addEventListener('webglcontextlost',e=>{e.preventDefault();if(mode==='play')setMode('pause')});
world.addEventListener('webglcontextrestored',()=>location.reload());
// Poll only after browser activation. Keep analog changes edge-triggered so
// a single tilt cannot skip multiple lanes or cartridges in a single frame.
let physical=new Set(),padAvailable=false;
addEventListener('gamepadconnected',()=>{padAvailable=true});
addEventListener('gamepaddisconnected',()=>{for(const k of physical)hold(k,false);physical.clear()});
function poll(){
 if(!padAvailable||document.hidden||!document.hasFocus())return;
 let pad;
 try{pad=Array.from(navigator.getGamepads()).find(p=>p&&p.mapping==='standard')}catch{padAvailable=false}
 if(!pad)return;
 const down=new Set();
 for(const [index,key] of [[0,'a'],[1,'b'],[2,'x'],[3,'y'],[9,'x'],[12,'up'],[13,'down'],[14,'left'],[15,'right']]){
  if(pad.buttons[index]?.pressed)down.add(key)
 }
 let [x,y]=pad.axes;
 if(abs(x)>.5)down.add(x<0?'left':'right');
 if(abs(y)>.5)down.add(y<0?'up':'down');
 for(const k of physical)if(!down.has(k))hold(k,false);
 for(const k of down)if(!physical.has(k))hold(k,true);
 physical=down
}
function loop(now){
 requestAnimationFrame(loop);if(globalThis.PAaccess?.locked){prev=now;return}poll();
 if(!dirty&&(mode==='pause'||mode==='over'||(mode==='menu'&&(reduce||now-prev<32))))return;
 let dt=cl((now-prev)/1000,0,.055);prev=now;t+=dt;
 let w=world.width,h=world.height,ar=w/h;
 if(mode==='play'){
  let last=s.x,oldScore=s.score;
  games[id].update(s,dt,keys);
  if(s.score>oldScore&&id!==0&&!['turbobay','aduegrang'].includes(games[id].id)&&!reduce)$('points').animate?.([{transform:'scale(1.15)',color:'#72f7d1'},{transform:'scale(1)',color:'white'}],{duration:215});
  if(id===1)s.bank=cl((last-s.x)*.14,-.49,.49);
  $('points').textContent=games[id].two?'2P':T('Score ','Skor ')+s.score;
  $('stats').textContent=games[id].stats?.(s)??[s.coins+T(' coins',' koin'),'♥ '+s.lives+'  ✦ '+s.bombs,s.eaten+T(' apples',' apel'),'♥ '+s.lives+'  Lv '+s.level,s.pairs+'/8',Math.ceil(s.time)+T(' s · ',' dtk · ')+s.combo+'×'][id];
  const tip=games[id].message?.(s);
  $('mission').hidden=!tip;
  if(tip&&$('mission').textContent!==tip)$('mission').textContent=tip;
  if(s.over)end()
 }
 if(prevSky<0||t-prevSky>.048){sky(bg,w,h,id,t,mode==='menu');prevSky=t}
 if(mode==='menu')feature(id,t,ar,.696,.51,Math.min(1,ar/1.78));
 else scene(id,s,t,ar);
 draw();dirty=false
}
audioUI();route();resize();requestAnimationFrame(loop);
