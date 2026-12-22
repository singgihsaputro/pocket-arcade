const assert=require('node:assert/strict');
// These checks pin the rules they were written for (duels 3, campaign 4): games already started
// keep them. Version 5, with water and gentler enemies, has its own section at the end.
const M=require('../ants/match.js');
const V={...M,rules:3,campaignRules:4,
 create:(arena,duo,random,gear=null,ult=0,version)=>M.create(arena,duo,random,gear,ult,version??(gear!==null&&!duo?4:3)),
 duel:game=>M.duel({rules:3,...game}),
 replay:(arena,gear,seed,moves,ult=0,version=4)=>M.replay(arena,gear,seed,moves,ult,version)};
const seeded=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

function simulate(s,dt,events=[]){
 for(let f=0;f<Math.ceil(18/dt)&&!['aim','end'].includes(s.phase);f++)
  V.step(s,dt,e=>events.push(e));
 assert(['aim','end'].includes(s.phase));
 assert(s.ants.every(p=>p.hp>=0&&p.hp<=100&&Number.isFinite(p.x)));
 assert(s.land.every(h=>Number.isFinite(h)&&h>=V.bedrock));
 return events
}
function shoot(s,dt=1/60){
 assert(V.fire(s));assert(!V.fire(s),'prevent double shot');
 return simulate(s,dt)
}
for(const arena of [0,1,2]){
 for(const wind of [-1.3,0,1.3]){
  let s=V.create(arena,true,seeded(10));s.wind=wind;
  let before=s.land.slice(),prediction=V.predict(s,V.launch(s,s.ants[0]));
  const ev=shoot(s),impact=ev.find(e=>e.kind==='burst');
  assert(impact&&Math.abs(prediction.x-impact.x)<.26);
  assert(s.land.every((h,i)=>h<=before[i]));
  assert(impact.damage>0||impact.obstacle||s.land.some((h,i)=>h<before[i]));
  assert.equal(s.turn,1);assert.equal(s.phase,'aim');
  assert.equal(s.wind,wind,'both players see the same wind in a round');
  s.ants[1].type=1;
  const berry=shoot(s);
  assert.equal(berry.filter(e=>['burst','out'].includes(e.kind)).length,3);
  assert.equal(s.ants[1].ammo[1],1);assert.equal(s.round,2);
  s.ants[0].type=2;shoot(s);assert.equal(s.ants[0].ammo[2],0);
  s.ants[1].power=10;shoot(s);assert.equal(s.ants[0].type,0);
 }
 for(const dt of [1/24,1/60,1/120]){
  const s=V.create(arena,false,seeded(143));let turns=0;
  while(s.phase!=='end'&&turns++<14){
   const a=s.ants[0];a.power=10;a.angle=78;
   const events=shoot(s,dt);
   assert(events.some(e=>e.kind==='fire'));
   if(s.phase!=='end')assert.equal(s.turn,0)
  }
  assert.equal(s.phase,'end');assert.equal(s.ants[0].hp,0);
  assert(!V.fire(s));
 }
 const s=V.create(arena,true,seeded(1234));
 for(let i=0;i<12&&s.phase!=='end';i++){
  const a=s.ants[s.turn];
  if(s.turn){a.angle=76;a.power=10}
  else{
   let closest=Infinity;
   for(let angle=31;angle<=71;angle+=5)for(let power=29;power<100;power++){
    const p=V.predict(s,V.launch(s,a,angle,power)),r=s.ants[1];
    const distance=Math.hypot(p.x-r.x,p.y-V.floor(s,r.x)-.87);
    if(distance<closest){closest=distance;a.power=power;a.angle=angle}
   }
  }
  shoot(s)
 }
 assert.equal(s.phase,'end');assert.equal(s.ants[1].hp,0);
 console.log('PASS arena',arena+1,'wind, craters, ammo, local victory and CPU responses')
}

