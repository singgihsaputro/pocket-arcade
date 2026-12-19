const assert=require('node:assert/strict');
const W=require('../wildbyte/rules.js');
const profile=W.initial();
const bad=W.read({stage:7,pick:5,owned:[9,-1],wins:-1});
assert.deepEqual(bad,profile);
const test=W.create(profile);
assert.equal(W.act(test,3),null);
assert.equal(W.act(test,1),null);
assert(W.effect(test)>1);
W.act(test,0);assert.equal(W.intent(test).kind,'burst');
const guard=W.act(test,2);assert(guard.hit<=guard.threat.power*.15);
assert.equal(test.you.energy,3);
assert(W.act(test,3).evolve);assert(test.you.evolved);
W.act(test,0);assert.equal(test.outcome,'win');
assert(W.finish(profile,test));assert(!W.finish(profile,test));
assert.equal(profile.wins,1);
assert.equal(profile.stage,1);assert(profile.owned.includes(3));
profile.pick=3;assert(W.create(profile).rival.i<3);
assert.deepEqual(W.read(JSON.parse(JSON.stringify(profile))),profile);
const lost=W.create({pick:1,stage:5});
while(!lost.outcome)W.act(lost,0);
assert.equal(lost.outcome,'loss');assert(!W.finish(profile,lost));
assert.equal(profile.wins,1);
// Ensure every matchup has at least one reachable victory.
function possible(state,depth,seen){
 if(state.outcome)return state.outcome==='win';
 if(!depth)return false;
 const a=state.you,key=[depth,a.hp,a.energy,a.evolved,state.rival.hp].join();
 if(seen.has(key))return false;
 seen.add(key);
 for(const id of [0,1,2,3]){
  const s=structuredClone(state);
  if(W.act(s,id)&&possible(s,depth-1,seen))return true
 }
 return false
}
for(let stage=0;stage<6;stage++)for(let pick=0;pick<6;pick++){
 assert(possible(W.create({stage,pick}),10,new Set()),'Stage '+(stage+1)+', pick '+pick)
}
const portable=require('../tools/wildbyte.cjs')();
assert(!/<script[^>]* src=|<link rel="stylesheet"/.test(portable));
assert(portable.includes('three.js authors'));
assert(portable.includes('id="expand"') && portable.includes('requestFullscreen'));
console.log('PASS Wildbyte 36 matchups, recruitment, evolution, energy, profile and portable assets');
