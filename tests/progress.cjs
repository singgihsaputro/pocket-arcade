// Daily missions, the login bonus, duel coins, the weekly ranking and online duels without an account.
const assert=require('node:assert/strict');
const V=require('../ants/match.js');
const {win,world,origin}=require('./reborn.cjs');
const day=86400000;
async function test(){
 const {worker,db,env,jwt,player,restore}=await world(),{claimBonus,missions,purgeProgress}=await import('../worker/progress.js');
 const signIn=async(sub,p=player())=>{const data=await p('login',{credential:await jwt((await p('session')).nonce,{sub,email:sub+'@example.com'})});return {p,data}};
 const realNow=Date.now;
 let shift=0;Date.now=()=>realNow()+shift;
 try{
  // The login bonus grows with consecutive days, pays once a day, and starts over after a missed one.
  const {p:a,data}=await signIn('one');
  assert.match(data.name,/^[A-Z][a-z]+[A-Z][a-z]+\d\d$/);
  let {save}=data,board=await a('today');
  assert.deepEqual(board.bonus,{streak:0,claimed:false,coins:25});assert.equal(board.missions.length,3);
  assert(board.missions.every(m=>m.have===0&&!m.done&&m.coins>=40));
  let given=await a('bonus',{revision:save.revision});assert.equal(given.reward.coins,25);assert.equal(given.save.coins,25);save=given.save;
  await a('bonus',{revision:save.revision},400);assert.equal((await a('today')).bonus.claimed,true);
  const paid=[25,35,45,60,75,90,150,25],own={coins:0};
  const keep=shift;for(const coins of paid){assert.equal(claimBonus(own),coins);assert.equal(claimBonus(own),undefined);shift+=day}
  shift+=day;assert.equal(claimBonus(own),25,'a missed day starts the streak over');shift=keep;
  // The three missions of a day are one campaign goal, one skill and one online goal.
  const seen=new Set();for(let n=0;n<30;n++){const list=missions(n);assert.equal(new Set(list.map(m=>m.id)).size,3);list.forEach(m=>seen.add(m.id))}
  assert.equal(seen.size,9,'every mission comes round');
  // Campaign wins are counted from the replay, and a mission pays once it is met.
  const kit=['leaf','berry'];
  async function clear(stage){
   save=(await a('start',{revision:save.revision,gear:kit,stage,rules:V.campaignRules})).save;
   const moves=win(stage,kit,save.seed);save=(await a('clear',{revision:save.revision,seed:save.seed,moves})).save;return moves.length
  }
  const goal=missions().find(m=>m.stat==='wins');
  await a('mission',{revision:save.revision,id:goal.id},400);await a('mission',{revision:save.revision,id:'nope'},400);
  const shots=[];for(let n=0;n<goal.goal;n++)shots.push(await clear(n%2));
  const row=()=>db.prepare("SELECT * FROM reborn_days WHERE subject='one'").first();
  assert.equal(row().wins,goal.goal);assert.equal(row().quick,shots.filter(n=>n<=6).length);
  board=await a('today');assert.equal(board.missions[0].have,goal.goal);assert.equal(board.coins,save.coins);
  const before=save.coins;
  given=await a('mission',{revision:save.revision,id:goal.id});save=given.save;
  assert.equal(save.coins,before+goal.coins);await a('mission',{revision:save.revision,id:goal.id},400);
  assert.equal((await a('today')).missions[0].done,true);
  // Points: 11 and 12 for the first two stages, doubled the first time, then single, plus 20 for a mission.
  const expected=22+24+[11,12,11].slice(0,goal.goal-2).reduce((x,y)=>x+y,0)+20;
  assert.equal(board.ranking.points+20,expected);
  // A guest duels online without an account, on the first arena with the starting kit.
  const g=player(),lonely=await g('room-match',{rules:V.rules});
  assert.deepEqual(lonely.game.kits,[kit]);assert.equal((await g('today')).bonus.claimed,false);
  await g('bonus',{},401);await g('room-match',{rules:V.rules,sessionTag:'expired'},401);
  const row2=code=>db.prepare('SELECT * FROM reborn_rooms WHERE code=?').bind(code).first();
  assert(row2(lonely.code).host.startsWith('guest:'));
  // Someone searching meets them at once.
  const {p:b}=await signIn('two');const met=await b('room-match',{rules:V.rules});
  assert.equal(met.code,lonely.code);assert.equal(met.seat,1);assert.equal(met.game.stage,0);
  await player()('room-get',{code:met.code},403);
  // The better shot wins, and the server pays the account but not the guest.
  async function duel(first,second,code,side){
   for(let ply=0;ply<120;ply++){
    const live=await first('room-get',{code}),s=V.duel(live.game);
    if(s.phase==='end')return live;
    const me=s.ants[s.turn],foe=s.ants[1-s.turn];let best={d:1e9,shot:[78,10,0]};
    if(s.turn===side)for(let angle=30;angle<=74;angle+=4)for(let power=15;power<=100;power+=3){const h=V.predict(s,V.launch(s,me,angle,power,0)),d=Math.hypot(h.x-foe.x,h.y-V.bodyY(s,foe));if(d<best.d)best={d,shot:[angle,power,0]}}
    await (s.turn?second:first)('room-fire',{code,ply:live.game.moves.length,shot:best.shot})
   }
  }
  const over=await duel(g,b,met.code,1);
  assert.deepEqual(over.game.prize,[0,60]);assert.equal(V.duel(over.game).turn,1);
  let two=await b('session');assert.equal(two.save.coins,60);assert.equal(two.save.revision,0,'the open page can still save');
  await b('equip',{revision:0,gear:kit});
  await g('room-get',{code:met.code});assert.equal((await b('session')).save.coins,60,'paid once');
  await g('room-leave',{code:met.code});
  assert.equal(db.prepare("SELECT COUNT(*) n FROM reborn_days WHERE subject LIKE 'guest:%'").first().n,0);
  assert.equal(db.prepare("SELECT COUNT(*) n FROM reborn_members WHERE subject LIKE 'guest:%'").first().n,0,'guests stay out of the player list');
  // Alone in the queue, a guest plays the computer after seconds rather than a minute.
  const wait=await g('room-match',{rules:V.rules});assert.equal(wait.game.kits.length,1);
  shift+=7000;const quick=await g('room-get',{code:wait.code});assert.equal(quick.game.kits.length,2);
  assert.equal(row2(quick.code).guest,'bot');assert(db.prepare("SELECT n FROM reborn_funnel WHERE event='duel'").first().n>=1);
  await g('room-leave',{code:quick.code});
  // Only the first ten duels of a day pay.
  db.prepare("UPDATE reborn_days SET duels=10 WHERE subject='two'").bind().run();
  const points=()=>db.prepare("SELECT points FROM reborn_days WHERE subject='two'").first().points,had=points();
  const again=await g('room-create',{stage:0,rules:V.rules});await b('room-join',{code:again.code,rules:V.rules});
  assert.deepEqual((await duel(g,b,again.code,1)).game.prize,[0,0]);assert.equal(points(),had);
  // Rooms opened by an earlier page leave out what it cannot draw.
  db.prepare("UPDATE reborn_saves SET data=json_set(data,'$.cleared',40,'$.ult',8,'$.gear',json('[\"aegis\",\"core\"]')) WHERE subject='two'").bind().run();
  const dated=await b('room-create',{stage:3,rules:6});
  assert.deepEqual(dated.game.kits[0],['core']);assert.equal(dated.game.ults[0],0);
  assert.deepEqual((await b('room-create',{stage:39,rules:V.rules})).game.kits[0],['aegis','core']);
  // The ranking runs from Monday, shows nicknames only, and marks the player's own row.
  const table=(await a('today')).ranking;
  assert.equal(table.rows.length,2);assert.equal(table.rows.filter(r=>r.me).length,1);assert.equal(table.rows[table.place-1].me,true);
  assert(table.days>=1&&table.days<=7);assert(!/example|"one"|"two"/.test(JSON.stringify(table)));
  assert((await player()('today')).ranking.rows.every(r=>!r.me));
  shift+=8*day;assert.equal((await player()('today')).ranking.rows.length,0,'a new week starts empty');
  shift+=30*day;await purgeProgress(db);assert.equal(db.prepare('SELECT COUNT(*) n FROM reborn_days').first().n,0);
  // Rounds of the anonymous funnel, and the analytics page that shows them.
  shift=0;for(const event of ['share','challenge'])await g('funnel',{event});await g('funnel',{event:'duel'},400);
  Object.assign(env,{ANALYTICS_USER:'u',ANALYTICS_PASS:'p'});
  const page=await (await worker.fetch(new Request(origin+'/analytics?game=reborn',{headers:{authorization:'Basic '+btoa('u:p')}}),env)).text();
  for(const text of ['Duel online tamu','Tantangan dikirim','Ambil hadiah misi','Ambil bonus harian'])assert(page.includes(text),text);
  assert(!page.includes('undefined'));
 }finally{Date.now=realNow;restore()}
 console.log('PASS login bonus streak, nine rotating missions, replay-counted goals and one-time claims');
 console.log('PASS duels without an account, coins for signed-in players only, daily cap and older pages');
 console.log('PASS weekly nickname ranking, new week, 30-day clean-up and analytics labels');
}
test().catch(e=>{console.error(e);process.exitCode=1});