assert.equal(V.ULT,13);assert.equal(V.specs.length,25);
assert.equal(V.capacity(24),15);assert.equal(V.capacity(40),21);
assert(!V.loadout(['nova'],23));assert(V.loadout(['nova'],24));
for(const boots of [false,true]){
 const kit=boots?['boots']:[];
 const s=V.create(0,true,V.seeded(42),[kit,[]]);
 const start=s.ants[0].x,budget=boots?36:24;
 assert(!V.move(s,[40,50,8,budget+1]));
 assert(!V.move(s,[40,50,8,.25]));
 for(let j=0;j<budget;j++)assert(V.walk(s,1));
 assert.equal(s.fuel,0);assert.equal(s.ants[0].x,start+budget/4);
 assert(!V.walk(s,-1));assert(V.fire(s));assert(!V.walk(s,1));
 simulate(s,1/60);assert.equal(s.fuel,24);
 const input=[42,54,0,budget],remote=V.create(0,true,V.seeded(42),[kit,[]]);
 assert(V.move(remote,input,true));assert.equal(remote.phase,'walk');
 simulate(remote,1/60);
 const server=V.duel({stage:0,seed:42,kits:[kit,[]],moves:[input]});
 for(const key of ['ants','land','turn']){
  assert.deepEqual(s[key],server[key]);assert.deepEqual(remote[key],server[key])
 }
}
function blast(type){
 const s=V.create(0,true,V.seeded(7));
 s.wind=0;s.ants[0].type=type;s.ants[0].ammo[type]=1;
 const before=s.land.slice(),events=shoot(s);
 const cuts=before.map((h,i)=>h-s.land[i]);
 return {span:cuts.filter(d=>d>.001).length*s.width/V.samples,depth:Math.max(...cuts),events}
}
assert(blast(8).span>16);assert(blast(8).depth>6.7);
assert(blast(11).span>19);assert(blast(9).depth>blast(8).depth);
assert.equal(blast(10).events.filter(e=>e.kind==='burst').length,5);
assert.equal(blast(12).events.filter(e=>!e.pod&&(e.kind==='burst'||e.kind==='out')).length,3);
const launchState=V.create(0,true,V.seeded(20));
const range=type=>V.at(launchState,V.launch(launchState,launchState.ants[0],45,50,type),1).x;
assert(range(7)>range(0)+2);
console.log('PASS movement limits, replicated shots, crater sizes, cluster and rockets');

// Reproduce actual client shots, including the online animated/replayed paths.
function coveredShot(stage,angle,power,kind){
 const game={stage,seed:12,kits:[[],[]],moves:[[angle,power,0,0]]};
 const s=V.create(stage,true,V.seeded(12),game.kits),before=s.land.slice();
 const q=V.predict(s,V.launch(s,s.ants[0],angle,power));
 assert.equal(V.coverAt(s,q.x,q.y)?.kind,kind);
 assert(V.move(s,game.moves[0],true));
 const events=simulate(s,1/60).filter(e=>e.kind==='burst');
 assert.equal(events[0].obstacle.kind,kind);
 assert(Math.hypot(q.x-events[0].x,q.y-events[0].y)<.001);
 const replayed=V.duel(game);
 for(const key of ['cover','land','ants'])assert.deepEqual(replayed[key],s[key]);
 return {s,events,before}
}
const arch=coveredShot(0,45,48,'moss');
assert.deepEqual(arch.s.land,arch.before,'a high roof absorbs the hit above the soil');
assert.equal(arch.events[0].obstacle.hp,0);
assert.equal(coveredShot(0,19,80,'pillar').events[0].obstacle.hp,1);
const bridge=coveredShot(1,53,28,'deck');
assert(V.floor(bridge.s,-5)<-3,'the exposed gap drops to the ravine');
assert.equal(V.floor(bridge.s,-11),1);
assert(!V.hit(bridge.s,-11,-2),'air under a plank stays open');
assert(V.hit(bridge.s,-11,.6));
assert.equal(coveredShot(1,52,50,'pencil').events[0].obstacle.hp,0);
assert.equal(coveredShot(2,78,64,'cap').events[0].obstacle.hp,0);
assert.equal(coveredShot(2,67,70,'island').events[0].obstacle.hp,1);
const hive=coveredShot(5,63,64,'nectar');
assert.equal(hive.events.filter(e=>e.chain).length,1);
const drums=coveredShot(5,54,60,'barrel');
assert.equal(drums.events.filter(e=>e.chain).length,2,'each drum should burst once');
const walker=V.create(0,true,V.seeded(1),[[],[]]);
walker.ants[0].x=walker.startX=-8;
assert(!V.move(walker,[42,55,0,22]),'server rejects walking through a pillar');
while(V.walk(walker,1)){}
assert(walker.ants[0].x<=-6.35 && walker.fuel>0);
for(let stage=0;stage<V.stages.length;stage++){
 for(const duo of [true,false]){
  const s=V.create(stage,duo,V.seeded(12),[]);
  assert(s.cover.length);
  for(const a of s.ants)for(const h of [.1,1,2.2])
   assert(!V.coverAt(s,a.x,V.floor(s,a.x)+h),'clear spawn on stage '+(stage+1))
 }
}
console.log('PASS • layered maps, breakable props, bridge gaps, chain reactions and room replay');

