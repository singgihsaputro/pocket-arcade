const assert=require('node:assert/strict');
const V=require('../ants/match.js');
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

assert.equal(V.ULT,13);assert.equal(V.specs.length,19);
assert.equal(V.capacity(24),15);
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
assert.equal(blast(12).events.filter(e=>e.kind==='burst'||e.kind==='out').length,3);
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
const drums=coveredShot(5,60,64,'barrel');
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

// Transformations can be previewed and cancelled without committing energy.
const fresh=()=>V.create(0,true,V.seeded(12),[[],[]]);
const power=fresh();
assert(!V.selectForm(power,4));
assert(V.selectForm(power,V.SUN));assert(V.selectForm(power,0));
assert.deepEqual(V.shotInput(power),[42,54,0,0]);
for(const id of [-1,1.5,4,100])assert(!V.move(power,[42,54,0,0,id]));
power.ants[0].chilled=true;
assert(V.selectForm(power,V.MOON));assert.equal(power.ants[0].armor,0);
assert(V.fire(power));assert.equal(power.phase,'awaken');
assert.equal(power.ants[0].armor,35);assert(!power.ants[0].chilled);
assert(!V.selectForm(power,V.SUN));assert(!V.fire(power));assert.equal(power.shots.length,0);
const awaken=simulate(power,1/60);
assert.equal(awaken.filter(e=>e.kind==='fire').length,1);
assert.equal(power.ants[0].form,0);assert.equal(power.ants[0].charge,0);
for(let i=1;i<=3;i++){
 assert(V.move(power,[78,10,0]));simulate(power,1/60);
 assert(!V.move(power,[78,10,0,0,V.MOON]));
 assert(!V.selectForm(power,V.SUN));
 assert(V.move(power,[78,10,0]));simulate(power,1/60);
 assert.equal(power.ants[0].charge,i)
}
assert(V.move(power,[78,10,0]));simulate(power,1/60);
assert(V.selectForm(power,V.SUN));
const storm=fresh();storm.wind=1.3;
assert(V.selectForm(storm,V.STORM));
const windless=V.launch(storm,storm.ants[0]);
assert.equal(V.at(storm,windless,2).x,windless.x0+2*windless.vx);
const stormBurst=shoot(storm).find(e=>e.kind==='burst');
assert.equal(stormBurst.radius,V.specs[0].radius*1.35);
for(const form of [0,V.SUN]){
 const s=V.create(0,false,V.seeded(12),[]);
 assert(V.move(s,[37,57,0,0,form]));
 const e=simulate(s,1/60).find(e=>e.kind==='burst');
 assert.equal(e.damage,form?57:38);
 assert.deepEqual(s.history,[form?[37,57,0,0,form]:[37,57,0,0]]);
}
assert(V.replay(0,[],12,[[43,46,7,0,V.SUN]]),'a powered rocket can clear the first stage');
assert(!V.replay(0,[],12,[[43,46,7,0]]),'same rocket without Solar does not win');
const comboKits=[['berry'],[]],combo=V.create(0,true,V.seeded(12),comboKits),input=[42,54,1,4,V.STORM];
assert(V.move(combo,input,true));assert.equal(combo.phase,'walk');
const sequence=simulate(combo,1/60);
assert.deepEqual(sequence.slice(0,2).map(e=>e.kind),['awaken','fire']);
assert.equal(sequence.filter(e=>e.kind==='burst'&&e.form===V.STORM).length,3);
const synced=V.duel({seed:12,kits:comboKits,stage:0,moves:[input]});
for(const key of ['turn','ants','cover','land'])assert.deepEqual(combo[key],synced[key]);
console.log('PASS • transformations, damage, wind, thaw, cooldown, multi-shot and replay');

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
 assert(!V.move(state,[59,65,V.ULT+(i+1)%6]),'cannot fire another ultimate');
 assert(!V.move(state,[59,65,V.ULT+i,0,V.SUN]),'cannot stack with Solar');
 a.hp=50;
 const input=u.calm?[55,61,V.ULT+i]:[59,65,V.ULT+i];
 assert(V.move(state,input));
 assert.equal(a.mana,0);assert.equal(a.contacts,0);
 const events=simulate(state,1/60);
 assert.equal(a.mana,0,'no refill from an ultimate');
 assert.equal(events.filter(e=>e.kind==='burst'||e.kind==='out').length,u.triple?3:1);
 assert.equal(a.hp,u.drain?80:50);
 if(u.frost)assert(b.chilled);
 if(u.triple)assert(b.hp+b.armor<225-116,'final salvo outdamages single shots');
 const replayed=V.duel({...game,moves:[...training,input]});
 assert.equal(replayed.ants[1].hp,b.hp);assert.equal(replayed.ants[1].armor,b.armor);
 assert.equal(replayed.ants[0].mana,0)
}
console.log('PASS • mana credit, cooldown, six ultimates, outfit and online replay');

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

const victory=[...training.slice(0,4),[53,67,V.ULT]];
assert(V.replay(0,['leaf','berry'],12,victory));
assert(!V.replay(0,['leaf','berry'],12,victory,1),'campaign rejects an unequipped ultimate');
assert(!V.replay(0,['leaf','berry'],12,victory.slice(1)),'insufficient mana');
