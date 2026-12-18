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
  assert(impact.damage>0||s.land.some((h,i)=>h<before[i]));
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

assert.equal(V.specs.length,13);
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