// Durian is ordinary, finite ammo, even though its ID follows the ultimates.
{
 const game={stage:0,seed:12,kits:[[],[]],moves:[]},s=V.duel(game);
 assert(!V.isUlt(V.DURIAN));
 assert(!V.move(s,[42,54,0,0,1]));
 const shot=[42,54,V.DURIAN,0];
 assert(V.move(s,shot,true));assert.equal(s.phase,'awaken');
 const events=simulate(s,1/60);
 assert.equal(events.filter(e=>e.kind==='fire').length,1);
 assert.equal(events.find(e=>e.kind==='burst').radius,6.2);
 assert.equal(s.ants[0].ammo[V.DURIAN],1);
 assert.equal(s.ants[0].mana,50);
 const replay=V.duel({...game,moves:[shot]});
 assert.deepEqual(replay.land,s.land);assert.deepEqual(replay.ants,s.ants);
 const used=V.duel({...game,moves:[[78,10,19],[78,10,0],[78,10,19],[78,10,0]]});
 assert(!V.move(used,shot));
 const p=V.launch(s,s.ants[1],50,60,V.DURIAN);p.t=1;
 s.wind=-1.2;
 assert(V.at(s,p,1).x<V.at(s,p,1,0).x);
 assert.equal(V.at(s,{...p,type:4},1).x,V.at(s,p,1,0).x);
 const preview=V.guide(s,p);
 s.wind=1.2;
 assert.deepEqual(V.guide(s,p),preview);
 const still={...s,wind:0};
 const end=V.at(s,p,preview.until/.8,0);
 assert.deepEqual(end,V.predict(still,p));
 const last=V.at(s,p,preview.until,0);
 assert(!V.hit(s,last.x,last.y));
 for(const type of [0,4,7,10,V.DURIAN]){
  const projectile=V.launch(s,s.ants[1],65,72,type);
  const guide=V.guide(s,projectile);
  assert(guide.until>0&&guide.until<=5.6+1e-10);
  if(type===10)assert(guide.until<=projectile.vy*.08+1/120);
  const point=V.at(s,projectile,guide.until,0);
  assert(!V.hit(s,point.x,point.y))
 }
 const mid=V.visualShot(s,p,1/120);
 assert(Math.abs(mid.x-V.at(s,p,1-1/120).x)<1e-10);assert.equal(p.t,1);
}
console.log('PASS • durian toss, ammo, wind, subframe rendering and duel replay');

