const assert=require('node:assert/strict');
const {DatabaseSync}=require('node:sqlite');
const V=require('../ants/match.js');
const origin='http://localhost:8787';
const client='test.apps.googleusercontent.com';
function database(){
 const db=new DatabaseSync(':memory:');
 return {prepare(sql){
  let values=[];
  return {bind(...args){values=args;return this},
   first(){return db.prepare(sql).get(...values)},
   run(){return {meta:db.prepare(sql).run(...values)}}
  }
 },batch(statements){return Promise.resolve(statements.map(s=>s.run()))}}
}
function win(stage,gear,seed){
 const s=V.create(stage,false,V.seeded(seed),gear);
 const a=s.ants[0];
 while(s.phase!=='end'&&s.history.length<20){
  let score=-Infinity,choice;
  for(const type of [8,7,6,5,1,3,4,2,0].filter(i=>a.ammo[i])){
   const spec=V.specs[type];
   for(let angle=25;angle<=71;angle+=6)for(let power=15;power<=100;power+=3){
    const q=V.predict(s,V.launch(s,a,angle,power,type));
    let value=0;
    for(const b of s.ants.slice(1)){
     if(!b.hp)continue;
     const d=Math.hypot(q.x-b.x,q.y-V.floor(s,b.x)-.87);
     if(d<spec.radius)value+=Math.min(b.hp+b.armor,spec.damage*(type===1||type===6?2.7:1)*(1-d/spec.radius))
    }
    if(value>score){choice={angle,power,type};score=value}
   }
  }
  Object.assign(a,choice);assert(V.fire(s));
  while(!['end','aim'].includes(s.phase))V.step(s,1/60)
 }
 assert.equal(s.phase,'end');assert.equal(s.turn,0,'stage '+stage);return s.history
}
async function test(){
 const {default:worker}=await import('../worker/index.js');
 const db=database(),env={GOOGLE_CLIENT_ID:client,DB:db};
 const key=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
 const jwk=await crypto.subtle.exportKey('jwk',key.publicKey);
 const oldFetch=global.fetch;
 global.fetch=async url=>{
  assert.equal(url,'https://www.googleapis.com/oauth2/v3/certs');
  return Response.json({keys:[{...jwk,kid:'test',use:'sig'}]})
 };
 async function jwt(nonce,overrides={}){
  const now=Math.floor(Date.now()/1000);
  const part=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
  const str=part({alg:'RS256',kid:'test'})+'.'+part({iss:'https://accounts.google.com',aud:client,nonce,email_verified:true,email:'one@example.com',sub:'one',iat:now,exp:now+300,...overrides});
  const sig=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',key.privateKey,Buffer.from(str));
  return str+'.'+Buffer.from(sig).toString('base64url')
 }
 function player(){
  const jar={};let sessionTag;
  return async(op,body={},status=200,reqOrigin=origin)=>{
   const response=await worker.fetch(new Request(origin+'/api/reborn/'+op,{method:'POST',body:JSON.stringify({sessionTag,...body}),headers:{origin:reqOrigin,'content-type':'application/json',cookie:Object.values(jar).join('; ')}}),env);
   const data=await response.json();assert.equal(response.status,status,op+' '+JSON.stringify(data));
   for(const c of response.headers.getSetCookie()){
    assert(c.includes('HttpOnly')&&c.includes('Secure'));jar[c.split('=')[0]]=c.split(';')[0]
   }
   if(data.sessionTag)sessionTag=data.sessionTag;
   return data
  }
 }
 const a=player(),b=player();
 await a('start',{},401);await a('session',{},403,'https://invalid.test');
 const {nonce}=await a('session');
 for(const bad of [{aud:'other'},{nonce:'other'},{email_verified:false},{exp:1},{iss:'invalid'}])
  await a('login',{credential:await jwt(nonce,bad)},401);
 const credential=await jwt(nonce);
 await a('login',{credential:credential.slice(0,-12)+'abcd'},401);
 const data=await a('login',{credential});assert.equal(data.save.cleared,0);
 await a('login',{credential},401);
 await a('equip',{sessionTag:'old-session',revision:0,gear:[]},401);
 await a('start',{revision:0,stage:1,gear:[]},400);
 await a('equip',{revision:0,gear:['steel']},400);
 await a('equip',{revision:0,gear:['leaf','leaf']},400);
 let save=data.save;
 const gears=[['leaf','berry'],['leaf','berry'],['core','berry'],['core','berry','sap'],['core','berry','sap'],['core','berry','steel'],['core','meteor','berry'],['core','meteor','regen'],['core','meteor','regen']];
 assert.equal(V.stages.length,24);
 const layouts=new Set();
 for(let stage=0;stage<V.stages.length;stage++){
  const gear=gears[stage]||[stage>=17?'titan':'crown','core',stage>=14?'meteor':'berry'];
  assert(V.loadout(gear,stage));
  const s=V.create(stage,false,V.seeded(123),gear);
  assert(s.width>=52&&s.width<=80);
  assert(s.ants.length>=2&&s.ants.length<=5);
  assert(s.ants[1].x-s.ants[0].x>23);
  layouts.add(JSON.stringify(s.land));
  assert(V.replay(stage,gear,123,win(stage,gear,123)))
 }
 assert.equal(layouts.size,24);
 console.log('PASS 24 distinct arenas with campaign wins and server replay');
 for(let stage=0;stage<9;stage++){
  const gear=gears[stage];
  assert(V.loadout(gear,stage));
  save=(await a('start',{revision:save.revision,gear,stage})).save;
  assert.equal(save.stage,stage);
  const seed=save.seed,revision=save.revision;
  const moves=win(stage,gear,seed);
  assert(!V.replay(stage,gear,seed,[[90,100,0]]));
  await a('clear',{revision,seed,moves:[[45,50,6]]},400);
  save=(await a('clear',{revision,seed,moves})).save;
  await a('clear',{revision,seed,moves},409);
  assert.equal(save.cleared,stage+1);assert.equal(save.best[stage],moves.length)
 }
 await a('equip',{revision:save.revision,gear:['crown','steel']},400);
 await a('equip',{revision:save.revision,gear:['sun','meteor','core']},400);
 save=(await a('equip',{revision:save.revision,gear:['crown','sun']})).save;
 const other=await b('login',{credential:await jwt((await b('session')).nonce,{sub:'two',email:'two@example.com'})});
 assert.equal(other.save.cleared,0);
 await a('logout');await a('clear',{},401);
 const again=await a('login',{credential:await jwt((await a('session')).nonce,{email:'updated@example.com'})});
 assert.deepEqual(again.save,save);
 const c=player();
 await c('login',{credential:await jwt((await c('session')).nonce,{sub:'three',email:'three@example.com'})});
 const {code}=await a('room-create',{stage:2});
 await b('room-get',{code},403);
 await a('room-fire',{code,ply:0,shot:[45,30,0]},409);
 const guest=await b('room-join',{code});assert.equal(guest.seat,1);
 assert.equal((await a('room-get',{code})).seat,0);
 assert.deepEqual(guest.game.kits,[['crown','sun'],['leaf','berry']]);
 await c('room-join',{code},409);
 await c('room-fire',{code,ply:0,shot:[45,30,0]},403);
 await b('room-fire',{code,ply:0,shot:[45,30,0]},409);
 await a('room-fire',{code,ply:0,shot:[45,30,2]},400);
 await a('room-fire',{code,ply:0,shot:[42,54,6,25]},400);
 const first=await a('room-fire',{code,ply:0,shot:[42,54,6,6]});
 assert.equal(first.game.moves[0][3],6);
 assert.equal(first.game.moves.length,1);
 await a('room-fire',{code,ply:0,shot:[42,54,6]},409);
 const second=await b('room-fire',{code,ply:1,shot:[43,51,1]});
 const restored=await a('room-join',{code});
 assert.deepEqual(restored.game,second.game);
 const state=V.duel(second.game);
 assert.equal(state.turn,0);assert.equal(state.ants[0].ammo[6],1);assert.equal(state.ants[1].ammo[1],1);
 await b('room-leave',{code});await a('room-get',{code},404);
 assert.deepEqual((await a('session')).save,save);
 const iceGame={seed:123,stage:0,kits:[['frost'],['leaf']],moves:[[42,54,2]]};
 const ice=V.duel(iceGame);assert(ice.ants[1].chilled);
 assert.equal(ice.ants[1].armor,0);assert(ice.ants[1].hp<100);
 assert(V.move(ice,[42,54,0]));assert(ice.shots[0].chilled);assert(!ice.ants[1].chilled);
 console.log('PASS online room admission, move validation, resync, equipment, frost status and exit')
 global.fetch=oldFetch;
 console.log('PASS Google token checks, sessions, 9 victories, gear, replay, conflicts and account isolation')
}
module.exports={database,win};
if(require.main===module)test().catch(e=>{console.error(e);process.exitCode=1});
