const assert=require('node:assert/strict');
const V=require('../ants/match.js');
const seeded=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

function simulate(s,dt,events=[]){
 for(let f=0;f<Math.ceil(18/dt)&&!['aim','end'].includes(s.phase);f++)
  V.step(s,dt,e=>events.push(e));
 assert(['aim','end'].includes(s.phase));
 assert(s.ants.every(p=>p.hp>=0&&p.hp<=100&&Number.isFinite(p.x)));
 assert(s.land.every(h=>Number.isFinite(h)&&h>=-1.65));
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