// A hit count and the mana balance are reconstructed from normal moves only.
const drillGame={seed:12,stage:0,kits:[['berry'],['titan']],looks:[{hat:'magic'},{}],moves:[]};
const trial=input=>V.duel({...drillGame,moves:[input]}).ants[0];
assert.equal(trial([42,100,0]).mana,0);
assert.equal(trial([42,54,0]).mana,50);
assert.equal(trial([42,54,1]).mana,50);
assert.equal(trial([42,54,1]).contacts,1);
assert.equal(trial([78,10,0]).mana,25);
const training=Array.from({length:8},()=>[78,10,0]);
assert(!V.move(V.duel({...drillGame,moves:training.slice(0,6)}),[59,65,V.ULT]));
for(const [i,u] of V.ultimates.entries()){
 const game={...drillGame,ults:[i,0],moves:training};
 const state=V.duel(game),a=state.ants[0],b=state.ants[1];
 assert.equal(a.look.hat,'magic');assert.equal(a.mana,100);assert(V.ready(a));
 assert(!V.move(state,[59,65,V.ultType((i+1)%V.ultimates.length)]),'cannot fire another ultimate');
 assert(!V.move(state,[59,65,V.ultType(i),0,1]),'obsolete fifth field rejected');
 a.hp=50;
 const input=u.calm?[55,61,V.ultType(i)]:[59,65,V.ultType(i)];
 assert(V.move(state,input));
 assert.equal(a.mana,0);assert.equal(a.contacts,0);
 const events=simulate(state,1/60);
 assert.equal(a.mana,0,'no refill from an ultimate');
 assert.equal(events.filter(e=>e.kind==='burst'&&!e.chain&&!e.pod||e.kind==='out').length,u.triple?3:u.swarm?5:1);
 assert.equal(a.hp,50+(u.drain||0));
 if(u.frost)assert(b.chilled);
 if(u.triple)assert(b.hp+b.armor<225-116,'final salvo outdamages single shots');
 const replayed=V.duel({...game,moves:[...training,input]});
 assert.equal(replayed.ants[1].hp,b.hp);assert.equal(replayed.ants[1].armor,b.armor);
 assert.equal(replayed.ants[0].mana,0)
}
console.log('PASS • mana credit, cooldown, nine ultimates, outfit and online replay');

// Sweep the whole probability range on an unobstructed range. Use real impacts
// instead of checking just the random threshold, including multi-berry volleys.
for(const [stage,expected] of [[1,30],[8,30],[9,40],[16,40],[17,50],[24,50],[5,60],[10,60],[15,65],[20,65],[25,70]]){
 let hits=0,short=0,long=0;
 for(let j=0;j<100;j++){
  const s=V.create(stage-1,false,V.seeded(j*33919+13),['leaf']);
  s.turn=s.ants.length-1;s.round=j%5+1;
  const actor=s.ants[s.turn],player=s.ants[0];
  s.cover=[];s.decks=[];s.land.fill(0);s.wind=0;player.x=-14;actor.x=14;
  const rand=s.random,roll=(j+.5)/100;
  s.random=()=>{s.random=rand;return roll};
  const aim=V.bot(s);
  assert.equal(player.armor,26);
  Object.assign(actor,aim);assert(V.fire(s));
  let first;
  while(s.phase==='flight')V.step(s,1/60,e=>{if(e.kind==='burst')first??=e.x});
  if(player.armor<26)hits++;
  else if(first>player.x)short++;
  else if(first<player.x)long++
 }
 assert.equal(hits,expected,'stage '+stage+' accuracy');
 assert(short&&long,'misses must vary in direction')
}
for(const stage of [10,15,20,25]){
 const s=V.create(stage-1,false,V.seeded(12),[]);
 s.turn=1;
 assert(!s.ants[1].boss);
 assert.equal(V.botAccuracy(s),stage<=16?.4:.5,'guards use ordinary accuracy')
}
console.log('PASS • campaign accuracy bands, misses, guards and boss odds');

// An armored player gets the same breathing room across different enemies.
const chain=V.create(24,false,V.seeded(12),[]);
chain.cover=[];chain.decks=[];chain.land.fill(0);chain.wind=0;
chain.ants[0].armor=250;chain.ants[0].x=-14;
for(const [index,turn] of [1,2,chain.ants.length-1].entries()){
 chain.phase='aim';chain.turn=turn;chain.round=index+2;
 const actor=chain.ants[turn],armor=chain.ants[0].armor;
 actor.x=14;chain.random=()=>0;
 if(index===2)assert.equal(V.botAccuracy(chain),0);
 Object.assign(actor,V.bot(chain));assert(V.fire(chain));
 while(chain.phase==='flight')V.step(chain,1/60);
 assert.equal(chain.ants[0].armor<armor,index<2);
 assert.equal(chain.botStreak,[1,2,0][index])
}
assert.equal(V.botAccuracy(chain),.70,'boss can aim normally again after the miss');
console.log('PASS • streak protection across guards, armor and a boss berry volley');

