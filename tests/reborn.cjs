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
   all(){return {results:db.prepare(sql).all(...values)}},
   run(){return {meta:db.prepare(sql).run(...values)}},
   execute(){return /^\s*SELECT/i.test(sql)?this.all():this.run()}
  }
 },batch(statements){return Promise.resolve(statements.map(s=>s.execute()))}}
}
function win(stage,gear,seed,version){
 const s=V.create(stage,false,V.seeded(seed),gear,0,version);
 const a=s.ants[0];
 while(s.phase!=='end'&&s.history.length<20){
  let score=-Infinity,choice;
  for(const type of [8,V.DURIAN,V.ULT,7,6,5,1,3,4,2,0].filter(i=>i===V.ULT?V.ready(a):a.ammo[i])){
   const spec=V.specs[type];
   for(let angle=25;angle<=71;angle+=4)for(let power=15;power<=100;power+=2){
    const q=V.predict(s,V.launch(s,a,angle,power,type));
    let value=0;
    for(const b of s.ants.slice(1)){
     if(!b.hp)continue;
     const d=Math.hypot(q.x-b.x,q.y-V.bodyY(s,b));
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
// A Worker with an empty database, a stand-in for Google's keys, and players with their own cookies.
async function world(){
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
 return {worker,db,env,jwt,player,restore:()=>{global.fetch=oldFetch}}
}
async function test(){
 const {worker,db,env,jwt,player,restore}=await world();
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
 assert.equal(save.coins,0);assert.equal(save.ult,0);assert.deepEqual(save.owned,[]);
 await a('dress',{revision:0,slot:'hat',item:'cap',buy:true,coins:500,price:0},400);
 await a('dress',{revision:0,slot:'__proto__',item:'cap',buy:true},400);
 await a('equip',{revision:0,gear:[],ult:1},400);
 const gears=[['leaf','berry'],['leaf','berry'],['core','berry'],['core','berry','sap'],['core','berry','sap'],['core','berry','steel'],['core','meteor','berry'],['core','meteor','regen'],['core','meteor','regen']];
 assert.equal(V.stages.length,40);
 const layouts=new Set();
 for(let stage=0;stage<V.stages.length;stage++){
  const gear=gears[stage]||(stage>=27?['aegis','core','amp','berry']:[stage>=17?'titan':'crown','core',stage>=14?'meteor':'berry']);
  assert(V.loadout(gear,stage));
  const s=V.create(stage,false,V.seeded(123),gear);
  assert(s.width>=52&&s.width<=84);
  assert(s.ants.length>=2&&s.ants.length<=5);
  assert(s.ants[1].x-s.ants[0].x>23);
  layouts.add(JSON.stringify(s.land));
  assert(V.replay(stage,gear,123,win(stage,gear,123)))
 }
 assert.equal(layouts.size,40);
 console.log('PASS 40 distinct arenas with campaign wins and server replay');
 for(let stage=0;stage<9;stage++){
  const gear=gears[stage];
  assert(V.loadout(gear,stage));
  save=(await a('start',{revision:save.revision,gear,stage,rules:V.campaignRules})).save;
  assert.equal(save.stage,stage);assert.equal(save.campaignRules,V.campaignRules);
  const seed=save.seed,revision=save.revision;
  const moves=win(stage,gear,seed);
  assert(!V.replay(stage,gear,seed,[[90,100,0]]));
  await a('clear',{revision,seed,moves:[[45,50,6]]},400);
  const result=await a('clear',{revision,seed,moves,coins:99999});
  const amount=100+stage*5+(stage===4?100:0);
  assert.deepEqual(result.reward,{coins:amount,first:true});
  assert.equal(result.save.coins,save.coins+amount);save=result.save;
  await a('clear',{revision,seed,moves},409);
  assert.equal(save.cleared,stage+1);assert.equal(save.best[stage],moves.length)
 }
 await a('equip',{revision:save.revision,gear:['crown','steel']},400);
 await a('equip',{revision:save.revision,gear:['sun','meteor','core']},400);
 await a('equip',{revision:save.revision,gear:[],ult:2},400);
 save=(await a('equip',{revision:save.revision,gear:['crown','sun'],ult:1})).save;
 assert.equal(save.ult,1);
 const before=save.coins;
 const dress=async(slot,item,buy=false)=>save=(await a('dress',{revision:save.revision,slot,item,buy,price:0})).save;
 await a('dress',{revision:save.revision,slot:'hat',item:'ninja',buy:true},400);
 await a('dress',{revision:save.revision,slot:'hat',item:'cap'},400);
 const previous=save.revision;
 await dress('hat','cap',true);
 await a('dress',{revision:previous,slot:'hat',item:'magic',buy:true},409);
 await dress('hat',null);assert.deepEqual(save.look,{});
 await dress('hat','cap');await dress('hat','cap',true);
 assert.deepEqual(save.owned,['cap']);assert.equal(save.coins,before-80);
 for(const [slot,item] of [['eyes','round'],['mask','ninja'],['shirt','sailor'],['pants','denim']])await dress(slot,item,true);
 assert.equal(save.coins,before-80-60-90-100-85);
 assert.equal(Object.keys(save.look).length,5);
 const other=await b('login',{credential:await jwt((await b('session')).nonce,{sub:'two',email:'two@example.com'})});
 assert.equal(other.save.cleared,0);assert.equal(other.save.coins,0);assert.deepEqual(other.save.look,{});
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
 assert.deepEqual(guest.game.looks,[save.look,{}]);assert.deepEqual(guest.game.ults,[1,0]);
 await a('room-fire',{code,ply:0,shot:[45,30,V.ULT+1]},400);
 assert.deepEqual(guest.game.kits,[['crown','sun'],['leaf','berry']]);
 await c('room-join',{code},409);
 await c('room-fire',{code,ply:0,shot:[45,30,0]},403);
 await b('room-fire',{code,ply:0,shot:[45,30,0]},409);
 await a('room-fire',{code,ply:0,shot:[45,30,2]},400);
 await a('room-fire',{code,ply:0,shot:[42,54,6,25]},400);
 await a('room-fire',{code,ply:0,shot:[42,54,6,6,4]},400);
 const first=await a('room-fire',{code,ply:0,shot:[42,54,V.DURIAN,6]});
 assert.equal(first.game.moves[0][2],V.DURIAN);
 assert.equal(first.game.moves[0][3],6);
 assert.equal(first.game.moves.length,1);
 await a('room-fire',{code,ply:0,shot:[42,54,6]},409);
 const second=await b('room-fire',{code,ply:1,shot:[43,51,1]});
 const restored=await a('room-join',{code});
 assert.deepEqual(restored.game,second.game);
 const state=V.duel(second.game);
 assert.equal(state.ants[0].ammo[V.DURIAN],1);
 await a('room-fire',{code,ply:2,shot:[45,50,0,0,1]},400);
 assert.equal(state.turn,0);assert.equal(state.ants[0].ammo[6],2);assert.equal(state.ants[1].ammo[1],1);
 await b('room-leave',{code});await a('room-get',{code},404);
 assert.deepEqual((await a('session')).save,save);
 // The report is separate from unverified emails and only accepts verified identities.
 const route='/analytics?game=reborn';
 const admin={...env,ANALYTICS_USER:'test',ANALYTICS_PASS:'local:only'};
 const dashboard=(path=route,auth='test:local:only',config=admin)=>
  worker.fetch(new Request(origin+path,{headers:{authorization:'Basic '+btoa(auth)}}),config);
 assert.equal((await dashboard(route,'wrong')).status,401);
 assert.equal((await dashboard(route,'',env)).status,503);
 assert.equal((await dashboard(route+'&player=abc')).status,400);
 assert.equal((await dashboard(route+'&page=-1')).status,400);
 const home=await (await dashboard('/analytics')).text();
 assert(home.includes('href="?game=reborn"'));assert(!home.includes('updated@example.com'));
 await a('duel',{stage:20,revision:save.revision,gear:save.gear},400);
 await a('duel',{stage:2,revision:save.revision,gear:save.gear,email:'forged@example.com'});
 const {report,track}=await import('../worker/reborn-activity.js');
 const {players,events,totals}=await report(db,0,0);
 assert.deepEqual({...totals},{players:3,today:3,logins:4,starts:9,wins:9,duels:1,rooms:1,shots:2,searches:0,bots:0,missions:0,bonuses:0});
 const playerOne=players.find(r=>r.email==='updated@example.com');
 assert.equal(playerOne.logins,2);
 assert.equal(events[0].kind,'duel');assert.equal(events[0].stage,3);
 assert.equal(events.filter(r=>r.kind==='room-join').length,1);
 assert.equal(events.filter(r=>r.kind==='room-leave').length,1);
 assert.equal(events.filter(r=>r.kind==='equip').length,1);
 assert.equal(events.filter(r=>r.kind==='logout').length,1);
 assert.equal(events.filter(r=>r.kind==='resume').length,1);
 assert(!events.some(r=>r.kind==='room-get'||r.email==='forged@example.com'));
 assert(events.some(r=>r.kind==='clear'&&r.stage===9&&r.shots===save.best[8]));
 const response=await dashboard();
 assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');
 const html=await response.text();
 for(const item of ['Login Google','WIB','updated@example.com','two@example.com','Tembakan online','Menang kampanye'])assert(html.includes(item));
 for(const item of ['one@example.com',code,credential,again.sessionTag,'forged@example.com'])assert(!html.includes(item));
 const detail=await (await dashboard(route+'&player='+playerOne.id)).text();
 assert(detail.includes('updated@example.com'));assert(!detail.includes('two@example.com'));
 const fake={subject:'four',email:'<tag>@example.com'};
 await track(db,fake,'login');
 const escaped=await (await dashboard()).text();
 assert(escaped.includes('&lt;tag&gt;@example.com'));assert(!escaped.includes('<tag>'));
 for(let i=0;i<51;i++)await track(db,fake,'resume');
 const paged=await (await dashboard()).text();
 assert(paged.includes('Berikutnya'));assert((await (await dashboard(route+'&page=1')).text()).includes('Sebelumnya'));
 const old=Math.floor(Date.now()/1000)-31*86400;
 await db.prepare('UPDATE reborn_activity SET at=? WHERE member=(SELECT id FROM reborn_members WHERE subject=?)').bind(old,'four').run();
 await db.prepare('UPDATE reborn_members SET last_active=? WHERE subject=?').bind(old,'four').run();
 assert.equal((await report(db,0,0)).totals.players,3);
 await worker.scheduled({},env);
 assert.equal((await db.prepare('SELECT count(*) AS n FROM reborn_members').first()).n,3);
 assert.equal((await db.prepare('SELECT count(*) AS n FROM reborn_activity WHERE at<=?').bind(old).first()).n,0);
 assert.equal((await a('session')).save.cleared,9);
 console.log('PASS Reborn activity identity, counts, privacy, pagination, admin gate and 30-day retention');
 const iceGame={seed:123,stage:0,kits:[['frost'],['leaf']],moves:[[42,54,2]]};
 const ice=V.duel(iceGame);assert(ice.ants[1].chilled);
 assert.equal(ice.ants[1].armor,0);assert(ice.ants[1].hp<100);
 assert(V.move(ice,[42,54,0]));assert(ice.shots[0].chilled);assert(!ice.ants[1].chilled);
 console.log('PASS online room admission, move validation, resync, equipment, frost status and exit')
 const replayStart=(await a('start',{revision:(await a('session')).save.revision,stage:0,gear:[],rules:V.campaignRules})).save;
 const replayBody={revision:replayStart.revision,seed:replayStart.seed,moves:win(0,[],replayStart.seed)};
 const replayWin=await a('clear',replayBody);
 assert.deepEqual(replayWin.reward,{first:false,coins:20});
 assert.equal(replayWin.save.coins,save.coins+20);
 await a('clear',replayBody,409);
 await a('clear',{...replayBody,revision:replayWin.save.revision},400);
 assert.equal(replayStart.campaignRules,V.campaignRules);
 // A page loaded before the water update sends no rules: it plays and is replayed by version 4.
 const legacyStart=(await a('start',{revision:replayWin.save.revision,stage:0,gear:[]})).save;
 assert.equal(legacyStart.campaignRules,4);
 const legacyWin=await a('clear',{revision:legacyStart.revision,seed:legacyStart.seed,moves:win(0,[],legacyStart.seed,4)});
 assert.equal(legacyWin.reward.first,false);
 // A campaign started before the update carries no campaignRules field.
 const inProgress={cleared:0,gear:['leaf','berry'],best:{},stage:0,seed:12};
 db.prepare('INSERT INTO reborn_saves VALUES(?,?,?)').bind('two',1,JSON.stringify(inProgress)).run();
 const oldMoves=[...Array.from({length:4},()=>[78,10,0]),[57,74,V.ULT]];
 const oldWin=await b('clear',{seed:12,revision:1,moves:oldMoves});
 assert.equal(oldWin.reward.first,true);
 const legacy={cleared:24,gear:['leaf'],best:{0:2},stage:23,seed:0};
 db.prepare('UPDATE reborn_saves SET data=?,revision=1 WHERE subject=?').bind(JSON.stringify(legacy),'two').run();
 const veteran=(await b('session')).save;
 assert.equal(veteran.coins,4180);assert.equal(veteran.best[0],2);
 await b('dress',{revision:1,slot:'hat',item:'cap',buy:true});
 assert.equal((await b('session')).save.coins,4100);
 assert.equal((await b('session')).save.coins,4100);
 console.log('PASS first/repeat rewards, legacy credit, all outfit slots, boss unlocks and account isolation');
 // A guest plays stage 1 before signing in, then saves that win to a new account.
 const visitor=player();
 await visitor('funnel',{event:'visit',source:'meta'});await visitor('funnel',{event:'play',source:'meta'});
 await visitor('funnel',{event:'claim',source:'meta'},400);await visitor('funnel',{event:'win'},403,'https://invalid.test');
 const fresh=await visitor('login',{credential:await jwt((await visitor('session')).nonce,{sub:'three',email:'three@example.com'}),source:'meta'});
 assert.equal(fresh.save.cleared,0);
 const guestSeed=4242,guestMoves=win(0,['leaf','berry'],guestSeed);
 await visitor('claim',{revision:fresh.save.revision,seed:guestSeed,moves:[[45,50,6]],source:'meta'},400);
 await visitor('claim',{revision:fresh.save.revision,seed:0,moves:guestMoves},400);
 const claimed=await visitor('claim',{revision:fresh.save.revision,seed:guestSeed,moves:guestMoves,rules:V.campaignRules,source:'meta'});
 assert.deepEqual(claimed.reward,{first:true,coins:V.prize(0,true)});
 assert.equal(claimed.save.cleared,1);assert.equal(claimed.save.coins,V.prize(0,true));assert.equal(claimed.save.best[0],guestMoves.length);
 await visitor('claim',{revision:claimed.save.revision,seed:guestSeed,moves:guestMoves},400);
 // An account that has cleared stage 1 already cannot claim a guest win.
 await a('claim',{revision:(await a('session')).save.revision,seed:guestSeed,moves:guestMoves},400);
 const meta=Object.fromEntries(db.prepare("SELECT event,n FROM reborn_funnel WHERE source='meta'").all().results.map(r=>[r.event,r.n]));
 assert.deepEqual(meta,{claim:1,play:1,signin:1,visit:1});
 env.ANALYTICS_USER='u';env.ANALYTICS_PASS='p';
 const stats=await worker.fetch(new Request(origin+'/analytics?game=reborn',{headers:{authorization:'Basic '+btoa('u:p')}}),env);
 const statsPage=await stats.text();assert.equal(stats.status,200);
 assert(statsPage.includes('Corong pengunjung')&&statsPage.includes('Iklan Meta')&&statsPage.includes('Simpan kemenangan tamu'));
 console.log('PASS guest win saved after sign-in once, funnel counts by source and the analytics funnel');
 // Quick match: the first searcher waits in an open match room, the next one takes it.
 const q=player();
 await q('login',{credential:await jwt((await q('session')).nonce,{sub:'five',email:'five@example.com'})});
 const qRooms=()=>db.prepare('SELECT code,host,guest,expires FROM reborn_rooms').all().results;
 const qNow=()=>Math.floor(Date.now()/1000);
 const qFirst=await a('room-match');
 assert.equal(qFirst.seat,0);assert.equal(qFirst.game.kits.length,1);assert.equal(qFirst.game.match,true);
 const qSecond=await a('room-match');assert.notEqual(qSecond.code,qFirst.code);
 assert.equal(qRooms().filter(r=>r.host==='one'&&!r.guest).length,1,'one search per player');
 await a('room-get',{code:qFirst.code},404);
 await q('room-join',{code:qSecond.code},403);
 const qMatched=await b('room-match');
 assert.equal(qMatched.code,qSecond.code);assert.equal(qMatched.seat,1);assert.equal(qMatched.game.kits.length,2);
 const qHost=await a('room-get',{code:qSecond.code});
 assert.equal(qHost.seat,0);assert.equal(qHost.game.stage,qMatched.game.stage);
 assert(qMatched.game.stage<=Math.min(V.stages.length-1,(await a('session')).save.cleared,(await b('session')).save.cleared));
 assert.equal(V.duel(qHost.game).phase,'aim');
 await a('room-fire',{code:qSecond.code,ply:0,shot:[45,50,0]});
 // A friend room is never matched, and a search left unpolled drops out of the queue.
 const qFriend=await q('room-create',{stage:0});
 const qLone=await visitor('room-match');assert.equal(qLone.seat,0);assert.notEqual(qLone.code,qFriend.code);
 assert(qRooms().find(r=>r.code===qLone.code).expires<=qNow()+30);
 db.prepare('UPDATE reborn_rooms SET expires=? WHERE code=?').bind(qNow()-1,qLone.code).run();
 const qWaiting=await q('room-match');assert.equal(qWaiting.seat,0);
 await visitor('room-get',{code:qLone.code},404);
 // Polling keeps a search open; the arena stays within both players' unlocked stages.
 db.prepare('UPDATE reborn_rooms SET expires=? WHERE code=?').bind(qNow()+2,qWaiting.code).run();
 await q('room-get',{code:qWaiting.code});
 assert(qRooms().find(r=>r.code===qWaiting.code).expires>=qNow()+29);
 const qPair=await visitor('room-match');
 assert.equal(qPair.code,qWaiting.code);assert.equal(qPair.game.stage,0,'stage 1 is the only arena the new player has');
 await q('room-leave',{code:qWaiting.code});await visitor('room-get',{code:qWaiting.code},404);
 assert.equal(db.prepare("SELECT COUNT(*) n FROM reborn_activity WHERE kind='room-match'").first().n,6);
 console.log('PASS quick match queue, one search per player, friend rooms kept private, dropped searches and shared arenas');
 // After a minute without another player the computer opponent takes the seat and plays by the same rules.
 const bRow=code=>db.prepare('SELECT * FROM reborn_rooms WHERE code=?').bind(code).first();
 const bEdit=(code,change)=>{const game=JSON.parse(bRow(code).game);change(game);db.prepare('UPDATE reborn_rooms SET game=? WHERE code=?').bind(JSON.stringify(game),code).run()};
 const early=await q('room-match',{waited:59,rules:V.rules});
 assert.equal((await q('room-get',{code:early.code})).game.kits.length,1,'a player still has time to join');
 bEdit(early.code,g=>g.since-=60);
 const duelled=await q('room-get',{code:early.code});
 assert.equal(duelled.seat,0);assert.equal(duelled.game.kits.length,2);assert.notEqual(duelled.code,early.code);
 assert.equal(bRow(early.code),undefined,'the open seat is gone');assert.equal(bRow(duelled.code).guest,'bot');
 assert(V.loadout(duelled.game.kits[1],0),'a loadout the player could own');
 assert.equal(duelled.game.stage,0);
 // Both sides see nicknames of the same kind, and nothing that identifies an account.
 assert.equal(duelled.game.names.length,2);for(const n of duelled.game.names)assert.match(n,/^[A-Z][a-z]+[A-Z][a-z]+\d\d$/);
 assert.deepEqual(qHost.game.names,qMatched.game.names);assert.equal(qHost.game.names.length,2);
 assert(!JSON.stringify(duelled).includes('five')&&!('bot' in duelled.game)&&!('since' in duelled.game));
 await b('room-join',{code:duelled.code},409);await b('room-get',{code:duelled.code},403);
 const shotOne=await q('room-fire',{code:duelled.code,ply:0,shot:[45,50,0]});
 assert.equal(shotOne.game.moves.length,1);
 assert.equal((await q('room-get',{code:duelled.code})).game.moves.length,1,'the opponent takes its time');
 await q('room-fire',{code:duelled.code,ply:1,shot:[45,50,0]},409);
 let live=shotOne;
 for(let round=0;round<60;round++){
  bEdit(duelled.code,g=>g.bot.at=0);
  live=await q('room-get',{code:duelled.code});
  const state=V.duel(live.game);
  if(state.phase==='end')break;
  assert.equal(state.turn,0,'a legal answer each round');
  const me=state.ants[0],foe=state.ants[1];
  let best={d:1e9};
  for(let angle=30;angle<=74;angle+=4)for(let power=15;power<=100;power+=3){const h=V.predict(state,V.launch(state,me,angle,power,0)),d=Math.hypot(h.x-foe.x,h.y-V.bodyY(state,foe));if(d<best.d)best={d,shot:[angle,power,0]}}
  live=await q('room-fire',{code:duelled.code,ply:live.game.moves.length,shot:best.shot});
  if(V.duel(live.game).phase==='end')break
 }
 assert.equal(V.duel(live.game).phase,'end');
 assert.equal((await q('room-get',{code:duelled.code})).game.moves.length,live.game.moves.length,'no shots after the end');
 // A lapsed search keeps its time: a full minute already waited goes straight to a duel.
 const lapsed=await q('room-match',{waited:9999,rules:V.rules});assert.equal(lapsed.game.kits.length,2);
 // Two people searching always meet each other first, however long one has waited.
 const lonely=await a('room-match',{waited:30,rules:V.rules});const human=await b('room-match',{waited:60,rules:V.rules});
 assert.equal(human.code,lonely.code);assert.equal(human.seat,1);
 assert.equal(db.prepare("SELECT COUNT(*) n FROM reborn_activity WHERE kind='room-bot'").first().n,2);
 // A page still running the earlier duel rules gets those, and cannot enter a duel it would draw differently.
 assert.equal(human.game.rules,V.rules);
 const dated=await q('room-match');assert.equal(dated.game.rules,5);await q('room-leave',{code:dated.code});
 const modern=await q('room-create',{stage:0,rules:V.rules});assert.equal(modern.game.rules,V.rules);
 await visitor('room-join',{code:modern.code},404);
 assert.equal((await visitor('room-join',{code:modern.code,rules:V.rules})).seat,1);
 // Reactions: seat holders only, one of the listed ones, no flooding, and the other side sees a new one.
 const hers=async()=>(await a('room-get',{code:human.code})).emotes.find(e=>e.seat===1);
 assert.equal(await hers(),undefined);
 assert.equal((await b('room-emote',{code:human.code,emote:1})).sent,true);
 assert.equal((await b('room-emote',{code:human.code,emote:2})).sent,false,'one at a time');
 assert.deepEqual({...await hers()},{seat:1,n:1,emote:1});
 db.prepare('UPDATE reborn_emotes SET at=at-5000').bind().run();
 await b('room-emote',{code:human.code,emote:2});assert.deepEqual({...await hers()},{seat:1,n:2,emote:2});
 for(const emote of [-1,V.emotes.length,1.5,'1',null])await b('room-emote',{code:human.code,emote},400);
 await q('room-emote',{code:human.code,emote:1},403);
 // Sending one never disturbs the turn in progress.
 await a('room-fire',{code:human.code,ply:0,shot:[45,50,0]});
 await a('room-leave',{code:human.code});
 assert.equal(db.prepare('SELECT COUNT(*) n FROM reborn_emotes WHERE code=?').bind(human.code).first().n,0);
 console.log('PASS computer opponent after a minute, players matched first, nicknames, legal answers and emotes');
 restore();
 console.log('PASS Google token checks, sessions, 9 victories, gear, replay, conflicts and account isolation')
}
module.exports={database,win,world,origin};
if(require.main===module)test().catch(e=>{console.error(e);process.exitCode=1});