let bossHp=0;
for(const [arena,stage] of V.stages.entries()){
 assert.equal(!!stage.boss,(arena+1)%5===0);
 if(!stage.boss)continue;
 const s=V.create(arena,false,seeded(123),['titan']),boss=s.ants.at(-1);
 assert(!V.create(arena,true,seeded(123),[]).ants[1].boss);
 assert(boss.hp>bossHp);bossHp=boss.hp;
 const id=boss.boss.id,start=boss.x;
 if(id==='giant')assert(boss.scale>1.7);
 if(id==='wings'){
  assert.equal(boss.altitude,4);
  assert(V.hit(s,boss.x,V.bodyY(s,boss)));
  assert(!V.hit(s,boss.x,V.floor(s,boss.x)+.8))
 }
 for(let round=2;round<=4;round++){
  assert(V.move(s,[78,10,0]));
  let shots=0;
  while(!['end','aim'].includes(s.phase))V.step(s,1/60,e=>{if(e.kind==='fire')shots++});
  assert.equal(s.round,round);assert.equal(shots,1);
  if(id==='dash')assert.equal(boss.x,start-(round===4?0:6));
  if(id==='wings')assert.equal(boss.altitude,round===4?4:0);
  if(id==='ghost'||id==='burrow'){
   assert.equal(boss.hidden,round===2);
   assert(V.hit(s,boss.x,V.bodyY(s,boss)),'hidden bosses are still hittable')
  }
 }
}
console.log('PASS • five campaign bosses, counterplay, cadence and difficulty');

assert(V.replay(0,['leaf','berry'],12,[...training.slice(0,4),[57,74,V.ULT]],0,3),'previous campaign aim still validates');
const victory=[...training.slice(0,4),[49,64,V.ULT]];
assert(V.replay(0,['leaf','berry'],12,victory));
assert(!V.replay(0,['leaf','berry'],12,victory,1),'campaign rejects an unequipped ultimate');
assert(!V.replay(0,['leaf','berry'],12,victory.slice(1)),'insufficient mana');

// The animated client, a room resync, and an isolated finishing-shot replay
// must all resolve the same secondary contacts without granting extra charges.
for(const [stage,angle,power,kind] of [
 [0,31,94,'cherry'],[1,30,96,'icicle'],[4,37,98,'cherry'],[4,32,66,'bounce'],[6,68,64,'bounce']
]){
 const game={stage,seed:12,kits:[[],[]],rules:V.rules,moves:[[angle,power,0,0]]};
 const s=V.create(stage,true,V.seeded(12),game.kits);
 const predicted=V.predict(s,V.launch(s,s.ants[0],angle,power));
 assert(V.move(s,game.moves[0],true));
 const copy=structuredClone({...s,random:null});
 const events=simulate(s,1/60),hit=events.find(e=>e.kind==='burst');
 assert(Math.hypot(predicted.x-hit.x,predicted.y-hit.y)<.001);
 assert.equal(events.filter(e=>e.kind==='mana').length,1);
 assert.equal(s.ants[0].contacts,1);
 if(kind==='bounce'){
  assert.equal(events.filter(e=>e.kind==='bounce').length,1);
  assert(!events.some(e=>e.kind==='drop'));
 }else{
  assert.equal(events.filter(e=>e.kind==='drop'&&e.pod===kind).length,1);
  const drops=events.filter(e=>e.kind==='burst'&&e.pod===kind);
  assert.equal(drops.length,1);
  assert.equal(drops[0].type,kind==='cherry'?5:2);
  assert(drops[0].y<hit.y);
  if(stage===0)assert(drops[0].damage>0);
 }
 simulate(copy,1/60);
 const replay=V.duel(game);
 for(const key of ['land','cover','ants']){
  assert.deepEqual(replay[key],s[key]);assert.deepEqual(copy[key],s[key])
 }
 const old=V.duel({...game,rules:2});
 assert(!old.cover.some(o=>o.anchor!=null||o.spring));
}
const spring=V.create(4,true,V.seeded(12),[[],[]]);
for(const id of [0,1,2,3,5,8,V.DURIAN]){
 const preview=V.guide(spring,V.launch(spring,spring.ants[0],32,65,id));
 assert.equal(preview.obstacle.kind,'cap');
 assert.equal(preview.bounce,id<=3)
}
console.log('PASS • hanging hazards, single bounces, room compatibility and isolated playback');

// Version 5: lower ground over water, drowning, and gentler campaign enemies.
{
 const settle=(s,events=[])=>{for(let f=0;f<2000&&!['aim','end','bot'].includes(s.phase);f++)M.step(s,1/60,e=>events.push(e));return events};
 const sink=(s,x)=>{for(let i=0;i<=M.samples;i++)if(Math.abs(M.terrainX(s,i)-x)<1.5)s.land[i]=s.sea-1};
 for(let arena=0;arena<M.stages.length;arena++){
  const old=M.create(arena,false,M.seeded(5),['leaf'],0,4),s=M.create(arena,false,M.seeded(5),['leaf']);
  assert.equal(old.sea,undefined,'older rules have no water');
  assert(Number.isFinite(s.sea));
  const depth=s.ants.map(a=>M.floor(s,a.x)-s.sea);
  assert(Math.min(...depth)>2.39&&Math.min(...depth)<2.41,'the lowest ant starts 2.4 m above the water');
  assert(s.land[0]<s.sea&&s.land[M.samples]<s.sea,'water at both ends of arena '+(arena+1));
  assert(Math.max(...s.land)<Math.max(...old.land),'lower hills in arena '+(arena+1));
 }
 // Accuracy never above one in two, and never two hits in a row.
 for(const [stage,expected] of [[1,30],[9,40],[17,50],[24,50],[5,50],[15,50],[25,50],[33,50],[40,50]]){
  let hits=0;
  for(let j=0;j<100;j++){
   const s=M.create(stage-1,false,M.seeded(j*33919+13),['leaf']);
   s.turn=s.ants.length-1;s.round=j%5+1;
   const actor=s.ants[s.turn],player=s.ants[0];
   s.cover=[];s.decks=[];s.land.fill(0);s.wind=0;player.x=-14;actor.x=14;
   const rand=s.random,roll=(j+.5)/100;
   s.random=()=>{s.random=rand;return roll};
   Object.assign(actor,M.bot(s));assert(M.fire(s));
   while(s.phase==='flight')M.step(s,1/60);
   if(player.armor<26)hits++
  }
  assert.equal(hits,expected,'stage '+stage+' accuracy')
 }
 const streak=M.create(24,false,M.seeded(12),[]);
 streak.cover=[];streak.decks=[];streak.land.fill(0);streak.wind=0;streak.ants[0].armor=250;streak.ants[0].x=-14;
 for(const [index,turn] of [1,2,streak.ants.length-1].entries()){
  streak.phase='aim';streak.turn=turn;streak.round=index+2;
  const actor=streak.ants[turn],armor=streak.ants[0].armor;
  actor.x=14;streak.random=()=>0;
  assert.equal(M.botAccuracy(streak),index===1?0:index===2?.5:.5);
  Object.assign(actor,M.bot(streak));assert(M.fire(streak));
  while(streak.phase==='flight')M.step(streak,1/60);
  assert.equal(streak.ants[0].armor<armor,index!==1,'a hit is always followed by a miss')
 }
 // Enemy hits are about a third weaker than before.
 for(const arena of [0,8,15,24]){
  const hit=version=>{
   const s=M.create(arena,false,M.seeded(3),[],0,version);
   s.cover=[];s.decks=[];s.land.fill(0);s.wind=0;s.ants[0].x=-10;s.turn=s.ants.length-1;
   s.shots=[{x:-10,y:M.bodyY(s,s.ants[0]),type:0,vx:0,done:false}];
   const before=s.ants[0].hp;s.phase='flight';
   s.shots[0]={...M.launch(s,s.ants[s.turn],45,50,0),x0:-10,y0:M.bodyY(s,s.ants[0])+.01,vx:0,vy:0};
   M.step(s,1/60);return before-s.ants[0].hp
  };
  assert(hit(5)>0&&hit(5)<=hit(4)*.75,'weaker enemy hit in arena '+(arena+1)+': '+hit(5)+' vs '+hit(4))
 }
 // A duel player sinks the rival by digging under them, and wins.
 const duel=M.create(0,true,M.seeded(3),[[],[]]);
 sink(duel,duel.ants[1].x);
 Object.assign(duel.ants[0],{angle:78,power:10,type:0});assert(M.fire(duel));
 const sunk=settle(duel);
 assert(sunk.some(e=>e.kind==='drown'&&e.i===1));
 assert.equal(duel.ants[1].hp,0);assert.equal(duel.phase,'end');assert.equal(duel.turn,0);
 // One big bomb beside a healthy rival no longer sinks them (it did in version 5). Several do.
 for(const version of [5,6]){
  const s=M.create(0,true,M.seeded(3),[[],[]],0,version),foe=s.ants[1];
  s.cover=[];s.decks=[];s.wind=0;s.land.fill(0);s.sea=-2.4;foe.hp=foe.max=5000;
  let volleys=0;
  while(s.phase!=='end'&&volleys<12){
   s.phase='aim';s.turn=0;M.fire(Object.assign(s,{}));
   s.shots=[{...M.launch(s,s.ants[0],45,50,8),x0:foe.x-4,y0:.5,vx:0,vy:0}];
   settle(s);volleys++;s.ants[0].ammo[0]=Infinity
  }
  assert.equal(foe.hp,0,'sunk in the end');
  if(version===5)assert.equal(volleys,1);else assert(volleys>=3&&volleys<=6,'volleys '+volleys)
 }
 // Sinking on your own turn loses: the side still standing wins.
 const own=M.create(0,true,M.seeded(3),[[],[]]);
 sink(own,own.ants[0].x);
 Object.assign(own.ants[0],{angle:78,power:10,type:0});assert(M.fire(own));settle(own);
 assert.equal(own.ants[0].hp,0);assert.equal(own.phase,'end');assert.equal(own.turn,1);
 // A blast at your own feet never digs below the water there.
 const feet=M.create(0,true,M.seeded(3),[[],[]]),me=feet.ants[0];
 for(let n=0;n<4;n++){
  feet.phase='aim';feet.turn=0;me.ammo[8]=1;Object.assign(me,{angle:78,power:10,type:8});
  assert(M.fire(feet));settle(feet)
 }
 assert(me.hp>0&&M.floor(feet,me.x)>=feet.sea);
 // Walking stops at the water's edge, in steps and in replicated moves.
 const shore=M.create(0,true,M.seeded(3),[[],[]]),walker=shore.ants[0];
 sink(shore,walker.x+2.5);
 let walked=0;while(M.walk(shore,1))walked++;
 assert(walked>0&&walked<8&&M.floor(shore,walker.x)>=shore.sea);
 const across=M.create(0,true,M.seeded(3),[[],[]]);
 sink(across,across.ants[0].x+2.5);
 assert(!M.move(across,[42,54,0,20]),'a move cannot cross water');
 // Campaign: enemies sink, the player never does.
 const camp=M.create(0,false,M.seeded(3),['leaf','berry']);
 sink(camp,camp.ants[1].x);
 Object.assign(camp.ants[0],{angle:78,power:10,type:0});assert(M.fire(camp));
 assert(settle(camp).some(e=>e.kind==='drown'&&e.i===1));
 assert.equal(camp.phase,'end');assert.equal(camp.turn,0);
 assert(M.replay(0,['leaf','berry'],3,[[78,10,0,0]],0,5)===false,'a replay still needs a real win');
 const safe=M.create(1,false,M.seeded(3),['leaf','berry']);
 sink(safe,safe.ants[0].x);
 Object.assign(safe.ants[0],{angle:78,power:10,type:0});assert(M.fire(safe));
 const calm=settle(safe);
 assert(!calm.some(e=>e.kind==='drown'&&e.i===0));assert(safe.ants[0].hp>0);
 console.log('PASS • version 5 water, drowning, shorelines, safe footing, coin-flip enemies and lighter hits');
}

// Version 6 of the campaign, and what came with stages 26-40.
{
 const settle=(s,events=[])=>{for(let f=0;f<2000&&!['aim','end','bot'].includes(s.phase);f++)M.step(s,1/60,e=>events.push(e));return events};
 const flat=(arena,version,gear=[],ult=0)=>{
  const s=M.create(arena,false,M.seeded(3),gear,ult,version);
  s.cover=[];s.decks=[];s.wind=0;s.land.fill(0);s.sea=-2.4;return s
 };
 const drop=(s,foe,type=8)=>{
  s.phase='aim';s.turn=0;s.ants[0].type=0;assert(M.fire(s));
  s.shots=[{...M.launch(s,s.ants[0],45,50,type),x0:foe.x-4,y0:.5,vx:0,vy:0}];return settle(s)
 };
 // One big bomb sank a boss in version 5. Now it takes at least three, and later guards take two.
 for(const [arena,boss,least] of [[4,true,3],[24,true,3],[39,true,3],[26,false,2]])for(const version of [5,6]){
  if(version===5&&arena>24)continue;
  const s=flat(arena,version),foe=boss?s.ants.at(-1):s.ants[1];
  s.ants=[s.ants[0],foe];foe.hp=foe.max=5000;if(foe.boss)foe.boss={...foe.boss,id:'giant'};
  let volleys=0;while(foe.hp&&volleys<14){drop(s,foe);volleys++;s.round=1}
  assert.equal(foe.hp,0,'sinks in the end');
  if(version===5)assert.equal(volleys,1);else assert(volleys>=least,'arena '+(arena+1)+' sank in '+volleys)
 }
 assert(M.create(4,false,M.seeded(3),[]).ants[1].hp>M.create(4,false,M.seeded(3),[],0,5).ants[1].hp,'tougher first bosses');
 // Eight bosses, each with its own name and trick.
 const bosses=M.stages.flatMap(s=>s.boss?[s.boss]:[]);
 assert.equal(bosses.length,8);assert.equal(new Set(bosses.map(b=>b.id)).size,8);
 assert.deepEqual(M.stages.flatMap((s,i)=>s.lava?[i+1]:[]),[36,37,38,39,40]);
 const nextRound=(s,events)=>{s.phase='settle';s.time=9;s.turn=1;M.step(s,1/60,e=>events.push(e))};
 const tanko=flat(29),shell=tanko.ants.at(-1),seen=[];shell.armor=0;tanko.round=2;nextRound(tanko,seen);
 assert.equal(shell.armor,35);assert(seen.some(e=>e.kind==='shield'));
 for(let n=0;n<9;n++)nextRound(tanko,seen);
 assert.equal(shell.armor,70,'the shell stops at 70');
 const vespa=flat(34),guard=vespa.ants[1];guard.hp=0;vespa.round=3;seen.length=0;nextRound(vespa,seen);
 assert.equal(guard.hp,Math.round(guard.max/2));assert(seen.some(e=>e.kind==='revive'&&e.i===1));
 guard.hp=0;vespa.round=7;vespa.ants.at(-1).chilled=true;nextRound(vespa,seen);assert.equal(guard.hp,0,'frost stops her');
 const ragna=flat(39),fire=ragna.ants.at(-1);ragna.turn=ragna.ants.length-1;ragna.round=2;
 assert.notEqual(M.bot(ragna).type,5);fire.hp=fire.max/2;assert.equal(M.bot(ragna).type,5);
 ragna.round=3;assert.notEqual(M.bot(ragna).type,5);
 // Passive items and the two late rounds.
 const kit=flat(38,undefined,['heart','spark','phoenix']),me=kit.ants[0];
 assert.equal(me.max,130);assert.equal(me.mana,50);
 kit.turn=1;kit.phase='flight';me.hp=5;
 kit.shots=[{...M.launch(kit,kit.ants[1],45,50,0),x0:me.x,y0:M.bodyY(kit,me),vx:0,vy:0}];
 const rise=settle(kit);assert(rise.some(e=>e.kind==='revive'&&e.i===0));assert.equal(me.hp,40);assert(!me.phoenix,'only once');
 const armed=flat(38,undefined,['magma','arrow']).ants[0];
 assert.equal(armed.ammo[M.MAGMA],2);assert.equal(armed.ammo[M.ARROW],2);
 assert(M.replay(0,['leaf','berry'],3,[[78,10,0,0]])===false);
 // Every clear up to the last stage unlocks something.
 for(let n=1;n<=M.stages.length;n++)assert(M.items.some(i=>i.unlock===n)||M.ultimates.some(u=>u.unlock===n)||M.capacity(n)>M.capacity(n-1),'reward for stage '+n);
 console.log('PASS • eight bosses, no one-shot sinking, late items and rewards on all 40 stages');
}
